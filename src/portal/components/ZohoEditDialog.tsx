/** Super Admin: edit one lead, contact or deal. Saving changes the Zoho CRM. */
import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Loader2, Pencil, TriangleAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FormBody, FormDialogContent, FormFooter, FormHeader, FormSection, Required } from '@/components/admin/FormDialog';
import { useToast } from '@/hooks/use-toast';
import { DEAL_STAGES, EDIT_FIELDS, updateRecord, type CrmRecord } from '@/portal/lib/zohoCrm';

export type EditTarget = CrmRecord & { module: string };

const REQUIRED = ['Last_Name', 'Company', 'Deal_Name', 'Stage'];
// Suggestions only: your CRM may have its own statuses.
const LEAD_STATUSES = ['Not Contacted', 'Attempted to Contact', 'Contacted', 'Contact in Future', 'Pre-Qualified', 'Not Qualified', 'Junk Lead', 'Lost Lead'];

const EditForm = ({ target, onClose, onSaved }: { target: EditTarget; onClose: () => void; onSaved: () => void }) => {
  const { toast } = useToast();
  const [form, setForm] = useState(target.values);
  // Only what was changed is sent, so untouched fields are never overwritten.
  const changes = Object.fromEntries(Object.entries(form).filter(([f, v]) => v !== target.values[f]));
  const save = useMutation({
    mutationFn: () => updateRecord(target.module, target.id, changes),
    onSuccess: () => {
      toast({ title: 'Saved to Zoho CRM' });
      onSaved();
      onClose();
    },
    onError: (e: Error) => toast({ title: 'The change was not saved', description: e.message, variant: 'destructive' }),
  });
  const kind = target.module.replace(/s$/, '').toLowerCase();
  // A deal can be in a custom stage; keep it selectable.
  const stages = [...new Set([target.values.Stage, ...DEAL_STAGES].filter(Boolean))];
  return (
    <form className="flex min-h-0 flex-1 flex-col" onSubmit={(e) => { e.preventDefault(); save.mutate(); }}>
      <FormHeader icon={Pencil} title={`Edit ${kind}`} description="Changes are saved directly in Zoho CRM." />
      <FormBody>
        <FormSection icon={Pencil} title="Details" hint="Only the fields you change are sent to Zoho.">
          {EDIT_FIELDS[target.module].map((f) => (
            <div key={f} className="space-y-2">
              <Label htmlFor={`zc-${f}`}>{f.replace(/_/g, ' ')}{REQUIRED.includes(f) && <Required />}</Label>
              {f === 'Stage' ? (
                <select id={`zc-${f}`} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" value={form[f]} onChange={(e) => setForm({ ...form, [f]: e.target.value })}>
                  {stages.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              ) : (
                <Input id={`zc-${f}`} maxLength={120} required={REQUIRED.includes(f) && !!target.values[f]}
                  type={f === 'Email' ? 'email' : f === 'Amount' ? 'number' : 'text'} {...(f === 'Amount' ? { min: 0, step: 'any' } : {})}
                  list={f === 'Lead_Status' ? 'zc-statuses' : undefined}
                  value={form[f]} onChange={(e) => setForm({ ...form, [f]: e.target.value })} />
              )}
            </div>
          ))}
          <datalist id="zc-statuses">{LEAD_STATUSES.map((s) => <option key={s} value={s} />)}</datalist>
        </FormSection>
        <p className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />This changes your Zoho CRM.
        </p>
      </FormBody>
      <FormFooter>
        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
        <Button type="submit" disabled={save.isPending || !Object.keys(changes).length}>
          {save.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Save to Zoho
        </Button>
      </FormFooter>
    </form>
  );
};

export const ZohoEditDialog = ({ target, onClose, onSaved }: { target: EditTarget | null; onClose: () => void; onSaved: () => void }) => (
  <Dialog open={!!target} onOpenChange={(o) => !o && onClose()}>
    <FormDialogContent>{target && <EditForm key={target.id} target={target} onClose={onClose} onSaved={onSaved} />}</FormDialogContent>
  </Dialog>
);
