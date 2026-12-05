/**
 * Admin → HR Portal → Notifications: laid out like the Employee Portal inbox.
 * It lists live HR events (leave waiting, today's punches, missed punch-outs,
 * reports to review) and, for accounts with an employee record, their messages.
 */
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Bell, CalendarCheck, CheckCheck, ClipboardList, Clock, FolderKanban, Boxes, Inbox, Loader2, Mail, PenSquare, Send, type LucideIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useHrItems, type Item } from '@/components/admin/hrInbox';
import { MessageComposer, SentList } from '@/portal/components/Notifications';
import { can, type MyAccess } from '@/portal/lib/access';
import { KIND_TEXT, NOTICES_KEY, markRead, timeAgo, type NoticeKind } from '@/portal/lib/notifications';

const LOOK: Record<NoticeKind, { icon: LucideIcon; tile: string }> = {
  message: { icon: Mail, tile: 'bg-secondary/10 text-secondary' },
  report: { icon: ClipboardList, tile: 'bg-amber-50 text-amber-600' },
  leave: { icon: CalendarCheck, tile: 'bg-violet-50 text-violet-600' },
  attendance: { icon: Clock, tile: 'bg-emerald-50 text-emerald-600' },
  project: { icon: FolderKanban, tile: 'bg-sky-50 text-sky-600' },
  asset: { icon: Boxes, tile: 'bg-primary/10 text-primary' },
};

const HrInbox = ({ access }: { access: MyAccess | undefined }) => {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { items, loading, error, markSeen, markViewed } = useHrItems(access);
  // Looking at the inbox clears the alert in the menu.
  const onScreen = items.map((i) => i.id).join('|');
  useEffect(() => { if (onScreen) markViewed(onScreen.split('|')); });
  const [kind, setKind] = useState<NoticeKind | 'all' | 'unread'>('all');
  const unread = items.filter((i) => !i.read).length;
  const shown = items.filter((i) => kind === 'all' || (kind === 'unread' ? !i.read : i.kind === kind));
  const read = async (list: Item[]) => {
    markSeen(list.filter((i) => !i.saved).map((i) => i.id));
    const saved = list.filter((i) => i.saved && !i.read).map((i) => i.id);
    if (saved.length) { await markRead(saved).catch(() => {}); await qc.invalidateQueries({ queryKey: NOTICES_KEY }); }
  };
  const open = (i: Item) => { void read([i]); if (i.link) navigate(i.link); };
  const groups = [{ heading: 'New', list: shown.filter((i) => !i.read) }, { heading: 'Seen', list: shown.filter((i) => i.read) }].filter((g) => g.list.length);

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 space-y-0">
        <div><CardTitle className="text-base">Inbox</CardTitle><CardDescription>{unread ? `${unread} unread` : 'No unread notifications'}</CardDescription></div>
        <Button size="sm" variant="outline" disabled={!unread} onClick={() => void read(items.filter((i) => !i.read))}><CheckCheck className="mr-1 h-4 w-4" />Mark all as read</Button>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Show">
          {(['all', 'unread', ...Object.keys(KIND_TEXT)] as (NoticeKind | 'all' | 'unread')[]).map((k) => (
            <Button key={k} size="sm" variant={kind === k ? 'default' : 'outline'} aria-pressed={kind === k} onClick={() => setKind(k)}>
              {k === 'all' ? 'All' : k === 'unread' ? `Unread${unread ? ` (${unread})` : ''}` : KIND_TEXT[k]}
            </Button>
          ))}
        </div>
        {error && <p role="alert" className="text-sm text-destructive">Some notifications could not be loaded: {error.message}</p>}
        {loading ? <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
          : !shown.length ? <div className="flex flex-col items-center gap-2 py-8 text-sm text-muted-foreground"><Bell className="h-6 w-6" />{kind === 'unread' ? "You're all caught up." : 'No notifications yet.'}</div>
            : (
              <div className="space-y-4">
                {groups.map((g) => (
                  <section key={g.heading} aria-label={g.heading}>
                    <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">{g.heading} ({g.list.length})</h3>
                    <ul className="flex flex-col gap-1.5">
                      {g.list.map((i) => {
                        const { icon: Icon, tile } = LOOK[i.kind];
                        return (
                          <li key={i.id}>
                            <button type="button" onClick={() => open(i)}
                              className={`relative flex w-full gap-3 rounded-xl border px-3 py-3 text-left transition-all ${i.read ? 'border-transparent hover:border-border hover:bg-muted/50' : 'border-border bg-primary/5'}`}>
                              {!i.read && <><span className="sr-only">Unread.</span><span aria-hidden="true" className="absolute bottom-3 left-0 top-3 w-[3px] rounded-r-full bg-secondary" /></>}
                              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${tile}`}><Icon className="h-4 w-4" aria-hidden="true" /></span>
                              <span className="min-w-0 flex-1">
                                <span className="flex flex-wrap items-center gap-1.5">
                                  <Badge variant="outline">{KIND_TEXT[i.kind]}</Badge>
                                  <span className="ml-auto text-[11px] text-muted-foreground">{i.id.startsWith('none-') ? 'today' : timeAgo(i.at)}</span>
                                </span>
                                <span className={`mt-1 block text-sm ${i.read ? 'font-medium' : 'font-bold text-foreground'}`}>{i.title}</span>
                                {i.body && <span className="mt-0.5 block whitespace-pre-line break-words text-sm text-muted-foreground">{i.body}</span>}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                ))}
              </div>
            )}
      </CardContent>
    </Card>
  );
};

const HrNotifications = ({ access }: { access: MyAccess | undefined }) => {
  const canSend = can(access, 'portal.notifications.create');
  return (
    <div className="w-full space-y-6">
      <h1 className="flex items-center gap-2 text-2xl font-bold"><Bell className="h-5 w-5" />Notifications</h1>
      <Tabs defaultValue="inbox" className="space-y-4">
        <TabsList>
          <TabsTrigger value="inbox"><Inbox className="mr-1.5 h-4 w-4" />Inbox</TabsTrigger>
          {canSend && <TabsTrigger value="send"><PenSquare className="mr-1.5 h-4 w-4" />Send message</TabsTrigger>}
          {canSend && <TabsTrigger value="sent"><Send className="mr-1.5 h-4 w-4" />Sent</TabsTrigger>}
        </TabsList>
        <TabsContent value="inbox"><HrInbox access={access} /></TabsContent>
        {canSend && <TabsContent value="send"><MessageComposer /></TabsContent>}
        {canSend && <TabsContent value="sent"><SentList /></TabsContent>}
      </Tabs>
    </div>
  );
};

export default HrNotifications;
