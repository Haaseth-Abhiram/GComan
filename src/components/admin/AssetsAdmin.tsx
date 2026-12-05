/** Admin → Asset Tracker: the register, employees' requests and dates coming up. */
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Boxes, CalendarRange, ClipboardList, Download, History, Loader2, PackagePlus, Pencil, Plus, Trash2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ChoiceBar, FormBody, FormDialogContent, FormFooter, FormHeader, FormSection, Required } from '@/components/admin/FormDialog';
import { downloadAssets } from '@/components/admin/assetReport';
import { useToast } from '@/hooks/use-toast';
import { fmtDate } from '@/portal/lib/attendance';
import { whenText } from '@/portal/lib/notifications';
import { AssetBadge, DueList, RequestBadge } from '@/portal/components/Assets';
import {
  ASSETS_KEY, CATEGORY_TEXT, CLASS_TEXT, CONDITION_TEXT, HISTORY_TEXT, STATUS_TEXT, assetAction, assetPeople, decideRequest, deleteAsset,
  fetchAdminAssets, fetchAssetHistory, saveAsset, type AdminAssets, type Asset, type AssetAction, type AssetCategory,
  type AssetClass, type AssetCondition, type AssetInput, type AssetRequest, type AssetStatus,
} from '@/portal/lib/assets';

const NONE = '__none__';
const empty: AssetInput = {
  tag: '', name: '', class: 'staff', category: 'laptop', serial_no: '', location: '', condition: 'good',
  purchase_date: '', purchase_cost: '', supplier: '', warranty_until: '', insurance_until: '', service_due: '', renews_on: '', seats: '', notes: '',
};
const toInput = (a: Asset): AssetInput => ({
  tag: a.tag, name: a.name, class: a.class, category: a.category, serial_no: a.serial_no ?? '', location: a.location ?? '',
  condition: a.condition, purchase_date: a.purchase_date ?? '', purchase_cost: a.purchase_cost == null ? '' : String(a.purchase_cost),
  supplier: a.supplier ?? '', warranty_until: a.warranty_until ?? '', insurance_until: a.insurance_until ?? '',
  service_due: a.service_due ?? '', renews_on: a.renews_on ?? '', seats: String(a.seats ?? 1), notes: a.notes ?? '',
});

const ACTION_TEXT: Record<AssetAction, string> = {
  issue: 'Add people', return: 'Take back', repair: 'Send for repair', available: 'Back in stock',
  retired: 'Retire', lost: 'Mark lost', serviced: 'Record service',
};
const SHARED_ACTION_TEXT: Partial<Record<AssetAction, string>> = { return: 'Remove people' };
const actionText = (a: Asset, action: AssetAction) => (a.seats && SHARED_ACTION_TEXT[action]) || ACTION_TEXT[action];
const sharers = (a: Asset) => a.sharers ?? [];
const hasRoom = (a: Asset) => a.status === 'available' && (!a.seats || sharers(a).length < a.seats);
const inUse = (a: Asset) => a.status === 'assigned' || sharers(a).length > 0;
const usedText = (a: Asset) => `${sharers(a).length} of ${a.seats} given, ${(a.seats ?? 0) - sharers(a).length} free`;
const actionsFor = (a: Asset): AssetAction[] => {
  const s = a.status;
  if (s === 'available') {
    const share: AssetAction[] = [...(hasRoom(a) ? ['issue' as const] : []), ...(sharers(a).length ? ['return' as const] : [])];
    return [...share, 'serviced', 'repair', 'retired', 'lost'];
  }
  return s === 'assigned' ? ['issue', 'return', 'serviced', 'repair', 'lost']
    : s === 'in_repair' ? ['available', 'serviced', 'retired']
      : ['available'];
};

const useRefresh = () => {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: ASSETS_KEY });
};
const useFail = () => {
  const { toast } = useToast();
  return (e: Error) => toast({ title: 'Could not save', description: e.message, variant: 'destructive' });
};

type Editing = { id: string | null; form: AssetInput };

/** Tick one person or a whole group. */
const PeoplePicker = ({ people, picked, onChange }: { people: AdminAssets['people']; picked: string[]; onChange: (ids: string[]) => void }) => {
  const [find, setFind] = useState('');
  const f = find.trim().toLowerCase();
  const list = people.filter((p) => !f || `${p.full_name} ${p.employee_code}`.toLowerCase().includes(f));
  const all = list.length > 0 && list.every((p) => picked.includes(p.id));
  const toggle = (id: string, on: boolean) => onChange(on ? [...picked, id] : picked.filter((x) => x !== id));
  if (!people.length) return <p className="text-sm text-muted-foreground">No one to choose.</p>;
  return (
    <div className="space-y-2">
      <Input aria-label="Search people" placeholder="Search name or employee ID" value={find} onChange={(e) => setFind(e.target.value)} />
      <label className="flex items-center gap-2 text-sm font-medium">
        <Checkbox checked={all} disabled={!list.length}
          onCheckedChange={(v) => onChange(v === true ? [...new Set([...picked, ...list.map((p) => p.id)])] : picked.filter((id) => !list.some((p) => p.id === id)))} />
        Select all ({picked.length} selected)
      </label>
      <ul className="max-h-48 divide-y overflow-y-auto rounded-md border">
        {list.map((p) => (
          <li key={p.id}>
            <label className="flex cursor-pointer items-center gap-2 px-3 py-2 text-sm">
              <Checkbox checked={picked.includes(p.id)} onCheckedChange={(v) => toggle(p.id, v === true)} />
              {p.full_name} <span className="text-xs text-muted-foreground">({p.employee_code})</span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
};

const EditDialog = ({ editing, setEditing, people }: { editing: Editing | null; setEditing: (e: Editing | null) => void; people: AdminAssets['people'] }) => {
  const refresh = useRefresh();
  const fail = useFail();
  const { toast } = useToast();
  // members chosen while creating a new asset
  const [members, setMembers] = useState<string[]>([]);
  const close = () => { setMembers([]); setEditing(null); };
  const save = useMutation({
    mutationFn: async () => {
      // a quantity of one is stored as empty
      const id = await saveAsset(editing!.id, { ...editing!.form, seats: Number(editing!.form.seats) === 1 ? '' : editing!.form.seats });
      if (editing!.id || !members.length) return null;
      // the asset exists by now, so a refusal here must not leave the form open to create it twice
      return assetPeople(id, 'issue', members, '', '').then(() => null, (e: Error) => e.message);
    },
    onSuccess: (problem) => {
      toast(problem ? { title: 'Asset saved, but members were not added', description: problem, variant: 'destructive' } : { title: 'Asset saved' });
      close(); void refresh();
    },
    onError: fail,
  });
  const f = editing?.form;
  const places = Number(f?.seats) || null;
  const tooMany = !editing?.id && places !== null && members.length > places;
  const set = (patch: Partial<AssetInput>) => editing && setEditing({ ...editing, form: { ...editing.form, ...patch } });
  const field = (key: keyof AssetInput, label: string, props: React.ComponentProps<typeof Input> = {}, required = false) => (
    <div className="space-y-2">
      <Label htmlFor={`as-${key}`}>{label}{required && <Required />}</Label>
      <Input id={`as-${key}`} required={required} value={f?.[key] ?? ''} onChange={(e) => set({ [key]: e.target.value })} {...props} />
    </div>
  );
  return (
    <Dialog open={!!editing} onOpenChange={(o) => !o && close()}>
      <FormDialogContent>
        {f && (
          <form className="flex min-h-0 flex-1 flex-col" onSubmit={(e) => { e.preventDefault(); save.mutate(); }}>
            <FormHeader icon={editing.id ? Pencil : PackagePlus} title={editing.id ? 'Edit asset' : 'New asset'} description="One entry for each item." />
            <FormBody>
              <FormSection icon={ClipboardList} title="Item" hint="What it is and where it is.">
                <div className="space-y-2 sm:col-span-2"><Label>Type</Label>
                  <ChoiceBar label="Type" options={CLASS_TEXT} value={f.class} columns="grid-cols-3" onPick={(v) => set({ class: v as AssetClass })} /></div>
                {field('name', 'Name', { maxLength: 120, placeholder: 'e.g. Dell Latitude 5440' }, true)}
                {field('tag', 'Asset tag', { maxLength: 30, placeholder: 'e.g. IT-001', className: 'font-mono' }, true)}
                <div className="space-y-2"><Label>Category</Label>
                  <Select value={f.category} onValueChange={(v) => set({ category: v as AssetCategory })}>
                    <SelectTrigger aria-label="Category"><SelectValue /></SelectTrigger>
                    <SelectContent>{Object.entries(CATEGORY_TEXT).map(([k, t]) => <SelectItem key={k} value={k}>{t}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                {field('serial_no', 'Serial / plate number', { maxLength: 100 })}
                {field('location', 'Location', { maxLength: 120, placeholder: 'e.g. Sohar warehouse' })}
                {field('seats', 'Quantity (how many)', { type: 'number', min: 1, max: 500, step: '1', placeholder: '1' })}
                <div className="space-y-2"><Label>Condition</Label>
                  <ChoiceBar label="Condition" options={CONDITION_TEXT} value={f.condition} columns="grid-cols-4" onPick={(v) => set({ condition: v as AssetCondition })} /></div>
              </FormSection>

              {!editing.id && (
                <FormSection icon={PackagePlus} title="Members" hint="Optional. Tick who uses it now.">
                  <div className="space-y-2 sm:col-span-2">
                    <PeoplePicker people={people} picked={members} onChange={setMembers} />
                    {tooMany && <p className="text-xs text-destructive">You ticked {members.length} people but the quantity is {places}. Raise it or untick some.</p>}
                  </div>
                </FormSection>
              )}

              <FormSection icon={CalendarRange} title="Purchase and dates" hint="Dates are flagged 30 days before they pass.">
                {field('purchase_date', 'Bought on', { type: 'date' })}
                {field('purchase_cost', 'Cost (OMR)', { type: 'number', min: 0, step: '0.001' })}
                {field('supplier', 'Supplier', { maxLength: 120 })}
                {field('warranty_until', 'Warranty until', { type: 'date' })}
                {field('insurance_until', 'Insurance until', { type: 'date' })}
                {field('service_due', 'Next service due', { type: 'date' })}
                {field('renews_on', 'Renews on (rent, subscription)', { type: 'date' })}
                <div className="space-y-2 sm:col-span-2"><Label htmlFor="as-notes">Notes</Label>
                  <Textarea id="as-notes" rows={3} maxLength={2000} value={f.notes} onChange={(e) => set({ notes: e.target.value })} /></div>
              </FormSection>
            </FormBody>
            <FormFooter>
              <Button type="button" variant="outline" onClick={close}>Cancel</Button>
              <Button type="submit" disabled={save.isPending || tooMany}>{save.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Save asset</Button>
            </FormFooter>
          </form>
        )}
      </FormDialogContent>
    </Dialog>
  );
};

/** One asset: details, what can be done with it, and its history. */
const AssetDialog = ({ asset, data, onClose, onEdit }: { asset: Asset; data: AdminAssets; onClose: () => void; onEdit: () => void }) => {
  const refresh = useRefresh();
  const fail = useFail();
  const { toast } = useToast();
  const history = useQuery({ queryKey: [...ASSETS_KEY, 'history', asset.id], queryFn: () => fetchAssetHistory(asset.id) });
  const [action, setAction] = useState<AssetAction | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [condition, setCondition] = useState<string>(asset.condition);
  const [nextService, setNextService] = useState('');
  const [deleting, setDeleting] = useState(false);
  const start = (a: AssetAction) => { setAction(a); setPicked([]); setNote(''); setCondition(asset.condition); setNextService(''); };

  // adding anyone, or choosing whom to remove from a shared item
  const choosing = action === 'issue' || (action === 'return' && !!asset.seats);
  const has = (id: string) => asset.holder_id === id || sharers(asset).some((s) => s.id === id);
  const choices = action === 'return' ? sharers(asset) : data.people.filter((p) => !has(p.id));
  const room = action === 'issue' && asset.seats ? asset.seats - sharers(asset).length : null;
  const tooMany = room !== null && picked.length > room;
  const run = useMutation({
    mutationFn: () => choosing ? assetPeople(asset.id, action as 'issue' | 'return', picked, note, condition)
      : assetAction(asset.id, action!, { note, condition, service_due: nextService }),
    onSuccess: () => { toast({ title: 'Saved' }); setAction(null); void refresh(); }, onError: fail,
  });
  const remove = useMutation({
    mutationFn: () => deleteAsset(asset.id),
    onSuccess: () => { toast({ title: 'Asset deleted' }); onClose(); void refresh(); }, onError: fail,
  });
  const facts: [string, string | null | undefined][] = [
    ['Type', CLASS_TEXT[asset.class]], ['Category', CATEGORY_TEXT[asset.category]], ['Serial / plate', asset.serial_no],
    ['Location', asset.location], ['Condition', CONDITION_TEXT[asset.condition]],
    ['Held by', asset.holder && `${asset.holder} (${asset.holder_code})`], ['Issued on', asset.assigned_on && fmtDate(asset.assigned_on)],
    ['Bought on', asset.purchase_date && fmtDate(asset.purchase_date)],
    ['Cost', asset.purchase_cost == null ? null : `OMR ${Number(asset.purchase_cost).toFixed(3)}`], ['Supplier', asset.supplier],
    ['Warranty until', asset.warranty_until && fmtDate(asset.warranty_until)],
    ['Insurance until', asset.insurance_until && fmtDate(asset.insurance_until)],
    ['Next service', asset.service_due && fmtDate(asset.service_due)],
    ['Renews on', asset.renews_on && fmtDate(asset.renews_on)],
    ['Quantity', asset.seats ? `${asset.seats} (${usedText(asset)})` : '1'],
    ['Given to', sharers(asset).map((p) => `${p.full_name} (${p.employee_code})`).join(', ')],
  ];
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex flex-wrap items-center gap-2 pr-6">{asset.name} <AssetBadge asset={asset} /></DialogTitle>
          <DialogDescription className="font-mono">{asset.tag}</DialogDescription>
        </DialogHeader>
        <DueList due={asset.due} />
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {facts.filter(([, v]) => v).map(([label, v]) => (
            <div key={label}><dt className="text-xs text-muted-foreground">{label}</dt><dd className="text-sm font-medium">{v}</dd></div>
          ))}
        </dl>
        {asset.notes && <p className="whitespace-pre-wrap rounded-md bg-muted p-3 text-sm">{asset.notes}</p>}

        {data.can_edit && (
          <div className="space-y-3 border-t pt-4">
            <div className="flex flex-wrap gap-2">
              {actionsFor(asset).map((a) => <Button key={a} size="sm" variant={action === a ? 'default' : 'outline'} onClick={() => start(a)}>{actionText(asset, a)}</Button>)}
              <Button size="sm" variant="outline" className="gap-2" onClick={onEdit}><Pencil className="h-4 w-4" />Edit</Button>
              {!inUse(asset) && <Button size="sm" variant="ghost" className="gap-2 text-destructive" onClick={() => { setAction(null); setDeleting(true); }}><Trash2 className="h-4 w-4" />Delete</Button>}
            </div>
            {deleting && (
              <div className="flex flex-wrap items-center gap-2 rounded-md border border-destructive/40 p-3 text-sm">
                <span className="flex-1">Delete this asset and its history? This cannot be undone.</span>
                <Button size="sm" variant="outline" onClick={() => setDeleting(false)}>Keep</Button>
                <Button size="sm" variant="destructive" disabled={remove.isPending} onClick={() => remove.mutate()}>Delete</Button>
              </div>
            )}
            {action && (
              <form className="grid gap-3 rounded-md border p-3 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); run.mutate(); }}>
                {choosing && (
                  <div className="space-y-2 sm:col-span-2"><Label>People<Required /></Label>
                    <PeoplePicker people={choices} picked={picked} onChange={setPicked} />
                    {room !== null && <p className={`text-xs ${tooMany ? 'text-destructive' : 'text-muted-foreground'}`}>{room} free{tooMany ? '. Select fewer people, or raise the quantity in Edit.' : ''}</p>}
                    {action === 'issue' && !asset.seats && (picked.length > 1 || (!!asset.holder_id && picked.length > 0)) && (
                      <p className="text-xs text-muted-foreground">This item will become shared by {picked.length + (asset.holder_id ? 1 : 0)} people.</p>
                    )}
                  </div>
                )}
                {action === 'serviced' && (
                  <div className="space-y-2 sm:col-span-2"><Label htmlFor="as-next">Next service due</Label>
                    <Input id="as-next" type="date" value={nextService} onChange={(e) => setNextService(e.target.value)} /></div>
                )}
                <div className="space-y-2 sm:col-span-2"><Label>Condition now</Label>
                  <ChoiceBar label="Condition now" options={CONDITION_TEXT} value={condition} columns="grid-cols-4" onPick={setCondition} /></div>
                <div className="space-y-2 sm:col-span-2"><Label htmlFor="as-note">Note</Label>
                  <Textarea id="as-note" rows={2} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} /></div>
                <div className="flex justify-end gap-2 sm:col-span-2">
                  <Button type="button" size="sm" variant="outline" onClick={() => setAction(null)}>Cancel</Button>
                  <Button type="submit" size="sm" disabled={run.isPending || (choosing && (!picked.length || tooMany))}>
                    {run.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{actionText(asset, action)}
                  </Button>
                </div>
              </form>
            )}
          </div>
        )}

        <div className="border-t pt-4">
          <h3 className="mb-2 flex items-center gap-2 text-sm font-bold"><History className="h-4 w-4" />History</h3>
          {history.isLoading ? <Loader2 className="h-4 w-4 animate-spin" />
            : history.error ? <p className="text-sm text-destructive">{(history.error as Error).message}</p> : (
              <ul className="divide-y">
                {history.data?.map((h) => (
                  <li key={h.id} className="py-2 text-sm">
                    <span className="font-medium">{HISTORY_TEXT[h.action] ?? h.action}{h.employee_name ? ` · ${h.employee_name}` : ''}</span>
                    <span className="block text-xs text-muted-foreground">{whenText(h.at)}{h.actor_name ? ` by ${h.actor_name}` : ''}</span>
                    {h.note && <span className="block text-xs">{h.note}</span>}
                  </li>
                ))}
              </ul>
            )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

const Requests = ({ data }: { data: AdminAssets }) => {
  const refresh = useRefresh();
  const fail = useFail();
  const [deciding, setDeciding] = useState<{ r: AssetRequest; approve: boolean } | null>(null);
  const [note, setNote] = useState('');
  const [asset, setAsset] = useState(NONE);
  const start = (r: AssetRequest, approve: boolean) => { setDeciding({ r, approve }); setNote(''); setAsset(NONE); };
  const decide = useMutation({
    mutationFn: () => decideRequest(deciding!.r.id, deciding!.approve, note, asset === NONE ? null : asset),
    onSuccess: () => { setDeciding(null); void refresh(); }, onError: fail,
  });
  const free = data.assets.filter((a) => hasRoom(a) && !sharers(a).some((p) => p.id === deciding?.r.employee_id));
  return (
    <Card>
      <CardContent className="pt-6">
        {!data.requests.length ? <p className="py-8 text-center text-sm text-muted-foreground">No requests yet.</p> : (
          <ul className="divide-y">
            {data.requests.map((r) => (
              <li key={r.id} className="flex flex-wrap items-start gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{r.title}</p>
                  <p className="text-xs text-muted-foreground">{r.employee} · {r.kind === 'item' ? 'New item' : `Problem with ${r.asset ?? 'a deleted item'}`} · {whenText(r.created_at)}</p>
                  {r.details && <p className="mt-1 whitespace-pre-wrap text-sm">{r.details}</p>}
                  {r.decision_note && <p className="mt-1 text-xs text-muted-foreground">{r.decided_by}: {r.decision_note}</p>}
                </div>
                <RequestBadge status={r.status} />
                {r.status === 'pending' && data.can_decide && (
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => start(r, true)}>Approve</Button>
                    <Button size="sm" variant="outline" onClick={() => start(r, false)}>Reject</Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
      <Dialog open={!!deciding} onOpenChange={(o) => !o && setDeciding(null)}>
        <DialogContent>
          {deciding && (
            <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); decide.mutate(); }}>
              <DialogHeader>
                <DialogTitle>{deciding.approve ? 'Approve request' : 'Reject request'}</DialogTitle>
                <DialogDescription>{deciding.r.employee}: {deciding.r.title}</DialogDescription>
              </DialogHeader>
              {deciding.approve && deciding.r.kind === 'item' && data.can_edit && (
                <div className="space-y-2"><Label>Issue an item now (optional)</Label>
                  <Select value={asset} onValueChange={setAsset}>
                    <SelectTrigger aria-label="Item to issue"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value={NONE}>Not now</SelectItem>
                      {free.map((a) => <SelectItem key={a.id} value={a.id}>{a.tag} · {a.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              )}
              <div className="space-y-2"><Label htmlFor="rq-note">Note to the employee{!deciding.approve && <Required />}</Label>
                <Textarea id="rq-note" rows={3} maxLength={1000} required={!deciding.approve} value={note} onChange={(e) => setNote(e.target.value)} /></div>
              <DialogFooter className="gap-2">
                <Button type="button" variant="outline" onClick={() => setDeciding(null)}>Cancel</Button>
                <Button type="submit" variant={deciding.approve ? 'default' : 'destructive'} disabled={decide.isPending}>{deciding.approve ? 'Approve' : 'Reject'}</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
};

type Tab = 'register' | 'requests' | 'due';

const AssetsAdmin = () => {
  const { data, isLoading, error } = useQuery({ queryKey: [...ASSETS_KEY, 'admin'], queryFn: fetchAdminAssets });
  const [tab, setTab] = useState<Tab>('register');
  const [type, setType] = useState<AssetClass | 'all'>('all');
  const [status, setStatus] = useState<AssetStatus | 'all'>('all');
  const [search, setSearch] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const [editing, setEditing] = useState<Editing | null>(null);

  const q = search.trim().toLowerCase();
  const shown = data?.assets.filter((a) => (type === 'all' || a.class === type) && (status === 'all' || (status === 'assigned' ? inUse(a) : status === 'available' ? hasRoom(a) : a.status === status))
    && (!q || [a.tag, a.name, a.serial_no, a.location, a.holder, ...sharers(a).map((p) => p.full_name), CATEGORY_TEXT[a.category]].some((v) => v?.toLowerCase().includes(q)))) ?? [];
  const due = data?.assets.filter((a) => a.due.length).sort((a, b) => a.due[0].date.localeCompare(b.due[0].date)) ?? [];
  const pending = data?.requests.filter((r) => r.status === 'pending').length ?? 0;
  const opened = data?.assets.find((a) => a.id === openId);

  const table = (list: Asset[], none: string) => !list.length ? <p className="py-8 text-center text-sm text-muted-foreground">{none}</p> : (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader><TableRow><TableHead>Asset</TableHead><TableHead>Category</TableHead><TableHead>Location</TableHead><TableHead>Quantity</TableHead><TableHead>Held by</TableHead><TableHead>Status</TableHead><TableHead>Coming up</TableHead><TableHead /></TableRow></TableHeader>
        <TableBody>
          {list.map((a) => (
            <TableRow key={a.id}>
              <TableCell><div className="font-medium">{a.name}</div><div className="font-mono text-xs text-muted-foreground">{a.tag}</div></TableCell>
              <TableCell><div>{CATEGORY_TEXT[a.category]}</div><div className="text-xs text-muted-foreground">{CLASS_TEXT[a.class]}</div></TableCell>
              <TableCell>{a.location ?? '—'}</TableCell>
              <TableCell><div className="font-medium">{a.seats ?? 1}</div>{a.seats && <div className="whitespace-nowrap text-xs text-muted-foreground">{usedText(a)}</div>}</TableCell>
              <TableCell>{a.seats ? sharers(a).map((p) => p.full_name).join(', ') || '—' : a.holder ?? '—'}</TableCell>
              <TableCell><AssetBadge asset={a} /></TableCell>
              <TableCell><DueList due={a.due} /></TableCell>
              <TableCell className="whitespace-nowrap text-right">
                {data?.can_edit && <Button size="sm" variant="ghost" aria-label={`Edit ${a.name}`} onClick={() => setEditing({ id: a.id, form: toInput(a) })}><Pencil className="h-4 w-4" /></Button>}
                <Button size="sm" variant="outline" aria-label={`Open ${a.name}`} onClick={() => setOpenId(a.id)}>Open</Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div><h1 className="text-2xl font-bold">Asset Tracker</h1><p className="text-sm text-muted-foreground">Staff equipment, plant and warehouse items, offices, accommodation and subscriptions, and who uses them.</p></div>
        {data && (
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" className="gap-2" disabled={!shown.length} onClick={() => downloadAssets('excel', shown)}><Download className="h-4 w-4" />Excel</Button>
            <Button variant="outline" size="sm" className="gap-2" disabled={!shown.length} onClick={() => downloadAssets('pdf', shown)}><Download className="h-4 w-4" />PDF</Button>
            {data.can_edit && <Button size="sm" onClick={() => setEditing({ id: null, form: empty })}><Plus className="mr-2 h-4 w-4" />New asset</Button>}
          </div>
        )}
      </div>

      {isLoading ? <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
        : error || !data ? <p className="text-sm text-destructive">{(error as Error)?.message}</p> : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {([['All assets', data.assets.length], ['In use', data.assets.filter(inUse).length],
                ['Available', data.assets.filter(hasRoom).length], ['Need attention', due.length]] as const).map(([label, n]) => (
                <Card key={label}><CardContent className="flex items-center gap-4 p-5"><Boxes className="h-5 w-5 text-primary" />
                  <div><p className="text-sm text-muted-foreground">{label}</p><p className="text-2xl font-bold">{n}</p></div></CardContent></Card>
              ))}
            </div>
            <ChoiceBar label="Section" value={tab} columns="grid-cols-3" onPick={(v) => setTab(v as Tab)}
              options={{ register: 'Register', requests: `Requests (${pending})`, due: `Expiry & service (${due.length})` }} />
            {tab === 'register' && (
              <Card>
                <CardContent className="space-y-4 pt-6">
                  <div className="flex flex-wrap gap-3">
                    <Input aria-label="Search assets" placeholder="Search tag, name, serial, location or person" className="max-w-sm" value={search} onChange={(e) => setSearch(e.target.value)} />
                    <Select value={type} onValueChange={(v) => setType(v as AssetClass | 'all')}>
                      <SelectTrigger className="w-48" aria-label="Type"><SelectValue /></SelectTrigger>
                      <SelectContent><SelectItem value="all">All types</SelectItem>{Object.entries(CLASS_TEXT).map(([k, t]) => <SelectItem key={k} value={k}>{t}</SelectItem>)}</SelectContent>
                    </Select>
                    <Select value={status} onValueChange={(v) => setStatus(v as AssetStatus | 'all')}>
                      <SelectTrigger className="w-40" aria-label="Status"><SelectValue /></SelectTrigger>
                      <SelectContent><SelectItem value="all">All statuses</SelectItem>{Object.entries(STATUS_TEXT).map(([k, t]) => <SelectItem key={k} value={k}>{t}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  {table(shown, data.assets.length ? 'Nothing matches.' : 'No assets yet.')}
                </CardContent>
              </Card>
            )}
            {tab === 'requests' && <Requests data={data} />}
            {tab === 'due' && <Card><CardContent className="pt-6">{table(due, 'No warranty, insurance, service or renewal dates in the next 30 days.')}</CardContent></Card>}
            {opened && !editing && (
              <AssetDialog key={opened.id} asset={opened} data={data} onClose={() => setOpenId(null)}
                onEdit={() => setEditing({ id: opened.id, form: toInput(opened) })} />
            )}
          </>
        )}
      <EditDialog editing={editing} setEditing={setEditing} people={data?.people ?? []} />
    </div>
  );
};

export default AssetsAdmin;
