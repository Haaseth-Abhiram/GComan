/** Admin: turn a finished lead into a deal in Zoho CRM. This changes the CRM. */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { ArrowRight, ArrowRightLeft, Check, Flag, Handshake, Loader2, Mail, Phone, TriangleAlert } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ToastAction } from '@/components/ui/toast';
import { FormBody, FormDialogContent, FormFooter, FormHeader, FormSection, Required } from '@/components/admin/FormDialog';
import { useToast } from '@/hooks/use-toast';
import { DEAL_STAGES, convertLead, type CrmLead } from '@/portal/lib/zohoCrm';

/** The date that many days from today in Oman, as YYYY-MM-DD. */
const inDays = (days: number) => new Date(Date.now() + days * 86_400_000).toLocaleDateString('en-CA', { timeZone: 'Asia/Muscat' });

const DealForm = ({ lead, onClose, onConverted }: { lead: CrmLead; onClose: () => void; onConverted: () => void }) => {
  const { toast } = useToast();
  const [form, setForm] = useState({ dealName: (lead.company || lead.name).slice(0, 120), closingDate: '', stage: DEAL_STAGES[0], amount: '' });
  const convert = useMutation({
    mutationFn: () => convertLead({ leadId: lead.id, dealName: form.dealName, closingDate: form.closingDate, stage: form.stage, amount: form.amount === '' ? null : Number(form.amount) }),
    onSuccess: () => {
      toast({ title: 'Deal created in Zoho CRM', action: <ToastAction altText="View deals" asChild><Link to="/admin/zoho-crm">View deals</Link></ToastAction> });
      onConverted();
      onClose();
    },
    onError: (e: Error) => toast({ title: 'The lead was not converted', description: e.message, variant: 'destructive' }),
  });
  const initials = (lead.name || lead.company || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
  const missing = !form.dealName.trim() ? 'Enter the deal name.' : !form.closingDate ? 'Choose the closing date.' : '';
  return (
    <form className="flex min-h-0 flex-1 flex-col" onSubmit={(e) => { e.preventDefault(); convert.mutate(); }}>
      <FormHeader icon={ArrowRightLeft} title="Convert to deal" description="Turn this finished lead into a sales deal in Zoho CRM." />
      <FormBody>
        <div className="rounded-lg border border-border bg-white p-4 shadow-sm sm:p-5">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-bold text-white">{initials}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold">{lead.name || 'Unnamed lead'}</p>
              <p className="truncate text-sm text-muted-foreground">{lead.company || 'No company'}</p>
            </div>
            {lead.status && <Badge variant="outline">{lead.status}</Badge>}
          </div>
          {(lead.email || lead.phone) && (
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
              {lead.email && <span className="inline-flex min-w-0 items-center gap-1.5"><Mail className="h-3.5 w-3.5 shrink-0" /><span className="break-all">{lead.email}</span></span>}
              {lead.phone && <span className="inline-flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" />{lead.phone}</span>}
            </div>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t pt-3 text-xs font-semibold">
            <span className="rounded-full bg-muted px-3 py-1">Lead</span>
            <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" aria-label="becomes" />
            <span className="rounded-full bg-primary/10 px-3 py-1 text-primary">Contact</span>
            <span className="rounded-full bg-primary/10 px-3 py-1 text-primary">Account</span>
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-800">Deal</span>
          </div>
        </div>

        <FormSection icon={Handshake} title="Deal details" hint="Name it, value it and set when you expect to close it.">
          <div className="space-y-2 sm:col-span-2"><Label htmlFor="dl-name">Deal name<Required /></Label><Input id="dl-name" required maxLength={120} value={form.dealName} onChange={(e) => setForm({ ...form, dealName: e.target.value })} /></div>
          <div className="space-y-2"><Label htmlFor="dl-date">Closing date<Required /></Label><Input id="dl-date" type="date" required value={form.closingDate} onChange={(e) => setForm({ ...form, closingDate: e.target.value })} />
            <div className="flex flex-wrap gap-1.5">
              {[7, 30, 90].map((days) => (
                <button key={days} type="button" onClick={() => setForm({ ...form, closingDate: inDays(days) })}
                  className="rounded-full border px-2.5 py-0.5 text-xs text-muted-foreground hover:border-primary hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  In {days} days
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2"><Label htmlFor="dl-amount">Amount</Label><Input id="dl-amount" type="number" min="0" step="0.01" placeholder="Optional" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} /></div>
        </FormSection>

        <FormSection icon={Flag} title="Stage" hint="Where the sale stands now.">
          <div className="grid gap-2 sm:col-span-2 sm:grid-cols-2" role="group" aria-label="Stage">
            {DEAL_STAGES.map((stage) => {
              const on = form.stage === stage;
              const colour = stage === 'Closed Won' ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                : stage === 'Closed Lost' ? 'border-red-500 bg-red-50 text-red-800' : 'border-primary bg-primary/5 text-primary';
              return (
                <button key={stage} type="button" aria-pressed={on} onClick={() => setForm({ ...form, stage })}
                  className={`flex items-center justify-between gap-2 rounded-xl border p-3 text-left text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring ${on ? colour : 'hover:border-primary/40'}`}>
                  {stage}{on && <Check className="h-4 w-4 shrink-0" />}
                </button>
              );
            })}
          </div>
        </FormSection>

        <p className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />This changes your Zoho CRM. The lead leaves the Leads list and this can't be undone from here.
        </p>
      </FormBody>
      <FormFooter>
        <span className="mr-auto self-center text-xs text-muted-foreground">{missing}</span>
        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
        <Button type="submit" disabled={convert.isPending || !!missing}>
          {convert.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ArrowRightLeft className="mr-2 h-4 w-4" />}Convert in Zoho
        </Button>
      </FormFooter>
    </form>
  );
};

export const ConvertLeadDialog = ({ lead, onClose, onConverted }: { lead: CrmLead | null; onClose: () => void; onConverted: () => void }) => (
  <Dialog open={!!lead} onOpenChange={(o) => !o && onClose()}>
    <FormDialogContent>{lead && <DealForm key={lead.id} lead={lead} onClose={onClose} onConverted={onConverted} />}</FormDialogContent>
  </Dialog>
);
