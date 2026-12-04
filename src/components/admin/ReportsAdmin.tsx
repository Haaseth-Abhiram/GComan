/** Admin → Daily Reports: who submitted on a day, and everything waiting for review. */
import { useState, type ReactNode } from 'react';
import { useQueries } from '@tanstack/react-query';
import { PERIODS, periodRange, shiftPeriod, type Period } from '@/components/admin/attendanceReport';
import { AlertCircle, CheckCircle2, ChevronLeft, ChevronRight, ClipboardList, Clock, FileX, FolderKanban, Loader2, MessageSquare, Undo2, type LucideIcon } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { fmtDate, fmtMinutes } from '@/portal/lib/attendance';
import { fetchAdminReports, shiftDay, type ReportPerson, type WorkReport } from '@/portal/lib/reports';
import { ReportBadge, ReviewActions } from '@/portal/components/ReportView';
import { whenText } from '@/portal/lib/notifications';
import { can } from '@/portal/lib/access';
import { useMyAccess } from '@/portal/lib/useMyAccess';
import { Hero, KpiCard } from '@/portal/theme/ui';

const initials = (name: string) => {
  const w = name.split(/\s+/).filter(Boolean);
  return [w[0], w.length > 1 ? w[w.length - 1] : ''].map((x) => x?.[0]?.toUpperCase() ?? '').join('');
};

const Person = ({ employee, children }: { employee: ReportPerson; children?: ReactNode }) => (
  <span className="flex min-w-0 flex-1 items-center gap-3 text-left">
    <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-bold text-white">{initials(employee.full_name)}</span>
    <span className="min-w-0 flex-1">
      <span className="flex flex-wrap items-center gap-x-2">
        <span className="text-sm font-semibold text-foreground">{employee.full_name}</span>
        <span className="font-mono text-[11px] font-normal text-muted-foreground">{employee.employee_code}</span>
        {employee.department && <span className="text-xs font-normal text-muted-foreground">· {employee.department}</span>}
      </span>
      {children}
    </span>
  </span>
);

const Block = ({ icon: Icon, tone, title, text }: { icon: LucideIcon; tone: string; title: string; text: string | null }) => (
  <div className={`rounded-lg border border-l-4 bg-background p-4 ${tone}`}>
    <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-muted-foreground"><Icon className="h-4 w-4" aria-hidden="true" />{title}</p>
    <p className="mt-2 whitespace-pre-wrap break-words text-sm text-foreground">{text || '—'}</p>
  </div>
);

/** Why a submitted report has no review buttons for the person looking at it. */
const NoReviewReason = ({ report }: { report: WorkReport }) => {
  const { data: access } = useMyAccess();
  return (
    <p className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
      {report.employee.id === access?.employee?.id
        ? 'This is your own report, so you can’t review it. An Admin, a Super Admin or your manager has to review it.'
        : !can(access, 'portal.reports.approve')
          ? 'Your role can’t review reports. A Super Admin can switch on Daily Reports: Review for it in Settings → Roles & Permissions.'
          : 'This person’s reports are outside the records you may review.'}
    </p>
  );
};

/** What opens under a row: the report itself, then the review buttons. */
const ReportDetail = ({ report }: { report: WorkReport }) => (
  <div className="space-y-3">
    <p className="text-xs text-muted-foreground">
      {fmtDate(report.report_date)}
      {report.submitted_at && ` · submitted ${whenText(report.submitted_at)} to ${report.submitted_to ?? 'the admin'}`}
      {report.reviewed_at && ` · checked by ${report.reviewed_by ?? 'the reviewer'} ${whenText(report.reviewed_at)}`}
    </p>
    <div className="grid gap-3 md:grid-cols-2">
      {(report.summary || !report.items?.length) && <Block icon={ClipboardList} tone="border-l-secondary" title="What they worked on" text={report.summary} />}
      <Block icon={AlertCircle} tone="border-l-amber-500" title="Pending work or blockers" text={report.pending} />
    </div>
    {!!report.items?.length && (
      <div className="space-y-2">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-muted-foreground"><FolderKanban className="h-4 w-4" aria-hidden="true" />Projects</p>
        <ul className="grid gap-2 md:grid-cols-2">
          {report.items.map((i) => (
            <li key={i.project_id} className="rounded-lg border bg-background p-3 text-sm">
              <p className="flex items-center justify-between gap-2 font-semibold">{i.name}<span className="shrink-0 rounded-full bg-secondary/10 px-2 py-0.5 text-xs font-bold text-secondary">{Number(i.hours)} h</span></p>
              <p className="mt-1 whitespace-pre-wrap break-words font-normal text-muted-foreground">{i.work}</p>
            </li>
          ))}
        </ul>
      </div>
    )}
    {report.review_comment && <Block icon={MessageSquare} tone="border-l-violet-500" title={`Comment from ${report.reviewed_by ?? 'the reviewer'}`} text={report.review_comment} />}
    {report.can_review ? <div className="space-y-3 border-t pt-3"><ReviewActions reportId={report.id} /></div>
      : report.status === 'submitted' && <NoReviewReason report={report} />}
  </div>
);

/** One row per person; click a submitted report to open it downwards. */
const ReportList = ({ rows, showDate }: { rows: { employee: ReportPerson; report: WorkReport | null }[]; showDate?: boolean }) => (
  <Accordion type="single" collapsible className="space-y-2">
    {rows.map(({ employee, report }) => (report ? (
      <AccordionItem key={report.id} value={report.id} className="overflow-hidden rounded-lg border bg-card transition-colors hover:border-secondary/50 data-[state=open]:border-secondary data-[state=open]:shadow-md">
        <AccordionTrigger className="min-w-0 gap-3 px-4 py-3 hover:bg-muted/50 hover:no-underline data-[state=open]:bg-secondary/5">
          <Person employee={employee}>
            <span className="mt-0.5 block truncate text-sm font-normal text-muted-foreground">
              {showDate && <span className="font-medium text-foreground">{fmtDate(report.report_date)} · </span>}
              {report.summary || report.items?.map((i) => i.name).join(', ') || 'No summary'}
            </span>
          </Person>
          <span className="flex shrink-0 flex-col items-end gap-1 sm:flex-row sm:items-center sm:gap-3">
            {report.worked_minutes != null && <span className="inline-flex items-center gap-1 text-xs font-normal text-muted-foreground"><Clock className="h-3.5 w-3.5" aria-hidden="true" />{fmtMinutes(report.worked_minutes)}</span>}
            {report.can_review && <span className="rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">Review</span>}
            <ReportBadge status={report.status} />
          </span>
        </AccordionTrigger>
        <AccordionContent className="border-t bg-muted/50 p-4">
          <ReportDetail report={report} />
        </AccordionContent>
      </AccordionItem>
    ) : (
      <div key={employee.id} className="flex items-center gap-3 rounded-lg border border-dashed px-4 py-3">
        <Person employee={employee}><span className="mt-0.5 block text-sm text-muted-foreground">No report for this day</span></Person>
        <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">Not submitted</span>
      </div>
    )))}
  </Accordion>
);

const todayInOman = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Muscat' });

const ReportsAdmin = () => {
  const today = todayInOman();
  const [date, setDate] = useState(today);
  const [period, setPeriod] = useState<Period>('daily');
  const daily = period === 'daily';
  const { from, to } = periodRange(period, date);
  const dates: string[] = [];
  for (let d = from; d <= to && d <= today; d = shiftDay(d, 1)) dates.push(d);
  // The database answers one day at a time, so a week or month asks for each day.
  const queries = useQueries({ queries: dates.map((d) => ({ queryKey: ['admin', 'reports', d], queryFn: () => fetchAdminReports(d) })) });
  const isLoading = queries.some((q) => q.isLoading);
  const error = queries.find((q) => q.error)?.error as Error | undefined;
  const days = queries.flatMap((q) => (q.data ? [q.data] : []));
  const ready = !isLoading && !error && days.length === dates.length;
  const data = ready ? days[days.length - 1] : undefined;
  const submitted = days.flatMap((d) => d.rows.flatMap((x) => (x.report ? [{ employee: x.employee, report: x.report }] : []))).reverse();
  const heading = daily ? fmtDate(date) : period === 'monthly' ? fmtDate(from, { month: 'long', year: 'numeric' }) : `${fmtDate(from)} – ${fmtDate(to)}`;

  const count = (fn: (r: WorkReport) => boolean) => (ready ? submitted.filter((x) => fn(x.report)).length : '…');
  const numbers: [string, number | string, LucideIcon, 'navy' | 'green' | 'orange' | 'violet'][] = [
    ['Submitted, waiting', count((r) => r.status === 'submitted'), Clock, 'navy'],
    ['Reviewed', count((r) => r.status === 'reviewed'), CheckCircle2, 'green'],
    ['Sent back', count((r) => r.status === 'returned'), Undo2, 'violet'],
    daily ? ['Not submitted', data ? data.rows.filter((x) => !x.report).length : '…', FileX, 'orange']
      : ['Reports in period', ready ? submitted.length : '…', ClipboardList, 'orange'],
  ];

  return (
    <div className="space-y-6">
      <Hero eyebrow="HR Portal" title="Daily Reports" subtitle="What each employee worked on, and reports waiting for review." />

      <Card>
        <CardContent className="flex flex-col gap-3 pt-6">
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="icon" aria-label={daily ? 'Previous day' : 'Previous period'} onClick={() => setDate(shiftPeriod(period, date, -1))}><ChevronLeft className="h-4 w-4" /></Button>
            <Input type="date" aria-label="Report date" className="w-40" value={date} max={today} onChange={(e) => e.target.value && setDate(e.target.value > today ? today : e.target.value)} />
            <Button variant="outline" size="icon" aria-label={daily ? 'Next day' : 'Next period'} disabled={to >= today}
              onClick={() => { const next = shiftPeriod(period, date, 1); setDate(next > today ? today : next); }}><ChevronRight className="h-4 w-4" /></Button>
            <span className="text-sm font-medium">{heading}</span>
            {date !== today && <Button variant="ghost" size="sm" onClick={() => setDate(today)}>Today</Button>}
          </div>
          <div className="flex border-t pt-3">
            <div className="flex gap-1 rounded-lg bg-muted p-1" role="group" aria-label="Report period">
              {PERIODS.map(([k, label]) => <Button key={k} size="sm" variant={period === k ? 'default' : 'ghost'} aria-pressed={period === k} onClick={() => setPeriod(k)}>{label}</Button>)}
            </div>
          </div>
        </CardContent>
      </Card>

      {isLoading ? <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
        : error || !data ? <p className="text-sm text-destructive">Could not load reports: {error?.message}</p> : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {numbers.map(([label, value, icon, accent]) => <KpiCard key={label} icon={icon} accent={accent} label={label} value={value} />)}
            </div>
            <Tabs defaultValue="day" className="space-y-4">
              <TabsList>
                <TabsTrigger value="day">{heading}</TabsTrigger>
                <TabsTrigger value="waiting">Waiting for review ({data.waiting.length})</TabsTrigger>
              </TabsList>
              <TabsContent value="day">
                <Card>
                  <CardHeader><CardTitle className="text-base">{daily ? 'Reports of the day' : 'Reports of the period'}</CardTitle><CardDescription>Click a report to read it. Drafts are not shown until they are submitted.</CardDescription></CardHeader>
                  <CardContent>
                    {daily
                      ? (data.rows.length ? <ReportList rows={data.rows} /> : <p className="py-8 text-center text-sm text-muted-foreground">No employees to show on this date.</p>)
                      : (submitted.length ? <ReportList showDate rows={submitted} /> : <p className="py-8 text-center text-sm text-muted-foreground">No reports were submitted in this period.</p>)}
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="waiting">
                <Card>
                  <CardContent className="pt-6">
                    {data.waiting.length
                      ? <ReportList showDate rows={data.waiting.map((r) => ({ employee: r.employee, report: r }))} />
                      : <p className="py-8 text-center text-sm text-muted-foreground">Nothing is waiting.</p>}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </>
        )}
    </div>
  );
};

export default ReportsAdmin;
