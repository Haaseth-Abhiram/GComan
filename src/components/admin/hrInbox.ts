/**
 * What the HR Notifications inbox lists, shared with the sidebar badge.
 * Read and viewed marks for the live events are kept in this browser.
 */
import { useMemo, useSyncExternalStore } from 'react';
import { useQuery } from '@tanstack/react-query';
import { usePendingLeave } from '@/components/admin/pendingLeave';
import { can, type MyAccess } from '@/portal/lib/access';
import { addDays, fetchAdminAttendance, fmtDate, fmtTime } from '@/portal/lib/attendance';
import { fmtDays, type LeaveRequest } from '@/portal/lib/leave';
import { NOTICES_KEY, fetchNotices, type NoticeKind } from '@/portal/lib/notifications';
import { companyToday, peopleToday } from '@/portal/lib/overview';
import { fetchAdminReports } from '@/portal/lib/reports';

export interface Item { id: string; kind: NoticeKind; title: string; body: string; at: string; link: string | null; read: boolean; saved: boolean }

// One small store, so the page and the sidebar change together.
const memory = new Map<string, string>();
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
const raw = (key: string) => {
  const kept = memory.get(key);
  if (kept !== undefined) return kept;
  try { return localStorage.getItem(key) ?? '[]'; } catch { return '[]'; }
};
const parse = (text: string): string[] => { try { return JSON.parse(text); } catch { return []; } };
const addTo = (key: string, ids: string[]) => {
  const old = parse(raw(key));
  const fresh = ids.filter((id) => !old.includes(id));
  if (!fresh.length) return;
  const next = JSON.stringify([...old, ...fresh].slice(-500));
  memory.set(key, next);
  try { localStorage.setItem(key, next); } catch { /* storage blocked: kept until the page closes */ }
  listeners.forEach((fn) => fn());
};
const useIds = (key: string) => {
  const text = useSyncExternalStore(subscribe, () => raw(key));
  return useMemo(() => new Set(parse(text)), [text]);
};

const leaveText = (r: LeaveRequest) => `${r.start_date === r.end_date ? fmtDate(r.start_date) : `${fmtDate(r.start_date)} – ${fmtDate(r.end_date)}`} · ${fmtDays(r.days)} day${Number(r.days) === 1 ? '' : 's'}`;

export const useHrItems = (access: MyAccess | undefined) => {
  const owner = access?.employee?.id ?? 'admin';
  const seen = useIds(`gc-hr-seen:${owner}`);       // read: opened, or "Mark all as read"
  const viewed = useIds(`gc-hr-viewed:${owner}`);   // shown on the Notifications page
  const today = companyToday();
  const may = { leave: can(access, 'portal.leave.view'), attendance: can(access, 'portal.attendance.view'), reports: can(access, 'portal.reports.view') };
  const leave = usePendingLeave(may.leave);
  // A week back, because a missed punch-out is only known once the day has closed.
  const attendance = useQuery({ queryKey: ['admin', 'attendance', addDays(today, -7), today, 'all'], queryFn: () => fetchAdminAttendance(addDays(today, -7), today), enabled: may.attendance, refetchInterval: 60_000 });
  const reports = useQuery({ queryKey: ['admin', 'reports', today], queryFn: () => fetchAdminReports(today), enabled: may.reports, refetchInterval: 60_000 });
  const mine = useQuery({ queryKey: NOTICES_KEY, queryFn: fetchNotices, enabled: !!access?.employee, refetchInterval: 60_000 });

  const items: Item[] = [];
  const live = (id: string, kind: NoticeKind, title: string, body: string, at: string, link: string) =>
    items.push({ id, kind, title, body, at, link, read: seen.has(id), saved: false });

  for (const r of leave.data ?? []) {
    live(`leave-${r.id}-${r.status}`, 'leave', `${r.employee.full_name} applied for ${r.type.name}`, leaveText(r), r.created_at, '/admin/leave');
  }
  for (const r of reports.data?.waiting ?? []) {
    live(`report-${r.id}`, 'report', `${r.employee.full_name} submitted a daily report`, `For ${fmtDate(r.report_date)}`, r.submitted_at ?? r.report_date, '/admin/reports');
  }
  const att = attendance.data;
  if (att) {
    const link = '/admin/attendance';
    for (const p of peopleToday(att, today)) {
      const d = p.day;
      if (d?.first_in) {
        live(`in-${p.id}-${today}`, 'attendance', d.is_late ? `${p.name} punched in late` : `${p.name} punched in`, `Today at ${fmtTime(d.first_in)}`, d.first_in, link);
        if (!d.is_open && d.last_out && !d.auto_out) live(`out-${p.id}-${today}`, 'attendance', `${p.name} punched out`, `Today at ${fmtTime(d.last_out)}`, d.last_out, link);
      } else if (p.state === 'not-in') {
        live(`none-${p.id}-${today}`, 'attendance', `${p.name} has not punched in`, 'Today', `${today}T00:00:00+04:00`, link);
      }
    }
    const names = new Map(att.employees.map((e) => [e.id, e.full_name]));
    for (const d of att.days.filter((x) => x.auto_out)) {
      live(`missed-${d.employee_id}-${d.work_date}`, 'attendance', `${names.get(d.employee_id) ?? 'An employee'} missed punch out`,
        `${fmtDate(d.work_date)} · closed automatically at ${fmtTime(d.last_out)}`, d.last_out ?? `${d.work_date}T23:59:00+04:00`, link);
    }
  }
  for (const n of mine.data?.items ?? []) {
    // Leave and report approvals are already listed live above.
    if (n.link === '/admin/leave' || n.link === '/admin/reports') continue;
    items.push({ id: n.id, kind: n.kind, title: n.title, body: n.body ?? '', at: n.created_at, link: n.link, read: !!n.read_at, saved: true });
  }
  items.sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  const queries = [leave, attendance, reports, mine];
  return {
    items,
    /** The menu alert: unread items that have not been on screen yet. */
    alerts: items.filter((i) => !i.read && !viewed.has(i.id)).length,
    markSeen: (ids: string[]) => addTo(`gc-hr-seen:${owner}`, ids),
    markViewed: (ids: string[]) => addTo(`gc-hr-viewed:${owner}`, ids),
    loading: queries.some((q) => q.isLoading),
    error: queries.find((q) => q.error)?.error as Error | undefined,
  };
};
