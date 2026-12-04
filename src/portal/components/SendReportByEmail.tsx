/** "Send by email" for the saved daily report of one day: type addresses or pick people. */
import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Check, Loader2, Mail, Send, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { fetchMailPeople, mailReport } from '@/portal/lib/reportMail';

const EMAIL = /^[^\s<>,;"@]+@[^\s<>,;"@]+\.[^\s<>,;"@]+$/;
const MAX = 10;

export const SendReportByEmail = ({ date, ready }: { date: string; ready: boolean }) => {
  const { toast } = useToast();
  const [to, setTo] = useState<string[]>([]);
  const [typed, setTyped] = useState('');
  const { data: people = [], error } = useQuery({ queryKey: ['portal', 'mail-people'], queryFn: fetchMailPeople, retry: false });

  const toggle = (email: string) => setTo((l) => (l.includes(email) ? l.filter((e) => e !== email) : l.length < MAX ? [...l, email] : l));
  const add = () => {
    const email = typed.trim().toLowerCase();
    if (!EMAIL.test(email)) return toast({ title: 'Enter a valid email address', variant: 'destructive' });
    if (!to.includes(email)) toggle(email);
    setTyped('');
  };

  const send = useMutation({
    mutationFn: (list: string[]) => mailReport(date, list),
    onSuccess: () => { setTo([]); setTyped(''); toast({ title: 'Report emailed', description: 'Sent through Zoho Mail.' }); },
    onError: (e: Error) => toast({ title: 'The email was not sent', description: e.message, variant: 'destructive' }),
  });

  // Says what is missing instead of leaving a greyed-out button. An address
  // typed but not yet added counts too.
  const submit = () => {
    const extra = typed.trim().toLowerCase();
    if (extra && !EMAIL.test(extra)) return toast({ title: 'Enter a valid email address', variant: 'destructive' });
    const list = [...new Set(extra ? [...to, extra] : to)];
    if (!list.length) return toast({ title: 'Choose who to send it to', description: 'Type an email address or pick a person.', variant: 'destructive' });
    if (list.length > MAX) return toast({ title: `Send to at most ${MAX} people`, variant: 'destructive' });
    if (!ready) return toast({ title: 'Save your report first', description: 'Click Save draft or Submit report, then send.', variant: 'destructive' });
    send.mutate(list);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base"><Mail className="h-4 w-4" />Send by email</CardTitle>
        <CardDescription>Email this report exactly as written. Replies come back to your email.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="mail-to">To (type an email and press Add, or pick below)</Label>
          <div className="flex gap-2">
            <Input id="mail-to" type="email" placeholder="name@company.com" value={typed} onChange={(e) => setTyped(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }} />
            <Button type="button" variant="outline" onClick={add}>Add</Button>
          </div>
          {!!to.length && (
            <div className="flex flex-wrap gap-2 pt-1">
              {to.map((email) => (
                <button key={email} type="button" onClick={() => toggle(email)} aria-label={`Remove ${email}`}
                  className="flex items-center gap-1 rounded-full border bg-muted px-2.5 py-1 text-xs">
                  {email}<X className="h-3 w-3" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="space-y-1.5">
          <p className="text-sm font-medium">People in the portal</p>
          {!error && !people.length && <p className="text-sm text-muted-foreground">No people to show.</p>}
          {error && <p className="text-sm text-destructive">Could not load the people list. You can still type an address.</p>}
          <ul className="max-h-60 divide-y overflow-y-auto rounded-xl border">
            {people.map((p) => (
              <li key={p.email}>
                <button type="button" aria-pressed={to.includes(p.email)} onClick={() => toggle(p.email)} className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-muted/50">
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">{p.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">{p.role} · {p.email}</span>
                  </span>
                  {to.includes(p.email) && <Check className="h-4 w-4 text-primary" />}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-muted-foreground">{ready ? '' : 'Save a draft or submit the report first.'}</span>
          <Button type="button" disabled={send.isPending} onClick={submit}>
            {send.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}Send email
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
