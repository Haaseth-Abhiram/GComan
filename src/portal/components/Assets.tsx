/** Asset Tracker: "My assets" in the Employee Portal, and the badges the admin page shares. */
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, Loader2, Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { fmtDate } from '@/portal/lib/attendance';
import { whenText } from '@/portal/lib/notifications';
import {
  ASSETS_KEY, CATEGORY_TEXT, CONDITION_TEXT, DUE_TEXT, REQUEST_STYLE, REQUEST_TEXT, statusView,
  cancelAssetRequest, fetchMyAssets, sendAssetRequest, type Asset, type Due, type MyAssets, type RequestStatus,
} from '@/portal/lib/assets';

export const AssetBadge = ({ asset }: { asset: Asset }) => {
  const { text, style } = statusView(asset);
  return <Badge variant="outline" className={`whitespace-nowrap ${style}`}>{text}</Badge>;
};
export const RequestBadge = ({ status }: { status: RequestStatus }) => <Badge variant="outline" className={REQUEST_STYLE[status]}>{REQUEST_TEXT[status]}</Badge>;

export const DueList = ({ due }: { due: Due[] }) => !due.length ? null : (
  <ul className="space-y-0.5">
    {due.map((d) => (
      <li key={d.kind} className={`flex items-center gap-1 whitespace-nowrap text-xs font-semibold ${d.overdue ? 'text-red-600' : 'text-amber-700'}`}>
        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />{DUE_TEXT[d.kind]} {d.overdue ? 'passed' : 'due'} {fmtDate(d.date, { day: '2-digit', month: 'short', year: 'numeric' })}
      </li>
    ))}
  </ul>
);

type Asking = { kind: 'item' | 'problem'; asset: Asset | null };

export const MyAssetsPage = () => {
  const qc = useQueryClient();
  const { toast } = useToast();
  const key = [...ASSETS_KEY, 'mine'];
  const { data, isLoading, error } = useQuery({ queryKey: key, queryFn: fetchMyAssets });
  const [asking, setAsking] = useState<Asking | null>(null);
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const start = (kind: Asking['kind'], asset: Asset | null = null) => { setAsking({ kind, asset }); setTitle(''); setDetails(''); };
  const done = (d: MyAssets) => qc.setQueryData(key, d);
  const fail = (e: Error) => toast({ title: 'Could not send', description: e.message, variant: 'destructive' });
  const send = useMutation({
    mutationFn: () => sendAssetRequest({ kind: asking!.kind, asset_id: asking!.asset?.id ?? '', title, details }),
    onSuccess: (d) => { done(d); setAsking(null); toast({ title: 'Sent to HR' }); }, onError: fail,
  });
  const cancel = useMutation({ mutationFn: cancelAssetRequest, onSuccess: done, onError: fail });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">My assets</h1>
        <Button size="sm" onClick={() => start('item')}><Plus className="mr-2 h-4 w-4" />Request an item</Button>
      </div>
      {isLoading ? <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
        : error || !data ? <p className="text-sm text-destructive">{(error as Error)?.message}</p> : (
          <>
            {!data.assets.length
              ? <Card><CardContent className="py-10 text-center text-sm text-muted-foreground">No items are issued to you.</CardContent></Card>
              : (
                <div className="grid gap-4 md:grid-cols-2">
                  {data.assets.map((a) => (
                    <Card key={a.id}>
                      <CardContent className="space-y-2 pt-6">
                        <div><p className="font-mono text-[11px] text-muted-foreground">{a.tag}</p><p className="font-bold">{a.name}</p></div>
                        <p className="text-xs text-muted-foreground">
                          {[CATEGORY_TEXT[a.category], a.serial_no, `Condition: ${CONDITION_TEXT[a.condition]}`,
                            a.assigned_on && `Issued ${fmtDate(a.assigned_on)}`,
                            a.seats && `${a.shared_count} of ${a.seats} given out`].filter(Boolean).join(' · ')}
                        </p>
                        <DueList due={a.due} />
                        <Button size="sm" variant="outline" onClick={() => start('problem', a)}>Report a problem</Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            <Card>
              <CardHeader><CardTitle className="text-base">My requests</CardTitle></CardHeader>
              <CardContent>
                {!data.requests.length ? <p className="text-sm text-muted-foreground">No requests yet.</p> : (
                  <ul className="divide-y">
                    {data.requests.map((r) => (
                      <li key={r.id} className="flex flex-wrap items-start gap-3 py-3">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium">{r.title}</p>
                          <p className="text-xs text-muted-foreground">{r.kind === 'item' ? 'New item' : `Problem with ${r.asset ?? 'an item'}`} · {whenText(r.created_at)}</p>
                          {r.decision_note && <p className="mt-1 text-xs">{r.decided_by}: {r.decision_note}</p>}
                        </div>
                        <RequestBadge status={r.status} />
                        {r.status === 'pending' && <Button size="sm" variant="ghost" disabled={cancel.isPending} onClick={() => cancel.mutate(r.id)}>Cancel</Button>}
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </>
        )}
      <Dialog open={!!asking} onOpenChange={(o) => !o && setAsking(null)}>
        <DialogContent>
          {asking && (
            <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); send.mutate(); }}>
              <DialogHeader>
                <DialogTitle>{asking.kind === 'item' ? 'Request an item' : 'Report a problem'}</DialogTitle>
                <DialogDescription>{asking.asset ? `${asking.asset.tag} · ${asking.asset.name}` : 'HR will approve or reject your request.'}</DialogDescription>
              </DialogHeader>
              <div className="space-y-2"><Label htmlFor="ma-title">{asking.kind === 'item' ? 'What do you need?' : 'What is wrong?'}</Label>
                <Input id="ma-title" required maxLength={150} value={title} onChange={(e) => setTitle(e.target.value)} /></div>
              <div className="space-y-2"><Label htmlFor="ma-details">Details</Label>
                <Textarea id="ma-details" rows={4} maxLength={2000} value={details} onChange={(e) => setDetails(e.target.value)} /></div>
              <DialogFooter className="gap-2">
                <Button type="button" variant="outline" onClick={() => setAsking(null)}>Cancel</Button>
                <Button type="submit" disabled={send.isPending}>{send.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Send</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
