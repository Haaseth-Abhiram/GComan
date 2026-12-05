/**
 * Employee Portal home for people who may see company attendance: who is in
 * today, what is waiting for them and what is coming up in the next 7 days.
 * Each block loads only with its own permission (the database enforces it).
 */
import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Activity, AlarmClock, ArrowRight, BarChart3, Building2, CalendarDays, CheckCircle2, ChevronRight, Hourglass, Loader2, LogOut, Plane, RefreshCw, UserX, Users, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Area, AreaChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Hero } from '@/portal/theme/ui';
import { can, type MyAccess } from '@/portal/lib/access';
import { addDays, fetchAdminAttendance, fmtDate, fmtTime, isoWeekday } from '@/portal/lib/attendance';
import { fetchAdminLeave } from '@/portal/lib/leave';
import { fetchAdminReports } from '@/portal/lib/reports';
import { fetchAdminProjects } from '@/portal/lib/projects';
import { listEmployees } from '@/portal/lib/employees';
import { companyToday, dayOffName, lastWorkingDay, onFullLeave, peopleToday, type PersonToday } from '@/portal/lib/overview';

const OVERVIEW_KEY = ['portal', 'overview'];

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const initials = (name: string) => {
  const w = name.split(/\s+/).filter(Boolean);
  return [w[0], w.length > 1 ? w[w.length - 1] : ''].map((x) => x?.[0]?.toUpperCase() ?? '').join('');
};
const shortDate = (d: string) => fmtDate(d, { day: 'numeric', month: 'short' });

const Chip = ({ tone, children }: { tone: 'green' | 'amber' | 'violet' | 'slate' | 'navy'; children: ReactNode }) => {
  const tones = {
    green: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    amber: 'bg-amber-50 text-amber-700 ring-amber-600/25',
    violet: 'bg-violet-50 text-violet-700 ring-violet-600/20',
    slate: 'bg-slate-100 text-slate-600 ring-slate-500/20',
    navy: 'bg-secondary/10 text-secondary ring-secondary/15',
  };
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ring-inset ${tones[tone]}`}>{children}</span>;
};

/** A card with its own scroll, so the dashboard stays short however long a list gets. */
const Panel = ({ icon: Icon, title, hint, aside, children }: { icon: LucideIcon; title: string; hint?: string; aside?: ReactNode; children: ReactNode }) => (
  <Card className="flex h-[24rem] flex-col overflow-hidden">
    <div className="flex items-center gap-3 border-b px-4 py-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary/10 text-secondary"><Icon className="h-4 w-4" aria-hidden="true" /></span>
      <div className="min-w-0 flex-1">
        <h2 className="text-sm font-bold text-foreground">{title}</h2>
        {hint && <p className="truncate text-xs text-muted-foreground">{hint}</p>}
      </div>
      {aside}
    </div>
    <CardContent className="min-h-0 flex-1 overflow-y-auto p-3">{children}</CardContent>
  </Card>
);

const Empty = ({ children }: { children: ReactNode }) => <p className="rounded-lg border border-dashed py-4 text-center text-sm text-muted-foreground">{children}</p>;
const Spinner = () => <div className="flex justify-center py-6"><Loader2 className="h-5 w-5 animate-spin text-primary" aria-label="Loading" /></div>;
const Failed = ({ what }: { what: string }) => <p className="py-3 text-sm text-destructive">Could not load {what}. Use Refresh to try again.</p>;

// The same card styles as the Lead Management dashboard (src/pages/Admin.tsx).
const TONES = {
  blue: { wash: 'from-blue-500/10', soft: 'bg-blue-500/10 text-blue-600', badge: 'bg-blue-100 text-blue-700', solid: 'bg-blue-500', chip: 'bg-blue-50 text-blue-700 border-blue-200' },
  green: { wash: 'from-green-500/10', soft: 'bg-green-500/10 text-green-600', badge: 'bg-green-100 text-green-700', solid: 'bg-green-500', chip: 'bg-green-50 text-green-700 border-green-200' },
  purple: { wash: 'from-purple-500/10', soft: 'bg-purple-500/10 text-purple-600', badge: 'bg-purple-100 text-purple-700', solid: 'bg-purple-500', chip: 'bg-purple-50 text-purple-700 border-purple-200' },
  amber: { wash: 'from-amber-500/10', soft: 'bg-amber-500/10 text-amber-600', badge: 'bg-amber-100 text-amber-700', solid: 'bg-amber-500', chip: 'bg-amber-50 text-amber-700 border-amber-200' },
  rose: { wash: 'from-rose-500/10', soft: 'bg-rose-500/10 text-rose-600', badge: 'bg-rose-100 text-rose-700', solid: 'bg-rose-500', chip: 'bg-rose-50 text-rose-700 border-rose-200' },
} as const;
type Tone = keyof typeof TONES;

const Headline = ({ icon: Icon, tone, tag, label, value, hint }: { icon: LucideIcon; tone: Tone; tag: string; label: string; value: ReactNode; hint: ReactNode }) => (
  <Card className="relative overflow-hidden">
    <div className={`absolute inset-0 bg-gradient-to-br to-transparent ${TONES[tone].wash}`} />
    <CardContent className="relative p-6">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className={`rounded-lg p-2.5 ${TONES[tone].soft}`}><Icon className="h-5 w-5" aria-hidden="true" /></span>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${TONES[tone].badge}`}>{tag}</span>
      </div>
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <p className="mt-1 text-3xl font-bold tabular-nums">{value}</p>
      <p className="mt-2 text-xs text-muted-foreground">{hint}</p>
    </CardContent>
  </Card>
);

const Share = ({ icon: Icon, tone, label, value, chip, part, whole, to }: { icon: LucideIcon; tone: Tone; label: string; value: ReactNode; chip: string; part: number; whole: number; to?: string }) => {
  const body = (
    <Card className="h-full transition-shadow hover:shadow-md">
      <CardContent className="p-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <span className={`rounded-xl p-3 ${TONES[tone].solid}`}><Icon className="h-6 w-6 text-white" aria-hidden="true" /></span>
            <div>
              <p className="text-sm text-muted-foreground">{label}</p>
              <p className="text-2xl font-bold tabular-nums">{value}</p>
            </div>
          </div>
          <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${TONES[tone].chip}`}>{chip}</span>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted" aria-hidden="true">
          <div className={`h-full rounded-full transition-all duration-500 ${TONES[tone].solid}`} style={{ width: `${whole ? Math.round((part / whole) * 100) : 0}%` }} />
        </div>
      </CardContent>
    </Card>
  );
  return to ? <Link to={to} className="block rounded-lg">{body}</Link> : body;
};

const ChartCard = ({ icon: Icon, title, hint, children }: { icon: LucideIcon; title: string; hint: string; children: ReactNode }) => (
  <Card>
    <CardHeader className="pb-2">
      <CardTitle className="flex items-center gap-2"><Icon className="h-5 w-5 text-primary" aria-hidden="true" />{title}</CardTitle>
      <CardDescription>{hint}</CardDescription>
    </CardHeader>
    <CardContent>{children}</CardContent>
  </Card>
);

const TIP = { backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: '8px' };

const STATE_CHIP = {
  in: <Chip tone="green">In office</Chip>,
  out: <Chip tone="navy">Checked out</Chip>,
  leave: <Chip tone="violet">On leave</Chip>,
  'not-in': <Chip tone="slate">Not in yet</Chip>,
  'day-off': <Chip tone="slate">Day off</Chip>,
};

const personLine = (p: PersonToday) =>
  p.day ? (p.day.is_open ? `In at ${fmtTime(p.day.first_in)}` : `In at ${fmtTime(p.day.first_in)} · Out at ${fmtTime(p.day.last_out)}`)
    : p.state === 'leave' ? p.leaveType : p.designation;

export const TeamOverview = ({ access }: { access: MyAccess }) => {
  const qc = useQueryClient();
  const today = companyToday();
  const adminPages = !!access.admin_pages;
  // The same screen is the admin panel's HR dashboard and the Employee Portal home.
  const inAdmin = useLocation().pathname.startsWith('/admin');
  const may = {
    leave: can(access, 'portal.leave.view'),
    reports: can(access, 'portal.reports.view'),
    projects: can(access, 'portal.projects.view'),
    employees: can(access, 'portal.employees.view'),
  };
  const live = { refetchInterval: 60_000 };

  // Two weeks back (to find the last working day) to a week ahead (coming up).
  const attendance = useQuery({ queryKey: [...OVERVIEW_KEY, 'attendance', today], queryFn: () => fetchAdminAttendance(addDays(today, -14), addDays(today, 7)), ...live });
  const att = attendance.data;
  const previous = att ? lastWorkingDay(att, today) : null;
  const reports = useQuery({ queryKey: [...OVERVIEW_KEY, 'reports', previous], queryFn: () => fetchAdminReports(previous), enabled: may.reports && !!previous, ...live });
  const leave = useQuery({ queryKey: [...OVERVIEW_KEY, 'leave'], queryFn: () => fetchAdminLeave('action'), enabled: may.leave, ...live });
  const projects = useQuery({ queryKey: [...OVERVIEW_KEY, 'projects'], queryFn: fetchAdminProjects, enabled: may.projects });
  const employees = useQuery({ queryKey: [...OVERVIEW_KEY, 'employees'], queryFn: listEmployees, enabled: may.employees });

  const queries = [attendance, reports, leave, projects, employees];
  const refreshing = queries.some((q) => q.isFetching);

  const people = att ? peopleToday(att, today) : [];
  const count = (s: PersonToday['state']) => people.filter((p) => p.state === s).length;
  const inOffice = count('in');
  const onLeave = count('leave');
  const notIn = count('not-in');
  const late = people.filter((p) => p.late).length;
  const checkedIn = people.filter((p) => p.day).length;
  const interns = (employees.data ?? []).filter((e) => e.active && e.employment_type === 'intern').length;
  const dayOff = att ? dayOffName(att, today) : null;
  const show = (n: number) => (att ? n : '…');

  // ---- Charts --------------------------------------------------------------------
  const trend = att ? Array.from({ length: 14 }, (_, i) => addDays(today, i - 13)).map((date) => {
    const days = att.days.filter((d) => d.work_date === date);
    return { date, 'Checked in': days.length, Late: days.filter((d) => d.is_late).length };
  }).filter((x) => x['Checked in'] || !att.rules.weekly_off.includes(isoWeekday(x.date))) : [];
  const split = [
    { name: 'In office', value: inOffice, color: 'hsl(142, 71%, 45%)' },
    { name: 'Checked out', value: count('out'), color: 'hsl(221, 83%, 53%)' },
    { name: 'On leave', value: onLeave, color: 'hsl(262, 83%, 58%)' },
    { name: 'Not in yet', value: notIn, color: 'hsl(350, 80%, 60%)' },
    { name: 'Day off', value: count('day-off'), color: 'hsl(215, 16%, 65%)' },
  ].filter((x) => x.value > 0);
  const quick = adminPages ? ([
    ['portal.employees.view', '/admin/employees', 'Employee Master', 'People and profiles', Users, 'blue'],
    ['portal.leave.view', '/admin/leave', 'Leave Requests', 'Approve or reject', Plane, 'purple'],
    ['portal.attendance.view', '/admin/attendance', 'Attendance', 'Punches and corrections', AlarmClock, 'green'],
    ['portal.reports.view', '/admin/reports', 'Daily Reports', 'Review submitted work', CheckCircle2, 'amber'],
  ] as const).filter(([perm]) => can(access, perm)) : [];

  // ---- What is waiting for this person -------------------------------------------
  const missing = att && previous && reports.data
    ? reports.data.rows.filter((r) => !r.report && !onFullLeave(att, r.employee.id, previous)).length : 0;
  const toReview = can(access, 'portal.reports.approve') ? (reports.data?.waiting ?? []).filter((r) => r.can_review).length : 0;
  const leaveToApprove = can(access, 'portal.leave.approve') ? (leave.data?.length ?? 0) : 0;
  const corrections = can(access, 'portal.attendance.approve') ? (att?.pending_corrections ?? 0) : 0;
  const todo = [
    { n: leaveToApprove, to: '/admin/leave', text: `${plural(leaveToApprove, 'leave request')} waiting for your approval` },
    { n: corrections, to: '/admin/attendance', text: `${plural(corrections, 'attendance correction')} to decide` },
    { n: toReview, to: '/admin/reports', text: `${plural(toReview, 'daily report')} waiting for review` },
    { n: missing, to: '/admin/reports', text: `${plural(missing, 'daily report')} not submitted for the last working day` },
  ].filter((i) => i.n > 0);
  const todoLoading = attendance.isLoading || reports.isLoading || leave.isLoading;
  const todoFailed = attendance.isError || reports.isError || leave.isError;

  // ---- Next 7 days ---------------------------------------------------------------
  const from = addDays(today, 1);
  const to = addDays(today, 7);
  const deadlines = (projects.data?.projects ?? [])
    .filter((p) => p.end_date && p.end_date >= today && p.end_date <= to && p.status !== 'completed' && p.status !== 'cancelled')
    .sort((a, b) => a.end_date!.localeCompare(b.end_date!));
  const names = new Map((att?.employees ?? []).filter((e) => e.active).map((e) => [e.id, e.full_name]));
  const upcomingLeave = (att?.leave ?? [])
    .filter((l) => names.has(l.employee_id) && l.start_date <= to && l.end_date >= from)
    .sort((a, b) => a.start_date.localeCompare(b.start_date));

  const longDate = fmtDate(today, { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' });

  const status = todoLoading ? 'Checking what is waiting for you…' : todo.length ? `${plural(todo.length, 'item')} waiting for you` : todoFailed ? 'Some information could not be loaded' : 'You are all caught up';

  return (
    <div className="space-y-6">
      <Hero eyebrow={dayOff ? `${longDate} · ${dayOff}` : longDate} title={inAdmin ? 'HR Dashboard' : 'Employee Portal'} subtitle={`${status}.`}>
        <Button size="sm" variant={inAdmin ? 'outline' : 'default'} className={inAdmin ? 'gap-2' : 'gap-2 bg-white text-secondary hover:bg-white/90'} onClick={() => void qc.invalidateQueries({ queryKey: OVERVIEW_KEY })} disabled={refreshing}>
          <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />Refresh
        </Button>
      </Hero>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Headline icon={Building2} tone="blue" tag="Live" label="In office now" value={show(inOffice)} hint="Punched in and not yet out" />
        <Headline icon={CheckCircle2} tone="green" tag="Today" label="Checked in" value={show(checkedIn)}
          hint="Punched in today" />
        <Headline icon={Plane} tone="purple" tag="Today" label="On leave" value={show(onLeave)} hint={dayOff ? `Day off: ${dayOff}` : 'Approved leave'} />
        <Headline icon={Users} tone="amber" tag="Total" label="No. of employees" value={show(people.length)} hint={interns ? `Active, including ${plural(interns, 'intern')}` : 'Active employees'} />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Share icon={LogOut} tone="blue" label="Checked out" value={show(count('out'))} chip="today" part={count('out')} whole={people.length} to={adminPages ? '/admin/attendance' : undefined} />
        <Share icon={AlarmClock} tone="amber" label="Late" value={show(late)} chip={`of ${checkedIn} in`} part={late} whole={checkedIn} to={adminPages ? '/admin/attendance' : undefined} />
        <Share icon={UserX} tone="rose" label="Not in yet" value={show(notIn)} chip={`of ${people.length}`} part={notIn} whole={people.length} to={adminPages ? '/admin/attendance' : undefined} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard icon={Activity} title="Attendance Trend" hint="Employees checked in and late, last 14 days">
          {attendance.isLoading ? <Spinner /> : attendance.isError ? <Failed what="attendance" /> : (
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" tick={{ fontSize: 11 }} tickFormatter={shortDate} />
                <YAxis allowDecimals={false} stroke="hsl(var(--muted-foreground))" tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={TIP} labelFormatter={(d) => fmtDate(d as string)} />
                <Legend />
                <Area type="monotone" dataKey="Checked in" stroke="hsl(221, 83%, 53%)" fill="hsl(221, 83%, 53%)" fillOpacity={0.15} strokeWidth={2} />
                <Area type="monotone" dataKey="Late" stroke="hsl(38, 92%, 50%)" fill="hsl(38, 92%, 50%)" fillOpacity={0.15} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
        <ChartCard icon={BarChart3} title="Today’s Distribution" hint="Where active employees are today">
          {attendance.isLoading ? <Spinner /> : attendance.isError ? <Failed what="attendance" /> : !split.length ? <Empty>No active employees yet.</Empty> : (<>
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={split} cx="50%" cy="50%" innerRadius={65} outerRadius={95} paddingAngle={4} dataKey="value">
                  {split.map((x) => <Cell key={x.name} fill={x.color} />)}
                </Pie>
                <Tooltip contentStyle={TIP} />
              </PieChart>
            </ResponsiveContainer>
            <ul className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-2">
              {split.map((x) => (
                <li key={x.name} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: x.color }} aria-hidden="true" />{x.name} <strong className="text-foreground">{x.value}</strong>
                </li>
              ))}
            </ul>
          </>)}
        </ChartCard>
      </div>

      <div className={`grid gap-4 ${inAdmin ? 'lg:grid-cols-2' : 'lg:grid-cols-3'}`}>
        <Panel icon={Hourglass} title="Needs your attention" hint="Open an item to deal with it" aside={todo.length ? <Chip tone="amber">{todo.length} to do</Chip> : undefined}>
          {todoLoading ? <Spinner /> : (
            <>
              {todoFailed && <Failed what="some of your to-do items" />}
              {todo.length ? (
                <ul className="space-y-2">
                  {todo.map((i) => {
                    const row = (
                      <>
                        <span className="flex h-9 min-w-9 items-center justify-center rounded-lg bg-secondary px-2 text-sm font-bold text-white">{i.n}</span>
                        <span className="min-w-0 flex-1 text-sm font-medium">{i.text}</span>
                      </>
                    );
                    const box = 'flex items-center gap-3 rounded-lg border p-2.5';
                    return (
                      <li key={i.text}>
                        {adminPages
                          ? <Link to={i.to} className={`${box} transition-colors hover:border-primary hover:bg-primary/5`}>{row}<ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" /></Link>
                          : <div className={box}>{row}</div>}
                      </li>
                    );
                  })}
                </ul>
              ) : !todoFailed && (
                <div className="flex h-full flex-col items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
                  <CheckCircle2 className="h-10 w-10 text-emerald-500" aria-hidden="true" />Nothing needs your attention.
                </div>
              )}
            </>
          )}
        </Panel>

        {/* Left out of the admin panel's HR dashboard; the Employee Portal home keeps it. */}
        {!inAdmin && (
          <Panel icon={Users} title="Today’s attendance" hint={att ? plural(people.length, 'active employee') : undefined}
            aside={adminPages ? <Button asChild variant="link" className="h-auto px-0 text-xs"><Link to="/admin/attendance">View all<ArrowRight className="ml-1 h-3.5 w-3.5" /></Link></Button> : undefined}>
            {attendance.isLoading ? <Spinner /> : attendance.isError ? <Failed what="attendance" /> : !people.length ? <Empty>No active employees yet.</Empty> : (
              <ul className="divide-y">
                {people.map((p) => (
                  <li key={p.id} className="flex items-center gap-3 py-2">
                    <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary/10 text-xs font-bold text-secondary">{initials(p.name)}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{p.name}</span>
                      <span className="block truncate text-xs text-muted-foreground">{personLine(p) || '—'}</span>
                    </span>
                    <span className="flex shrink-0 gap-1">{p.late && <Chip tone="amber">Late</Chip>}{STATE_CHIP[p.state]}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        )}

        <Panel icon={CalendarDays} title="Coming up" hint="Next 7 days">
          <div className="space-y-4">
            {may.projects && (
              <div>
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">Deadlines</h3>
                {projects.isLoading ? <Spinner /> : projects.isError ? <Failed what="deadlines" /> : !deadlines.length ? <Empty>No deadlines this week.</Empty> : (
                  <ul className="space-y-2">
                    {deadlines.map((p) => (
                      <li key={p.id} className="flex items-center justify-between gap-3 rounded-lg border p-2.5 text-sm">
                        <span className="min-w-0 truncate font-medium">{p.name}</span>
                        <Chip tone="amber">{p.end_date === today ? 'Today' : shortDate(p.end_date!)}</Chip>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
            <div>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">Leave</h3>
              {attendance.isLoading ? <Spinner /> : attendance.isError ? <Failed what="leave" /> : !upcomingLeave.length ? <Empty>Nobody is on leave this week.</Empty> : (
                <ul className="space-y-2">
                  {upcomingLeave.map((l) => (
                    <li key={`${l.employee_id}-${l.start_date}`} className="rounded-lg border border-l-4 border-l-violet-400 p-2.5 text-sm">
                      <span className="block font-medium">{names.get(l.employee_id)}</span>
                      <span className="block text-xs text-muted-foreground">
                        {l.type} · {l.start_date === l.end_date ? shortDate(l.start_date) : `${shortDate(l.start_date)} – ${shortDate(l.end_date)}`}{l.half_day && ' · Half day'}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </Panel>
      </div>

      {quick.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Quick Actions</CardTitle><CardDescription>Navigate to HR sections</CardDescription></CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {quick.map(([, to, name, hint, Icon, tone]) => (
                <Button key={to} variant="outline" className="h-auto justify-start py-4" asChild>
                  <Link to={to}>
                    <span className={`mr-3 rounded-lg p-2 ${TONES[tone].soft}`}><Icon className="h-4 w-4" aria-hidden="true" /></span>
                    <span className="text-left"><span className="block font-medium">{name}</span><span className="block text-xs text-muted-foreground">{hint}</span></span>
                  </Link>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
