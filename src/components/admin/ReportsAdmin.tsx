/** Admin → Daily Reports: who submitted on a day, and everything waiting for review. */
import { useState, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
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
import { KpiCard } from '@/portal/theme/ui';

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
    {report.can_review && <div className="space-y-3 border-t pt-3"><ReviewActions reportId={report.id} /></div>}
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

const ReportsAdmin = () => {
  const [date, setDate] = useState<string | null>(null);   // null = today (company date)
  const { data, isLoading, error } = useQuery({
    queryKey: ['admin', 'reports', date],
    queryFn: () => fetchAdminReports(date),
    placeholderData: (previous) => previous,
  });

  const count = (fn: (r: WorkReport | null) => boolean) => data?.rows.filter((x) => fn(x.report)).length ?? 0;
  const numbers: [string, number, LucideIcon, 'navy' | 'green' | 'orange' | 'violet'][] = [
    ['Submitted, waiting', count((r) => r?.status === 'submitted'), Clock, 'navy'],
    ['Reviewed', count((r) => r?.status === 'reviewed'), CheckCircle2, 'green'],
    ['Sent back', count((r) => r?.status === 'returned'), Undo2, 'violet'],
    ['Not submitted', count((r) => !r), FileX, 'orange'],
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Daily Reports</h1>
          <p className="text-sm text-muted-foreground">What each employee worked on, and reports waiting for review.</p>
        </div>
        {data && (
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" aria-label="Previous day" onClick={() => setDate(shiftDay(data.date, -1))}><ChevronLeft className="h-4 w-4" /></Button>
            <Input type="date" aria-label="Report date" className="w-40" value={data.date} max={data.today} onChange={(e) => e.target.value && setDate(e.target.value)} />
            <Button variant="outline" size="icon" aria-label="Next day" disabled={data.date >= data.today} onClick={() => setDate(shiftDay(data.date, 1))}><ChevronRight className="h-4 w-4" /></Button>
          </div>
        )}
      </div>

      {isLoading ? <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
        : error || !data ? <p className="text-sm text-destructive">Could not load reports: {(error as Error)?.message}</p> : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {numbers.map(([label, value, icon, accent]) => <KpiCard key={label} icon={icon} accent={accent} label={label} value={value} />)}
            </div>
            <Tabs defaultValue="day" className="space-y-4">
              <TabsList>
                <TabsTrigger value="day">{fmtDate(data.date)}</TabsTrigger>
                <TabsTrigger value="waiting">Waiting for review ({data.waiting.length})</TabsTrigger>
              </TabsList>
              <TabsContent value="day">
                <Card>
                  <CardHeader><CardTitle className="text-base">Reports of the day</CardTitle><CardDescription>Click a report to read it. Drafts are not shown until they are submitted.</CardDescription></CardHeader>
                  <CardContent>
                    {data.rows.length ? <ReportList rows={data.rows} /> : <p className="py-8 text-center text-sm text-muted-foreground">No employees to show.</p>}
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
