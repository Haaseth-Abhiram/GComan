import { useMemo, useState, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AlarmClock, ChevronLeft, ChevronRight, FileSpreadsheet, FileText, Hourglass, Loader2, LogIn, LogOut } from 'lucide-react';
import { Hero, KpiCard } from '@/portal/theme/ui';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { PERIODS, downloadReport, periodRange, shiftPeriod, summarise, type Period } from '@/components/admin/attendanceReport';
import { DayFlags, StatusBadge } from '@/portal/components/Attendance';
import { fetchAdminAttendance, fmtClock, fmtDate, fmtMinutes, fmtTime, isoWeekday, monthRange, type AdminAttendance, type AttendanceDay } from '@/portal/lib/attendance';

const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const todayInOman = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Muscat' }); // YYYY-MM-DD

const Spinner = () => <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
const Empty = ({ text }: { text: string }) => <p className="py-8 text-center text-sm text-muted-foreground">{text}</p>;

const MonthPicker = ({ month, setMonth, max }: { month: string; setMonth: (m: string) => void; max: string }) => {
  const shift = (n: number) => {
    const [y, m] = month.split('-').map(Number);
    setMonth(new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7));
  };
  return (
    <div className="flex items-center gap-2">
      <Button variant="outline" size="icon" aria-label="Previous month" onClick={() => shift(-1)}><ChevronLeft className="h-4 w-4" /></Button>
      <span className="min-w-[140px] text-center font-medium">{fmtDate(`${month}-01`, { month: 'long', year: 'numeric' })}</span>
      <Button variant="outline" size="icon" aria-label="Next month" disabled={month >= max} onClick={() => shift(1)}><ChevronRight className="h-4 w-4" /></Button>
    </div>
  );
};

const useMonthData = (month: string, employeeId?: string | null) => {
  const { from, to } = monthRange(`${month}-01`);
  return useQuery({
    queryKey: ['admin', 'attendance', from, to, employeeId ?? 'all'],
    queryFn: () => fetchAdminAttendance(from, to, employeeId),
    enabled: employeeId !== '',
  });
};

const nameOf = (data: AdminAttendance | undefined, id: string) => data?.employees.find((e) => e.id === id)?.full_name ?? '—';

/** Rows of (employee, day): date, name, in, out, worked, status. */
const DaysTable = ({ rows, data, showName = true, showDate = true }: {
  rows: AttendanceDay[]; data?: AdminAttendance; showName?: boolean; showDate?: boolean;
}) => (
  <div className="overflow-x-auto">
    <Table>
      <TableHeader>
        <TableRow>
          {showDate && <TableHead>Date</TableHead>}
          {showName && <TableHead>Employee</TableHead>}
          <TableHead>First in</TableHead><TableHead>Last out</TableHead><TableHead>Worked</TableHead><TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((d) => (
          <TableRow key={`${d.employee_id}-${d.work_date}`}>
            {showDate && <TableCell className="whitespace-nowrap">{fmtDate(d.work_date)}</TableCell>}
            {showName && <TableCell className="font-medium">{nameOf(data, d.employee_id)}</TableCell>}
            <TableCell>{fmtTime(d.first_in)}</TableCell>
            <TableCell>{d.is_open ? '—' : fmtTime(d.last_out)}</TableCell>
            <TableCell>{fmtMinutes(d.worked_minutes)}{d.sessions > 1 && <span className="text-xs text-muted-foreground"> · {d.sessions} sessions</span>}</TableCell>
            <TableCell><span className="inline-flex flex-wrap gap-1"><StatusBadge status={d.status} /><DayFlags day={d} /></span></TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </div>
);

/** The pop-up opened from the Daily list: who on the left (as in Employee Master), their month on the right. */
const HistoryDialog = ({ person, startMonth, today, onClose }: { person: Person; startMonth: string; today: string; onClose: () => void }) => {
  const [month, setMonth] = useState(startMonth);
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="flex h-[min(88vh,42rem)] w-[95vw] max-w-5xl flex-col gap-0 overflow-y-auto rounded-xl p-0 md:flex-row md:overflow-hidden">
        <aside className="flex shrink-0 flex-col items-center gap-2 border-r bg-card p-6 text-center text-card-foreground md:w-72 md:overflow-y-auto">
          <DialogHeader className="space-y-1 text-center sm:text-center">
            <DialogTitle className="text-foreground">Attendance history</DialogTitle>
            <DialogDescription className="text-muted-foreground">Present, absent, late and total hours, month by month.</DialogDescription>
          </DialogHeader>
          <div className="mt-3 flex w-full flex-col items-center gap-2 border-t border-border pt-5">
            <span aria-hidden="true" className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary text-2xl font-bold text-primary-foreground shadow-lg">{initialsOf(person.full_name)}</span>
            <p className="pt-1 text-lg font-semibold leading-tight">{person.full_name}</p>
            <p className="text-sm text-muted-foreground">{person.employee_code}</p>
            {(person.designation || person.department) && <p className="text-xs text-muted-foreground">{[person.designation, person.department].filter(Boolean).join(' · ')}</p>}
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${person.active ? 'bg-emerald-600 text-white' : 'bg-muted text-muted-foreground'}`}>{person.active ? 'Active' : 'Disabled'}</span>
            <p className="text-xs text-muted-foreground">Since {fmtDate(person.since)}</p>
          </div>
        </aside>
        <div className="min-w-0 flex-1 bg-muted/20 p-5 pt-12 md:overflow-y-auto">
          <PersonMonth person={person} month={month} setMonth={setMonth} today={today} header={false} />
        </div>
      </DialogContent>
    </Dialog>
  );
};

/** Weekly and monthly view: one line per employee; clicking opens their history. */
const SummaryTable = ({ rows, onOpen }: { rows: ReturnType<typeof summarise>; onOpen: (p: Person) => void }) => (
  !rows.length ? <Empty text="No active employees in this period." /> : (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Employee</TableHead><TableHead>Present</TableHead><TableHead>Half day</TableHead><TableHead>Absent</TableHead>
            <TableHead>Late</TableHead><TableHead>Leave days</TableHead><TableHead>Total worked</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((r) => (
            <TableRow key={r.person.id} className="cursor-pointer" onClick={() => onOpen(r.person)}>
              <TableCell>
                <button type="button" className="text-left font-medium hover:underline">{r.person.full_name}</button>
                <div className="text-xs text-muted-foreground">{r.person.employee_code}</div>
              </TableCell>
              <TableCell>{r.present}</TableCell><TableCell>{r.halfDay}</TableCell><TableCell>{r.absent}</TableCell>
              <TableCell>{r.late}</TableCell><TableCell>{r.leave}</TableCell><TableCell>{fmtMinutes(r.minutes)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
);

// ---- Daily -----------------------------------------------------------------------------

/** `top` draws what sits above the list; it receives the download buttons and the attendance of the chosen period. */
const DailyTab = ({ today, top }: { today: string; top: (downloads: ReactNode, shown: AdminAttendance | undefined) => ReactNode }) => {
  const [date, setDate] = useState(today);
  const [viewing, setViewing] = useState<Person | null>(null);
  const [period, setPeriod] = useState<Period>('daily');
  const { from, to } = periodRange(period, date);
  const daily = period === 'daily';
  const { data, isLoading, error } = useQuery({
    queryKey: ['admin', 'attendance', from, to, 'all'],
    queryFn: () => fetchAdminAttendance(from, to),
  });
  const { toast } = useToast();
  const download = (kind: 'pdf' | 'excel') => void downloadReport(kind, data!, period, from, to)
    .catch((e: Error) => toast({ title: 'Download failed', description: e.message, variant: 'destructive' }));
  const byEmp = useMemo(() => new Map((data?.days ?? []).map((d) => [d.employee_id, d])), [data]);
  const off = data ? data.rules.weekly_off.includes(isoWeekday(date)) : false;
  const holiday = data?.holidays.find((h) => h.date === date);
  const leaveOf = (id: string) => data?.leave.find((l) => l.employee_id === id && l.start_date <= date && l.end_date >= date);
  const people = (data?.employees ?? []).filter((e) => e.active && e.since <= date);
  const buttons = (
    <div className="flex gap-2">
      <Button size="sm" variant="outline" className="bg-white text-foreground" disabled={!data} onClick={() => download('pdf')}><FileText className="mr-1.5 h-4 w-4 text-rose-600" />PDF</Button>
      <Button size="sm" variant="outline" className="bg-white text-foreground" disabled={!data} onClick={() => download('excel')}><FileSpreadsheet className="mr-1.5 h-4 w-4 text-emerald-600" />Excel</Button>
    </div>
  );
  return (
    <>
    {top(buttons, data)}
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 space-y-0">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" aria-label={daily ? 'Previous day' : 'Previous period'} onClick={() => setDate(shiftPeriod(period, date, -1))}><ChevronLeft className="h-4 w-4" /></Button>
          <Input type="date" value={date} max={today} onChange={(e) => e.target.value && setDate(e.target.value)} className="w-[160px]" />
          <Button variant="outline" size="icon" aria-label={daily ? 'Next day' : 'Next period'} disabled={to >= today}
            onClick={() => { const next = shiftPeriod(period, date, 1); setDate(next > today ? today : next); }}><ChevronRight className="h-4 w-4" /></Button>
          {!daily && <span className="text-sm font-medium">{period === 'monthly' ? fmtDate(from, { month: 'long', year: 'numeric' }) : `${fmtDate(from)} – ${fmtDate(to)}`}</span>}
          {daily && off && <Badge variant="secondary">Weekly off</Badge>}
          {daily && holiday && <Badge variant="secondary">Holiday: {holiday.name}</Badge>}
        </div>
        <div className="flex w-full flex-wrap items-center justify-between gap-3 border-t pt-3">
          <div className="flex gap-1 rounded-lg bg-muted p-1" role="group" aria-label="Report period">
            {PERIODS.map(([k, label]) => <Button key={k} size="sm" variant={period === k ? 'default' : 'ghost'} aria-pressed={period === k} onClick={() => setPeriod(k)}>{label}</Button>)}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? <Spinner /> : error ? <p className="text-sm text-destructive">{(error as Error).message}</p>
          : !daily ? (data ? <SummaryTable rows={summarise(data, from, to)} onOpen={setViewing} /> : null)
          : !people.length ? <Empty text="No active employees on this date." /> : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead><TableHead>First in</TableHead><TableHead>Last out</TableHead>
                    <TableHead>Worked</TableHead><TableHead>Status</TableHead><TableHead><span className="sr-only">History</span></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {people.map((e) => {
                    const d = byEmp.get(e.id);
                    const lv = leaveOf(e.id);
                    return (
                      <TableRow key={e.id} className="cursor-pointer" onClick={() => setViewing(e)}>
                        <TableCell>
                          <div className="font-medium">{e.full_name}</div>
                          <div className="text-xs text-muted-foreground">{e.employee_code}{e.designation ? ` · ${e.designation}` : ''}</div>
                        </TableCell>
                        <TableCell>{d ? fmtTime(d.first_in) : '—'}</TableCell>
                        <TableCell>{d && !d.is_open ? fmtTime(d.last_out) : '—'}</TableCell>
                        <TableCell>{d ? fmtMinutes(d.worked_minutes) : '—'}</TableCell>
                        <TableCell>
                          <span className="inline-flex flex-wrap gap-1">
                            {d && <><StatusBadge status={d.status} /><DayFlags day={d} /></>}
                            {lv && <Badge variant="outline" className="border-violet-300 text-violet-700">{lv.type}{lv.half_day ? ' (half day)' : ''}</Badge>}
                            {!d && !lv && <Badge variant="outline" className="text-muted-foreground">{holiday ? 'Holiday' : off ? 'Weekly off' : date === today ? 'Not in yet' : 'No punches'}</Badge>}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm" title="Attendance history" onClick={(ev) => { ev.stopPropagation(); setViewing(e); }}>
                            <ChevronRight className="h-4 w-4" /><span className="sr-only">Attendance history of {e.full_name}</span>
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
      </CardContent>
      {viewing && <HistoryDialog person={viewing} startMonth={from.slice(0, 7) > today.slice(0, 7) ? today.slice(0, 7) : date.slice(0, 7)} today={today} onClose={() => setViewing(null)} />}
    </Card>
    </>
  );
};

// ---- One person's month ----------------------------------------------------------------

const initialsOf = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('') || '?';

type Person = AdminAttendance['employees'][number];

/** One person's month: totals and every day, shown in the Daily pop-up. */
const PersonMonth = ({ person, month, setMonth, today, header = true }: { person: Person; month: string; setMonth: (m: string) => void; today: string; header?: boolean }) => {
  const { data, isLoading, error } = useMonthData(month, person.id);
  const rows = (data?.days ?? []).filter((d) => d.employee_id === person.id).sort((a, b) => b.work_date.localeCompare(a.work_date));
  const t = { present: 0, half_day: 0, absent: 0, late: 0, minutes: 0 };
  for (const d of rows) {
    if (d.status === 'present' || d.status === 'half_day' || d.status === 'absent') t[d.status] += 1;
    if (d.is_late) t.late += 1;
    t.minutes += d.worked_minutes;
  }
  const leave = (data?.leave ?? []).filter((l) => l.employee_id === person.id);
  const stats: [string, string, string][] = [
    ['Present', String(t.present), 'text-emerald-600'], ['Half day', String(t.half_day), 'text-amber-600'],
    ['Absent', String(t.absent), 'text-rose-600'], ['Late', String(t.late), 'text-orange-600'],
    ['Total worked', fmtMinutes(t.minutes), 'text-secondary'],
  ];
  return (
    <div className="space-y-4">
      <div className={`flex flex-wrap items-center gap-3 ${header ? 'justify-between' : 'justify-center'}`}>
        {header && <div className="min-w-0">
          <h2 className="truncate text-lg font-bold">{person.full_name}</h2>
          <p className="text-sm text-muted-foreground">{[person.employee_code, person.designation, person.department].filter(Boolean).join(' · ')}</p>
          <p className="text-xs text-muted-foreground">Since {fmtDate(person.since)} · {person.active ? 'Active' : 'Disabled'}</p>
        </div>}
        <MonthPicker month={month} setMonth={setMonth} max={today.slice(0, 7)} />
      </div>
      {isLoading ? <Spinner /> : error ? <p className="text-sm text-destructive">{(error as Error).message}</p> : (
        <>
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {stats.map(([name, value, tone]) => (
              <div key={name} className="flex flex-col-reverse rounded-lg border bg-muted/30 px-3 py-2.5">
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{name}</dt>
                <dd className={`text-xl font-bold tabular-nums ${tone}`}>{value}</dd>
              </div>
            ))}
          </dl>
          {leave.length > 0 && (
            <ul className="flex flex-wrap gap-2" aria-label="Leave this month">
              {leave.map((l) => (
                <li key={l.start_date}><Badge variant="outline" className="border-violet-300 text-violet-700">
                  {l.type}: {fmtDate(l.start_date)}{l.end_date !== l.start_date && ` – ${fmtDate(l.end_date)}`}{l.half_day && ' (half day)'}
                </Badge></li>
              ))}
            </ul>
          )}
          {rows.length ? <DaysTable rows={rows} data={data} showName={false} /> : <Empty text="No punches this month." />}
        </>
      )}
    </div>
  );
};

// ---- Page -----------------------------------------------------------------------------------

/** Admin: everyone's attendance. Punch times are never edited here. */
const AttendanceAdmin = () => {
  const today = todayInOman();
  const { data } = useQuery({ queryKey: ['admin', 'attendance', today, today, 'all'], queryFn: () => fetchAdminAttendance(today, today) });
  const rules = data?.rules;
  return (
    <div className="space-y-6">
      <DailyTab today={today} top={(downloads, shown) => (<>
      <Hero eyebrow="HR Portal" title="Attendance"
        subtitle={rules ? `Office ${fmtClock(rules.office_start)} – ${fmtClock(rules.office_end)} (Oman time) · late after ${fmtClock(rules.late_after)} · under ${rules.half_day_min_hours} h = absent, ${rules.half_day_min_hours} h+ = half day, until ${fmtClock(rules.office_end)} = present · automatic punch-out ${fmtClock(rules.auto_punch_out)} · weekly off ${rules.weekly_off.map((d) => WEEKDAYS[d - 1]).join(', ') || 'none'}` : undefined}>
        {downloads}
      </Hero>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard icon={LogIn} accent="green" label="In office" value={shown ? shown.days.filter((d) => d.is_open).length : '…'} />
        <KpiCard icon={LogOut} accent="navy" label="Checked out" value={shown ? shown.days.filter((d) => !d.is_open).length : '…'} />
        <KpiCard icon={AlarmClock} accent="orange" label="Late" value={shown ? shown.days.filter((d) => d.is_late).length : '…'} />
        <KpiCard icon={Hourglass} accent="violet" label="Half days" value={shown ? shown.days.filter((d) => d.status === 'half_day').length : '…'} />
      </div>
      </>)} />
    </div>
  );
};

export default AttendanceAdmin;
