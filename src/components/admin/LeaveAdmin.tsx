import { useState } from 'react';
import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarDays, Check, ChevronLeft, ChevronRight, Hourglass, Loader2, MessageSquareText, Palmtree, Pencil, Plus, Trash2, X } from 'lucide-react';
import { Hero, KpiCard } from '@/portal/theme/ui';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { FormBody, FormDialogContent, FormFooter, FormHeader, FormSection, Required } from '@/components/admin/FormDialog';
import { useToast } from '@/hooks/use-toast';
import { isNewRequest, usePendingLeave } from '@/components/admin/pendingLeave';
import { useCan } from '@/portal/lib/useCan';
import { fmtDate } from '@/portal/lib/attendance';
import { whenText } from '@/portal/lib/notifications';
import { LeaveStatusBadge, LeaveSteps, leaveDates } from '@/portal/components/Leave';
import {
  STATUS_TEXT, adminDecide, deleteHoliday, fetchAdminBalances, fetchAdminLeave, fetchHolidays, fetchLeaveTypes, fmtDays,
  saveHoliday, saveLeaveType, type Holiday, type LeaveBalance, type LeaveRequest, type LeaveType,
} from '@/portal/lib/leave';

const KEY = ['admin', 'leave'];
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Muscat' });
const thisYear = () => Number(today().slice(0, 4));
const Spinner = () => <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

const YearPicker = ({ year, setYear }: { year: number; setYear: (y: number) => void }) => (
  <div className="flex items-center gap-2">
    <Button variant="outline" size="icon" aria-label="Previous year" onClick={() => setYear(year - 1)}><ChevronLeft className="h-4 w-4" /></Button>
    <span className="w-14 text-center font-medium">{year}</span>
    <Button variant="outline" size="icon" aria-label="Next year" onClick={() => setYear(year + 1)}><ChevronRight className="h-4 w-4" /></Button>
  </div>
);

const useInvalidate = () => {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: KEY });
};

// ---- Requests ----------------------------------------------------------------------------

type Filter = 'action' | 'manager_review' | 'manager_final' | 'approved' | 'rejected' | 'cancelled' | 'all';
const FILTERS: [Filter, string][] = [
  ['action', 'Waiting for you'],
  ['approved', 'Approved'], ['rejected', 'Rejected'], ['cancelled', 'Cancelled'], ['all', 'All'],
];
/** Still moving through the approval steps: listed whatever the year. */
const OPEN: Filter[] = ['action', 'manager_review', 'manager_final'];
const useRequests = (filter: Filter, year: number) => {
  const open = OPEN.includes(filter);
  const q = useQuery({
    queryKey: [...KEY, 'requests', open ? 'pending' : 'year', open ? null : year],
    queryFn: () => fetchAdminLeave(open ? 'pending' : 'all', year),
  });
  const wanted = filter === 'action' ? 'admin_review' : filter;
  return { ...q, list: (q.data ?? []).filter((r) => filter === 'all' || r.status === wanted) };
};

const RequestItem = ({ r, canDecide, balance }: { r: LeaveRequest; canDecide: boolean; balance: LeaveBalance | undefined }) => {
  const [reviewing, setReviewing] = useState(false);
  const [comment, setComment] = useState('');
  const invalidate = useInvalidate();
  const { toast } = useToast();
  const decide = useMutation({
    mutationFn: (action: 'approve' | 'reject') => adminDecide(r.id, action, comment),
    onSuccess: (x) => {
      toast({ title: STATUS_TEXT[x.status], description: `${x.employee.full_name} · ${leaveDates(x)}` });
      setReviewing(false);
      setComment('');
      void invalidate();
    },
    onError: (e: Error) => toast({ title: 'Could not save', description: e.message, variant: 'destructive' }),
  });
  const manager = r.manager?.full_name ?? 'the manager';
  const open = r.status === 'manager_review' || r.status === 'admin_review' || r.status === 'manager_final';
  return (
    <li className={isNewRequest(r) ? 'my-2 rounded-lg border-2 border-primary/40 bg-primary/5 p-4' : 'py-4'}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-bold text-white" aria-hidden="true">
          {r.employee.full_name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase()}
        </span>
        <div className="min-w-0 flex-1 text-sm">
          <p className="flex flex-wrap items-center gap-2 font-semibold text-foreground">{r.employee.full_name} <span className="font-mono text-[11px] font-normal text-muted-foreground">{r.employee.employee_code}</span>{isNewRequest(r) && <Badge>New</Badge>}</p>
          <p className="mt-1 flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="border-violet-300 text-violet-700">{r.type.name}</Badge>
            <span>{leaveDates(r)}</span><span className="font-semibold">· {fmtDays(r.days)} day{Number(r.days) === 1 ? '' : 's'}</span>
          </p>
          {/* What the employee wrote: the thing to read before deciding. */}
          <div className="mt-3 rounded-lg border border-l-4 border-secondary/20 border-l-secondary bg-secondary/5 px-4 py-3">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-secondary"><MessageSquareText className="h-4 w-4" aria-hidden="true" />Reason from {r.employee.full_name}</p>
            <p className="mt-1.5 whitespace-pre-wrap break-words text-[15px] leading-relaxed text-foreground">{r.reason || 'No reason written.'}</p>
          </div>
          <p className="mt-1.5 text-[11px] text-muted-foreground">Applied {whenText(r.created_at)}{r.manager && ` · Reporting manager: ${r.manager.full_name}`}</p>
          {balance && balance.entitled !== null && (
            <p className="mt-2 inline-block rounded-lg bg-secondary/10 px-2.5 py-1 text-xs text-secondary">
              {balance.name} balance {r.start_date.slice(0, 4)}: {fmtDays(balance.entitled)} allowed · {fmtDays(balance.used)} approved · {fmtDays(balance.pending)} pending ·{' '}
              <strong>{fmtDays(balance.remaining)} left</strong>
            </p>
          )}
          <div className="mt-1.5"><LeaveSteps r={r} /></div>
          {r.status === 'manager_review' && <p className="mt-1 text-xs font-medium text-amber-700">Step 1: waiting for {manager} to review it and send it to you.</p>}
          {r.status === 'manager_final' && <p className="mt-1 text-xs font-medium text-amber-700">You approved it; {manager} gives the final approval.</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
          <LeaveStatusBadge status={r.status} />
          {open && canDecide && !reviewing && (
            <Button size="sm" variant={r.status === 'admin_review' ? 'default' : 'outline'} onClick={() => setReviewing(true)}>
              {r.status === 'admin_review' ? 'Review' : r.status === 'manager_review' ? 'Decide now' : 'Decide instead'}
            </Button>
          )}
        </div>
      </div>
      {open && canDecide && reviewing && (
        <div className="mt-3 space-y-2 rounded-xl border border-border p-4 sm:ml-[52px]">
          <Label htmlFor={`fb-${r.id}`}>Your review / feedback</Label>
          <Textarea id={`fb-${r.id}`} rows={3} autoFocus maxLength={500} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Optional to approve, required to reject." />
          <p className="flex justify-between gap-2 text-[11px] text-muted-foreground">
            <span>
              {r.status === 'manager_final' ? `This is the final decision, made instead of ${manager}.`
                : r.status === 'manager_review' ? `${manager} has not reviewed it yet. Deciding now skips that review; if you approve, they still give the final approval.`
                  : 'If a manager is set, Approve sends it to them for the final approval; otherwise your approval is final.'}
              {' '}The employee sees your feedback.
            </span>
            <span className="tabular-nums">{comment.length}/500</span>
          </p>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" disabled={decide.isPending} onClick={() => decide.mutate('approve')}><Check className="h-4 w-4 mr-1" />Approve</Button>
            <Button size="sm" variant="destructive" disabled={decide.isPending || !comment.trim()} onClick={() => decide.mutate('reject')}><X className="h-4 w-4 mr-1" />Reject</Button>
            <Button size="sm" variant="outline" onClick={() => setReviewing(false)}>Cancel</Button>
          </div>
        </div>
      )}
    </li>
  );
};

const RequestsTab = ({ year }: { year: number }) => {
  const canDecide = useCan()('portal.leave.approve');
  const [filter, setFilter] = useState<Filter>('action');
  const { list, isLoading, error } = useRequests(filter, year);
  // How many sit behind each open filter, so nothing new is missed.
  const pending = usePendingLeave(true).data ?? [];
  const countFor = (k: Filter) => (OPEN.includes(k) ? pending.filter((r) => r.status === (k === 'action' ? 'admin_review' : k)).length : 0);
  // A request's balance is the one of the year it falls in, so load each year shown.
  const years = [...new Set(list.map((r) => Number(r.start_date.slice(0, 4))))].sort();
  const balances = useQueries({ queries: years.map((y) => ({ queryKey: [...KEY, 'balances', y], queryFn: () => fetchAdminBalances(y) })) });
  const balanceOf = (r: LeaveRequest) => balances[years.indexOf(Number(r.start_date.slice(0, 4)))]?.data
    ?.employees.find((e) => e.id === r.employee.id)?.balances.find((b) => b.id === r.type.id);
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Leave applications{OPEN.includes(filter) ? '' : ` — ${year}`}</CardTitle>
        <CardDescription>
          Order: 1) the reporting manager reviews and sends it to you, 2) you approve or reject, 3) the manager gives the final approval.
          Without a manager your decision is final.
        </CardDescription>
        <div className="flex flex-wrap gap-2 pt-2" role="group" aria-label="Filter by status">
          {FILTERS.map(([k, text]) => <Button key={k} size="sm" variant={filter === k ? 'default' : 'outline'} aria-pressed={filter === k} onClick={() => setFilter(k)}>{text}{countFor(k) > 0 && <span className="ml-1.5 rounded-full bg-amber-500 px-1.5 text-[11px] font-bold text-white">{countFor(k)}</span>}</Button>)}
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? <Spinner /> : error ? <p className="text-sm text-destructive">{(error as Error).message}</p>
          : !list.length ? <div className="flex flex-col items-center gap-2 py-8 text-sm text-muted-foreground"><Palmtree className="h-6 w-6" />No leave applications here.</div>
            : <ul className="divide-y">{list.map((r) => <RequestItem key={r.id} r={r} canDecide={canDecide} balance={balanceOf(r)} />)}</ul>}
      </CardContent>
    </Card>
  );
};

// ---- Balances ----------------------------------------------------------------------------

type EmployeeBalances = Awaited<ReturnType<typeof fetchAdminBalances>>['employees'][number];

/** One employee's leave: balances and every application, year by year. View only. */
const EmployeeLeave = ({ employee, startYear }: { employee: EmployeeBalances; startYear: number }) => {
  const [year, setYear] = useState(startYear);
  const balances = useQuery({ queryKey: [...KEY, 'balances', year], queryFn: () => fetchAdminBalances(year) });
  const requests = useQuery({ queryKey: [...KEY, 'requests', 'year', year], queryFn: () => fetchAdminLeave('all', year) });
  const mine = (requests.data ?? []).filter((r) => r.employee.id === employee.id);
  const types = balances.data?.employees.find((e) => e.id === employee.id)?.balances.filter((b) => b.active || Number(b.used) || Number(b.pending)) ?? [];
  const total = (status: (r: LeaveRequest) => boolean) => mine.filter(status).reduce((sum, r) => sum + Number(r.days), 0);
  const summary: [string, string, string][] = [
    ['Applications', String(mine.length), 'text-secondary'],
    ['Days approved', fmtDays(total((r) => r.status === 'approved')), 'text-emerald-600'],
    ['Days pending', fmtDays(total((r) => r.status === 'manager_review' || r.status === 'admin_review' || r.status === 'manager_final')), 'text-amber-600'],
    ['Rejected', String(mine.filter((r) => r.status === 'rejected').length), 'text-red-600'],
    ['Cancelled', String(mine.filter((r) => r.status === 'cancelled').length), 'text-muted-foreground'],
  ];
  const error = (balances.error ?? requests.error) as Error | null;
  const initials = employee.full_name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('');
  return (
    <DialogContent className="flex h-[min(85vh,44rem)] w-[95vw] max-w-5xl flex-col gap-0 overflow-hidden rounded-xl p-0">
      <DialogHeader className="flex-row flex-wrap items-center gap-4 space-y-0 bg-gradient-to-r from-secondary to-[hsl(220_65%_46%)] px-6 py-5 pr-14 text-left text-secondary-foreground">
        <span aria-hidden="true" className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-white/15 text-lg font-bold ring-1 ring-white/40">{initials || '?'}</span>
        <div className="min-w-0 flex-1">
          <DialogTitle className="truncate text-xl text-white">{employee.full_name}</DialogTitle>
          <DialogDescription className="text-white/85">{employee.employee_code} · Leave record {year}</DialogDescription>
        </div>
        <div className="rounded-lg bg-white p-1.5 text-foreground"><YearPicker year={year} setYear={setYear} /></div>
      </DialogHeader>
      <dl className="grid grid-cols-2 gap-3 border-b bg-card px-6 py-4 sm:grid-cols-5">
        {summary.map(([name, value, tone]) => (
          <div key={name} className="flex flex-col-reverse rounded-lg border bg-muted/30 px-3 py-2.5">
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{name}</dt>
            <dd className={`text-2xl font-bold tabular-nums ${tone}`}>{requests.data ? value : '—'}</dd>
          </div>
        ))}
      </dl>
      <div className="min-h-0 flex-1 overflow-y-auto bg-muted/20 px-6 py-4">
        {error ? <p role="alert" className="text-sm text-destructive">{error.message}</p> : !balances.data || !requests.data ? <Spinner /> : (
          <Tabs defaultValue="history" className="space-y-4">
            <TabsList><TabsTrigger value="history">Leave history ({mine.length})</TabsTrigger><TabsTrigger value="balances">Balances</TabsTrigger></TabsList>
            <TabsContent value="history">
              {!mine.length ? (
                <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed bg-card py-10 text-sm text-muted-foreground">
                  <Palmtree className="h-6 w-6" />No leave applications in {year}.
                </div>
              ) : (
                <ul className="space-y-3">
                  {mine.map((r) => (
                    <li key={r.id} className="rounded-lg border bg-card p-4 shadow-sm">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
                        <Badge variant="outline" className="border-violet-300 text-violet-700">{r.type.name}</Badge>
                        <span className="font-semibold">{leaveDates(r)}</span>
                        <span className="text-muted-foreground">{fmtDays(r.days)} day{Number(r.days) === 1 ? '' : 's'}</span>
                        <span className="ml-auto"><LeaveStatusBadge status={r.status} /></span>
                      </div>
                      <p className="mt-3 whitespace-pre-wrap break-words rounded-md bg-muted/50 px-3 py-2 text-sm">{r.reason || 'No reason written.'}</p>
                      <div className="mt-2"><LeaveSteps r={r} /></div>
                      <p className="mt-1 text-[11px] text-muted-foreground">Applied {whenText(r.created_at)}{r.manager && ` · Reporting manager: ${r.manager.full_name}`}</p>
                    </li>
                  ))}
                </ul>
              )}
            </TabsContent>
            <TabsContent value="balances">
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {types.map((b) => {
                  const over = b.entitled !== null && Number(b.remaining) < 0;
                  const spent = Number(b.entitled) ? Math.min(100, Math.round((Number(b.used) / Number(b.entitled)) * 100)) : 0;
                  return (
                    <li key={b.id} className="rounded-lg border bg-card p-4 shadow-sm">
                      <p className="flex items-center justify-between gap-2 text-sm font-semibold">{b.name}{b.overridden && <Badge variant="outline" className="border-orange-300 px-1.5 py-0 text-[10px] text-orange-700">custom</Badge>}</p>
                      <p className={`mt-2 text-2xl font-bold tabular-nums ${over ? 'text-red-600' : 'text-secondary'}`}>
                        {fmtDays(b.entitled === null ? b.used : b.remaining)}
                        <span className="ml-1 text-xs font-normal text-muted-foreground">{b.entitled === null ? 'days taken' : `of ${fmtDays(b.entitled)} days left`}</span>
                      </p>
                      {b.entitled !== null && (
                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                          <div className={`h-full rounded-full ${over ? 'bg-red-500' : 'bg-secondary'}`} style={{ width: `${over ? 100 : spent}%` }} />
                        </div>
                      )}
                      <p className="mt-2 text-xs text-muted-foreground">{fmtDays(b.used)} used · {fmtDays(b.pending)} pending</p>
                    </li>
                  );
                })}
              </ul>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </DialogContent>
  );
};

const BalancesTab = ({ year }: { year: number }) => {
  const defaults = useQuery({ queryKey: [...KEY, 'types'], queryFn: fetchLeaveTypes });
  const defaultOf = (id: string) => defaults.data?.find((t) => t.id === id)?.days_per_year;
  const { data, isLoading, error } = useQuery({ queryKey: [...KEY, 'balances', year], queryFn: () => fetchAdminBalances(year) });
  const [viewing, setViewing] = useState<EmployeeBalances | null>(null);
  const types = data?.employees[0]?.balances.filter((b) => b.active) ?? [];
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Leave balances — {year}</CardTitle>
        <CardDescription>Remaining = yearly days − approved − pending. Click an employee to see their leave history.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? <Spinner /> : error ? <p className="text-sm text-destructive">{(error as Error).message}</p>
          : !data?.employees.length ? <p className="py-8 text-center text-sm text-muted-foreground">No active employees.</p> : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    {types.map((t) => (
                      <TableHead key={t.id}>{t.name}
                        {defaultOf(t.id) != null && <span className="block text-[10px] font-medium normal-case tracking-normal">default {fmtDays(defaultOf(t.id)!)} / year</span>}
                      </TableHead>
                    ))}
                    <TableHead><span className="sr-only">Open</span></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.employees.map((e) => (
                    <TableRow key={e.id} className="cursor-pointer" onClick={() => setViewing(e)}>
                      <TableCell>
                        <div className="font-medium">{e.full_name}</div>
                        <div className="text-xs text-muted-foreground">{e.employee_code}</div>
                      </TableCell>
                      {types.map((t) => {
                        const b = e.balances.find((x) => x.id === t.id);
                        if (!b) return <TableCell key={t.id} />;
                        return (
                          <TableCell key={t.id}>
                            {b.entitled === null ? (
                              <span className="text-xs text-muted-foreground"><strong>{fmtDays(b.used)}</strong> taken{Number(b.pending) ? ` · ${fmtDays(b.pending)} pending` : ''}</span>
                            ) : (
                              <>
                                <span className={`block text-sm font-bold tabular-nums ${Number(b.remaining) < 0 ? 'text-red-600' : ''}`}>
                                  {fmtDays(b.remaining)} <span className="text-xs font-normal text-muted-foreground">of {fmtDays(b.entitled)} left</span>
                                </span>
                                <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                                  {fmtDays(b.used)} used{Number(b.pending) ? ` · ${fmtDays(b.pending)} pending` : ''}
                                  {b.overridden && <Badge variant="outline" className="border-orange-300 px-1.5 py-0 text-[10px] text-orange-700">custom</Badge>}
                                </span>
                              </>
                            )}
                          </TableCell>
                        );
                      })}
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" title="Leave history" onClick={(ev) => { ev.stopPropagation(); setViewing(e); }}>
                          <ChevronRight className="h-4 w-4" /><span className="sr-only">Leave history of {e.full_name}</span>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
      </CardContent>
      <Dialog open={!!viewing} onOpenChange={(o) => !o && setViewing(null)}>
        {viewing && <EmployeeLeave key={viewing.id} employee={viewing} startYear={year} />}
      </Dialog>
    </Card>
  );
};

// ---- Leave types -----------------------------------------------------------------------------

const emptyType: Partial<LeaveType> = { code: '', name: '', description: '', days_per_year: null, paid: true, allow_half_day: true, active: true };

const TypesTab = () => {
  const canEdit = useCan()('portal.leave.types');
  const { data = [], isLoading, error } = useQuery({ queryKey: [...KEY, 'types'], queryFn: fetchLeaveTypes });
  const [editing, setEditing] = useState<(Partial<LeaveType> & { daysText: string }) | null>(null);
  const invalidate = useInvalidate();
  const { toast } = useToast();
  const save = useMutation({
    mutationFn: () => saveLeaveType({ ...editing!, days_per_year: editing!.daysText.trim() === '' ? null : Number(editing!.daysText) }),
    onSuccess: () => { toast({ title: 'Leave type saved' }); setEditing(null); void invalidate(); },
    onError: (e: Error) => toast({ title: 'Could not save', description: e.message, variant: 'destructive' }),
  });
  const open = (t: Partial<LeaveType>) => setEditing({ ...t, daysText: t.days_per_year === null || t.days_per_year === undefined ? '' : String(t.days_per_year) });
  const RULES = [
    ['paid', 'Paid leave', 'Salary is paid for these days.'],
    ['allow_half_day', 'Half day allowed', 'Employees can apply for half a day.'],
    ['active', 'Active', 'Untick to hide it from new applications.'],
  ] as const;
  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 space-y-0">
        <div>
          <CardTitle className="text-base">Leave types</CardTitle>
          <CardDescription>Days per year apply to everyone, except employees with a custom allowance.</CardDescription>
        </div>
        {canEdit && <Button onClick={() => open(emptyType)}><Plus className="h-4 w-4 mr-2" />Add leave type</Button>}
      </CardHeader>
      <CardContent>
        {isLoading ? <Spinner /> : error ? <p className="text-sm text-destructive">{(error as Error).message}</p>
          : !data.length ? <p className="py-8 text-center text-sm text-muted-foreground">No leave types yet.</p> : (
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {data.map((t) => (
                <li key={t.id} className={`flex flex-col rounded-lg border p-4 shadow-sm transition-shadow hover:shadow-md ${t.active ? 'bg-card' : 'bg-muted'}`}>
                  <div className="flex items-start gap-3">
                    <span className="flex h-11 min-w-11 shrink-0 items-center justify-center rounded-lg bg-secondary px-2 text-xs font-bold text-secondary-foreground">{t.code}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{t.name}</p>
                      <p className="line-clamp-2 text-xs text-muted-foreground">{t.description || 'No description.'}</p>
                    </div>
                    {t.active ? <Badge className="bg-emerald-600 hover:bg-emerald-600">Active</Badge> : <Badge variant="secondary">Hidden</Badge>}
                  </div>
                  <p className="mt-4 text-3xl font-bold tabular-nums text-secondary">
                    {t.days_per_year === null ? 'No limit' : fmtDays(t.days_per_year)}
                    {t.days_per_year !== null && <span className="ml-1.5 text-xs font-normal text-muted-foreground">days / year</span>}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2 border-t pt-3">
                    <Badge variant="outline" className={t.paid ? 'border-emerald-300 text-emerald-700' : 'border-amber-300 text-amber-700'}>{t.paid ? 'Paid' : 'Unpaid'}</Badge>
                    <Badge variant="outline">{t.allow_half_day ? 'Half day allowed' : 'Full days only'}</Badge>
                    {canEdit && <Button variant="outline" size="sm" className="ml-auto" aria-label={`Edit ${t.name}`} onClick={() => open(t)}><Pencil className="mr-1.5 h-3.5 w-3.5" />Edit</Button>}
                  </div>
                </li>
              ))}
            </ul>
          )}
      </CardContent>
      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <FormDialogContent>
          <form className="flex min-h-0 flex-1 flex-col" onSubmit={(e) => { e.preventDefault(); save.mutate(); }}>
            <FormHeader icon={editing?.id ? Pencil : Plus} title={editing?.id ? 'Edit leave type' : 'Add leave type'}
              description="Leave types can't be deleted (old requests use them); untick Active to hide one." />
            <FormBody>
              {editing && (<>
                <FormSection icon={Palmtree} title="Basic details" hint="What employees see when they apply.">
                  <div className="space-y-2">
                    <Label htmlFor="lt-name">Name<Required /></Label>
                    <Input id="lt-name" required maxLength={60} placeholder="e.g. Annual Leave" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lt-code">Code<Required /></Label>
                    <Input id="lt-code" required maxLength={6} placeholder="e.g. AL" value={editing.code} onChange={(e) => setEditing({ ...editing, code: e.target.value.toUpperCase() })} />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="lt-desc">Description</Label>
                    <Textarea id="lt-desc" rows={2} placeholder="Optional" value={editing.description ?? ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
                  </div>
                </FormSection>
                <FormSection icon={CalendarDays} title="Yearly allowance" hint="Leave the box empty for no limit.">
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="lt-days">Days per year</Label>
                    <Input id="lt-days" type="number" min={0} max={366} step={0.5} placeholder="Empty = no limit" value={editing.daysText}
                      onChange={(e) => setEditing({ ...editing, daysText: e.target.value })} />
                    <div className="flex flex-wrap gap-1.5" role="group" aria-label="Quick choices">
                      {['7', '15', '30', ''].map((d) => (
                        <Button key={d || 'none'} type="button" size="sm" variant={editing.daysText === d ? 'default' : 'outline'} aria-pressed={editing.daysText === d}
                          onClick={() => setEditing({ ...editing, daysText: d })}>{d ? `${d} days` : 'No limit'}</Button>
                      ))}
                    </div>
                  </div>
                </FormSection>
                <FormSection icon={Check} title="Rules" hint="How this leave works.">
                  {RULES.map(([k, label, hint]) => (
                    <Label key={k} htmlFor={`lt-${k}`} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 font-normal leading-normal transition-colors ${editing[k] ? 'border-primary bg-primary/5' : 'hover:border-primary/40'}`}>
                      <Checkbox id={`lt-${k}`} aria-label={label} className="mt-0.5" checked={!!editing[k]} onCheckedChange={(c) => setEditing({ ...editing, [k]: c === true })} />
                      <span><span className="block text-sm font-medium">{label}</span><span className="block text-xs text-muted-foreground">{hint}</span></span>
                    </Label>
                  ))}
                </FormSection>
              </>)}
            </FormBody>
            <FormFooter>
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
              <Button type="submit" disabled={save.isPending}>{save.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}{editing?.id ? 'Save changes' : 'Add leave type'}</Button>
            </FormFooter>
          </form>
        </FormDialogContent>
      </Dialog>
    </Card>
  );
};

// ---- Holidays ---------------------------------------------------------------------------------

const HolidaysTab = ({ year }: { year: number }) => {
  const canEdit = useCan()('portal.leave.holidays');
  const { data = [], isLoading, error } = useQuery({ queryKey: [...KEY, 'holidays', year], queryFn: () => fetchHolidays(year) });
  const [editing, setEditing] = useState<{ date: string; name: string; old: string | null } | null>(null);
  const [deleting, setDeleting] = useState<Holiday | null>(null);
  const invalidate = useInvalidate();
  const { toast } = useToast();
  const changed = (n: number) => (n ? ` ${n} leave request${n === 1 ? ' was' : 's were'} recounted.` : '');
  const save = useMutation({
    mutationFn: () => saveHoliday(editing!.date, editing!.name, editing!.old),
    onSuccess: (n) => { toast({ title: 'Holiday saved', description: `Not counted as a leave day.${changed(n)}` }); setEditing(null); void invalidate(); },
    onError: (e: Error) => toast({ title: 'Could not save', description: e.message, variant: 'destructive' }),
  });
  const remove = useMutation({
    mutationFn: (d: string) => deleteHoliday(d),
    onSuccess: (n) => { toast({ title: 'Holiday removed', description: changed(n).trim() || undefined }); setDeleting(null); void invalidate(); },
    onError: (e: Error) => toast({ title: 'Could not delete', description: e.message, variant: 'destructive' }),
  });
  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 space-y-0">
        <div>
          <CardTitle className="text-base">Company holidays — {year}</CardTitle>
          <CardDescription>Employees see these under Leave and on their attendance calendar. They are not counted as leave or absent days; leave covering one is recounted.</CardDescription>
        </div>
        {canEdit && <Button onClick={() => setEditing({ date: `${year}-01-01`, name: '', old: null })}><Plus className="h-4 w-4 mr-2" />Add holiday</Button>}
      </CardHeader>
      <CardContent>
        {isLoading ? <Spinner /> : error ? <p className="text-sm text-destructive">{(error as Error).message}</p>
          : !data.length ? <p className="py-8 text-center text-sm text-muted-foreground">No holidays for {year} yet.</p> : (
            <div className="overflow-x-auto">
              <Table className="min-w-[520px]">
                <TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Day</TableHead><TableHead>Holiday</TableHead><TableHead><span className="sr-only">Actions</span></TableHead></TableRow></TableHeader>
                <TableBody>
                  {data.map((h) => (
                    <TableRow key={h.date}>
                      <TableCell className="whitespace-nowrap font-semibold">{fmtDate(h.date, { day: '2-digit', month: 'short', year: 'numeric' })}</TableCell>
                      <TableCell>{fmtDate(h.date, { weekday: 'long' })}</TableCell>
                      <TableCell>{h.name}{h.date < today() && <Badge variant="secondary" className="ml-2">Past</Badge>}</TableCell>
                      <TableCell className="whitespace-nowrap text-right">
                        {canEdit && <>
                          <Button variant="ghost" size="sm" onClick={() => setEditing({ date: h.date, name: h.name, old: h.date })}><Pencil className="h-4 w-4" /><span className="sr-only">Edit {h.name}</span></Button>
                          <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => setDeleting(h)}><Trash2 className="h-4 w-4" /><span className="sr-only">Delete {h.name}</span></Button>
                        </>}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
      </CardContent>
      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); save.mutate(); }}>
            <DialogHeader>
              <DialogTitle>{editing?.old ? 'Edit holiday' : 'Add holiday'}</DialogTitle>
              <DialogDescription>For a holiday of several days, add each date.</DialogDescription>
            </DialogHeader>
            {editing && (
              <div className="grid gap-4 sm:grid-cols-[170px_1fr]">
                <div className="space-y-2">
                  <Label htmlFor="hol-date">Date</Label>
                  <Input id="hol-date" type="date" required value={editing.date} onChange={(e) => setEditing({ ...editing, date: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="hol-name">Name</Label>
                  <Input id="hol-name" required maxLength={100} placeholder="e.g. National Day" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
                </div>
              </div>
            )}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
              <Button type="submit" disabled={save.isPending}>{save.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <AlertDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove {deleting?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleting && fmtDate(deleting.date)} becomes a normal working day. Leave covering it will count this day again.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleting && remove.mutate(deleting.date)}>Remove</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
};

// ---- Page --------------------------------------------------------------------------------------

/** Page header in the Lead Management style, with the year selector on the right. */
const Heading = ({ title, text, year, setYear }: { title: string; text: string; year: number; setYear: (y: number) => void }) => (
  <Hero eyebrow="HR Portal" title={title} subtitle={text}>
    <div className="rounded-lg bg-white p-1.5 text-foreground"><YearPicker year={year} setYear={setYear} /></div>
  </Hero>
);

/** Admin → Leave Requests (/admin/leave, where leave notifications link to). */
export const LeaveRequestsAdmin = () => {
  const [year, setYear] = useState(thisYear());
  const { data: pending, list: waiting } = useRequests('action', year);
  const approved = useRequests('approved', year);
  const rejected = useRequests('rejected', year);
  return (
    <div className="space-y-6">
      <Heading title="Leave Requests" text="Approve or reject leave applications." year={year} setYear={setYear} />
      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard icon={Hourglass} accent="orange" label="Waiting for you" value={pending ? waiting.length : '…'} />
        <KpiCard icon={Check} accent="green" label={`Approved in ${year}`} value={approved.data ? approved.list.length : '…'} />
        <KpiCard icon={X} accent="violet" label={`Rejected in ${year}`} value={rejected.data ? rejected.list.length : '…'} />
      </div>
      <RequestsTab year={year} />
    </div>
  );
};

/** Admin → Leave: balances, leave types and holidays. */
const LeaveAdmin = () => {
  const [year, setYear] = useState(thisYear());
  return (
    <div className="space-y-6">
      <Heading title="Leave Management" text="See every employee's leave balance, and manage leave types and company holidays." year={year} setYear={setYear} />
      <Tabs defaultValue="balances" className="space-y-4">
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="balances">Leave balances</TabsTrigger>
          <TabsTrigger value="types">Leave types</TabsTrigger>
          <TabsTrigger value="holidays">Holidays</TabsTrigger>
        </TabsList>
        <TabsContent value="balances"><BalancesTab year={year} /></TabsContent>
        <TabsContent value="types"><TypesTab /></TabsContent>
        <TabsContent value="holidays"><HolidaysTab year={year} /></TabsContent>
      </Tabs>
    </div>
  );
};

export default LeaveAdmin;
