/**
 * Admin → Employee Master → open a person: a dark side card (who they are and
 * actions) and tabs for the overview, personal details, leave and documents.
 */
import { useState, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CalendarDays, ChevronLeft, ChevronRight, FolderOpen, LayoutDashboard, Loader2, Mail, MapPin, Phone, UserRound, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LeaveStatusBadge, leaveDates } from '@/portal/components/Leave';
import { ContactFacts, DocumentsCard, PersonalFacts } from '@/portal/components/ProfileCards';
import { fmtDate } from '@/portal/lib/attendance';
import { EMPLOYMENT_TYPES, type EmployeeRow } from '@/portal/lib/employees';
import { fetchAdminBalances, fetchAdminLeave, fmtDays } from '@/portal/lib/leave';
import { GENDERS, PROFILE_KEY, fetchProfile } from '@/portal/lib/profile';
import { useCan } from '@/portal/lib/useCan';
import { RoleChip } from '@/portal/theme/ui';

const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Muscat' });
const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('') || '?';
const ageOn = (born: string, now: string) => Number(now.slice(0, 4)) - Number(born.slice(0, 4)) - (now.slice(5) < born.slice(5) ? 1 : 0);
const Spinner = () => <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
const Note = ({ children }: { children: ReactNode }) => <p className="rounded-lg border border-dashed py-10 text-center text-sm text-muted-foreground">{children}</p>;

/** One person's balances and applications for a year (same cache as the admin Leave pages). */
const useLeave = (employeeId: string, year: number, enabled: boolean) => {
  const balances = useQuery({ queryKey: ['admin', 'leave', 'balances', year], queryFn: () => fetchAdminBalances(year), enabled });
  const requests = useQuery({ queryKey: ['admin', 'leave', 'requests', 'year', year], queryFn: () => fetchAdminLeave('all', year), enabled });
  const types = balances.data?.employees.find((e) => e.id === employeeId)?.balances.filter((b) => b.active) ?? [];
  const annual = types.find((b) => /annual/i.test(b.name)) ?? types.find((b) => b.entitled !== null);
  return {
    types, annual,
    records: (requests.data ?? []).filter((r) => r.employee.id === employeeId),
    loading: balances.isLoading || requests.isLoading,
    error: (balances.error ?? requests.error) as Error | null,
  };
};

const Tile = ({ label, value, tone }: { label: string; value: string; tone: string }) => (
  <div className={`rounded-xl border p-4 text-center ${tone}`}>
    <p className="text-[11px] font-bold uppercase tracking-wide">{label}</p>
    <p className="mt-1 text-3xl font-bold tabular-nums">{value}</p>
    <p className="text-xs text-muted-foreground">days</p>
  </div>
);

const LeaveTab = ({ employeeId }: { employeeId: string }) => {
  const thisYear = Number(today().slice(0, 4));
  const [year, setYear] = useState(thisYear);
  const { types, annual, records, loading, error } = useLeave(employeeId, year, true);
  const days = (n: number | null | undefined) => (n === null || n === undefined ? '—' : fmtDays(n));
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold">{annual?.name ?? 'Leave'} · {year}</p>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" className="h-8 w-8" aria-label="Previous year" onClick={() => setYear(year - 1)}><ChevronLeft className="h-4 w-4" /></Button>
          <span className="w-12 text-center text-sm font-medium">{year}</span>
          <Button variant="outline" size="icon" className="h-8 w-8" aria-label="Next year" onClick={() => setYear(year + 1)}><ChevronRight className="h-4 w-4" /></Button>
        </div>
      </div>
      {loading ? <Spinner /> : error ? <p role="alert" className="text-sm text-destructive">{error.message}</p> : (<>
        <div className="grid gap-3 sm:grid-cols-3">
          <Tile label="Remaining" value={days(annual?.remaining)} tone="border-emerald-200 bg-emerald-50 text-emerald-700" />
          <Tile label="Taken" value={days(annual?.used)} tone="border-amber-200 bg-amber-50 text-amber-700" />
          <Tile label="Entitled" value={days(annual?.entitled)} tone="border-blue-200 bg-blue-50 text-blue-700" />
        </div>
        {types.length > 1 && (
          <ul className="grid gap-3 sm:grid-cols-3" aria-label="Other leave types">
            {types.filter((b) => b.id !== annual?.id).map((b) => {
              const limited = b.entitled !== null;
              const left = Number(b.entitled) ? Math.max(0, Math.min(100, (Number(b.remaining) / Number(b.entitled)) * 100)) : 0;
              return (
                <li key={b.id} className="rounded-xl border bg-card p-4 shadow-sm">
                  <p className="truncate text-sm font-semibold">{b.name}</p>
                  <p className="mt-2 text-2xl font-bold tabular-nums text-secondary">
                    {fmtDays(limited ? b.remaining! : b.used)}
                    <span className="ml-1 text-xs font-normal text-muted-foreground">{limited ? `of ${fmtDays(b.entitled!)} left` : 'taken'}</span>
                  </p>
                  {limited ? (
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true"><div className="h-full rounded-full bg-secondary" style={{ width: `${left}%` }} /></div>
                  ) : <p className="mt-2 text-xs text-muted-foreground">No yearly limit</p>}
                </li>
              );
            })}
          </ul>
        )}
        {!records.length ? <Note>No leave records found</Note> : (
          <ul className="space-y-2">
            {records.map((r) => (
              <li key={r.id} className="rounded-lg border bg-card p-3">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                  <Badge variant="outline">{r.type.name}</Badge>
                  <span className="font-semibold">{leaveDates(r)}</span>
                  <span className="text-muted-foreground">{fmtDays(r.days)} day{Number(r.days) === 1 ? '' : 's'}</span>
                  <span className="ml-auto"><LeaveStatusBadge status={r.status} /></span>
                </div>
                {r.reason && <p className="mt-2 whitespace-pre-wrap break-words text-sm text-muted-foreground">{r.reason}</p>}
              </li>
            ))}
          </ul>
        )}
      </>)}
    </div>
  );
};

const Fact = ({ name, value }: { name: string; value: string | null | undefined }) => (
  <div className="min-w-0 rounded-lg border bg-card p-3">
    <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{name}</dt>
    <dd className="mt-0.5 break-words text-sm font-medium">{value || '—'}</dd>
  </div>
);

const Line = ({ icon: Icon, children }: { icon: typeof Phone; children: ReactNode }) => (
  <li className="flex items-center gap-3">
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10"><Icon className="h-4 w-4" aria-hidden="true" /></span>
    <span className="min-w-0 break-all">{children}</span>
  </li>
);

export const EmployeeRecordDialog = ({ employee: e, roles, actions, onClose }: {
  employee: EmployeeRow | null; roles: { key: string; name: string }[]; actions?: ReactNode; onClose: () => void;
}) => {
  const canLeave = useCan()('portal.leave.view');
  const { data, error } = useQuery({ queryKey: [...PROFILE_KEY, e?.id ?? 'none'], queryFn: () => fetchProfile(e!.id), enabled: !!e });
  const w = data?.work;
  const p = data?.personal;
  const location = w?.work_location ?? e?.work_location;
  const about = [p?.nationality, GENDERS.find((g) => g[0] === p?.gender)?.[1], p?.date_of_birth ? `${ageOn(p.date_of_birth, today())}y` : null].filter(Boolean).join(' · ');
  const type = w?.employment_type ? EMPLOYMENT_TYPES[w.employment_type] : null;
  const noAccess = <Note>You don't have permission to see this.</Note>;
  return (
    <Dialog open={!!e} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="flex h-[min(88vh,42rem)] w-[95vw] max-w-5xl flex-col gap-0 overflow-y-auto rounded-xl p-0 md:flex-row md:overflow-hidden">
        {e && (<>
          <aside className="flex shrink-0 flex-col bg-gradient-to-b from-secondary to-[hsl(220_65%_18%)] text-secondary-foreground md:w-72">
            <div className="flex-1 space-y-4 p-5 md:overflow-y-auto">
              <div className="flex flex-col items-center gap-2 text-center">
                <span aria-hidden="true" className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary text-2xl font-bold text-primary-foreground shadow-lg">{initials(e.full_name)}</span>
                <DialogTitle className="pt-1 text-lg leading-tight text-white">{e.full_name}</DialogTitle>
                <DialogDescription className="text-white/70">{e.designation || 'Designation not set'}</DialogDescription>
                <div className="flex flex-wrap justify-center gap-1.5">
                  {e.department && <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold">{e.department}</span>}
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${e.active ? 'bg-emerald-500 text-white' : 'bg-white/25'}`}>{e.active ? 'Active' : 'Disabled'}</span>
                </div>
              </div>
              <ul className="space-y-2 border-t border-white/15 pt-4 text-sm">
                <Line icon={Phone}>{p?.phone || e.phone || '—'}</Line>
                <Line icon={Mail}>{e.email}</Line>
                <Line icon={MapPin}>{location || '—'}</Line>
                <Line icon={Users}>{e.manager_name ? `Reports to ${e.manager_name}` : 'No manager'}</Line>
              </ul>
            </div>
            {actions && <div className="grid shrink-0 grid-cols-2 gap-2 border-t border-white/15 p-4 text-foreground [&>button]:min-w-0 [&>button]:px-2">{actions}</div>}
          </aside>
          <div className="min-w-0 flex-1 space-y-4 bg-muted/20 p-5 md:overflow-y-auto">
            <div className="flex flex-wrap items-center gap-3 pr-10">
              <span className="rounded-md border border-secondary/20 bg-secondary/10 px-2.5 py-1 font-mono text-xs font-bold text-secondary">{e.employee_code}</span>
              <span className="text-sm text-muted-foreground">{about}</span>
            </div>
            <Tabs key={e.id} defaultValue="overview" className="space-y-4">
              <TabsList className="h-auto w-full flex-wrap justify-start">
                <TabsTrigger value="overview"><LayoutDashboard className="mr-1.5 h-4 w-4" />Overview</TabsTrigger>
                <TabsTrigger value="personal"><UserRound className="mr-1.5 h-4 w-4" />Personal details</TabsTrigger>
                <TabsTrigger value="leave"><CalendarDays className="mr-1.5 h-4 w-4" />Leave</TabsTrigger>
                <TabsTrigger value="documents"><FolderOpen className="mr-1.5 h-4 w-4" />Documents</TabsTrigger>
              </TabsList>
              <TabsContent value="overview" className="space-y-3">
                <dl className="grid gap-3 sm:grid-cols-2">
                  <Fact name="Employee ID" value={e.employee_code} /><Fact name="Sign-in email" value={e.email} />
                  <Fact name="Department" value={e.department} /><Fact name="Designation" value={e.designation} />
                  <Fact name="Reporting manager" value={e.manager_name} /><Fact name="Date of joining" value={e.joined_on ? fmtDate(e.joined_on) : null} />
                  <Fact name="Employment type" value={type} /><Fact name="Work location" value={location} />
                </dl>
                <div className="flex flex-wrap items-center gap-1.5 rounded-lg border bg-card p-3">
                  <span className="mr-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Role</span>
                  {roles.map((r) => <RoleChip key={r.key} role={r} />)}
                  {e.proposal_code && <Badge variant="outline">Tracker {e.proposal_code}</Badge>}
                </div>
              </TabsContent>
              <TabsContent value="personal" className="space-y-4">
                {error ? <p role="alert" className="text-sm text-destructive">{(error as Error).message}</p> : !data ? <Spinner /> : !data.can_see_personal ? noAccess : (<>
                  <PersonalFacts profile={data} />
                  <div className="space-y-2"><h3 className="text-sm font-semibold">Emergency contacts</h3><ContactFacts contacts={data.contacts} /></div>
                </>)}
              </TabsContent>
              <TabsContent value="leave">{canLeave ? <LeaveTab employeeId={e.id} /> : noAccess}</TabsContent>
              <TabsContent value="documents">
                {error ? <p role="alert" className="text-sm text-destructive">{(error as Error).message}</p> : !data ? <Spinner /> : !data.can_see_documents ? noAccess
                  : <DocumentsCard employeeId={data.employee_id} canAdd={false} viewOnly title="Employee documents" />}
              </TabsContent>
            </Tabs>
          </div>
        </>)}
      </DialogContent>
    </Dialog>
  );
};
