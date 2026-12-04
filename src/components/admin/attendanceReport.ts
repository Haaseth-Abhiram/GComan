/** The Daily / Weekly / Monthly attendance report: what it covers, its rows, and the downloads. */
import { downloadPdf, type PdfTable } from '@/lib/simplePdf';
import { STATUS_LABEL, addDays, fmtDate, fmtMinutes, fmtTime, isoWeekday, monthRange, type AdminAttendance } from '@/portal/lib/attendance';

export type Period = 'daily' | 'weekly' | 'monthly';
export const PERIODS: [Period, string][] = [['daily', 'Daily'], ['weekly', 'Weekly'], ['monthly', 'Monthly']];

/** Weeks run Sunday to Saturday, as the Oman working week does. */
export const periodRange = (period: Period, date: string) => {
  if (period === 'daily') return { from: date, to: date };
  if (period === 'monthly') return monthRange(date);
  const from = addDays(date, -(isoWeekday(date) % 7));
  return { from, to: addDays(from, 6) };
};

/** The same day one period earlier (-1) or later (+1). */
export const shiftPeriod = (period: Period, date: string, n: 1 | -1) => {
  if (period !== 'monthly') return addDays(date, n * (period === 'weekly' ? 7 : 1));
  const [y, m] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 10);
};

const datesBetween = (from: string, to: string) => {
  const list: string[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) list.push(d);
  return list;
};

/** One line per employee for the period. */
export const summarise = (data: AdminAttendance, from: string, to: string) => {
  const holidays = new Set(data.holidays.map((h) => h.date));
  return data.employees.filter((e) => e.active && e.since <= to).map((e) => {
    const days = data.days.filter((d) => d.employee_id === e.id && d.work_date >= from && d.work_date <= to);
    const count = (s: string) => days.filter((d) => d.status === s).length;
    let leave = 0;
    for (const l of data.leave.filter((x) => x.employee_id === e.id)) {
      const working = datesBetween(l.start_date > from ? l.start_date : from, l.end_date < to ? l.end_date : to)
        .filter((d) => !holidays.has(d) && !data.rules.weekly_off.includes(isoWeekday(d)));
      leave += working.length * (l.half_day ? 0.5 : 1);
    }
    return {
      person: e, present: count('present'), halfDay: count('half_day'), absent: count('absent'),
      late: days.filter((d) => d.is_late).length, leave, minutes: days.reduce((a, d) => a + d.worked_minutes, 0),
    };
  });
};

/** The report as tables of text, the first row of each being the column titles. */
export const reportTables = (data: AdminAttendance, period: Period, from: string, to: string): PdfTable[] => {
  const days = data.days.filter((d) => d.work_date >= from && d.work_date <= to).sort((a, b) => a.work_date.localeCompare(b.work_date));
  const person = (id: string) => data.employees.find((e) => e.id === id);
  if (period === 'daily') {
    return [{
      heading: 'Daily attendance',
      rows: [['ID', 'Employee', 'First in', 'Last out', 'Worked', 'Status', 'Late'],
        ...summarise(data, from, to).map(({ person: e }) => {
          const d = days.find((x) => x.employee_id === e.id);
          const lv = data.leave.find((l) => l.employee_id === e.id && l.start_date <= from && l.end_date >= from);
          const status = d ? STATUS_LABEL[d.status] : lv ? `${lv.type}${lv.half_day ? ' (half day)' : ''}` : 'No punches';
          return [e.employee_code, e.full_name, d ? fmtTime(d.first_in) : '-', d && !d.is_open ? fmtTime(d.last_out) : '-',
            d ? fmtMinutes(d.worked_minutes) : '-', status, d?.is_late ? 'Yes' : 'No'];
        })],
    }];
  }
  return [
    {
      heading: 'Summary by employee',
      rows: [['ID', 'Employee', 'Present', 'Half day', 'Absent', 'Late', 'Leave days', 'Total worked'],
        ...summarise(data, from, to).map((r) => [r.person.employee_code, r.person.full_name, String(r.present), String(r.halfDay),
          String(r.absent), String(r.late), String(r.leave), fmtMinutes(r.minutes)])],
    },
    {
      heading: 'Day by day',
      rows: [['Date', 'ID', 'Employee', 'First in', 'Last out', 'Worked', 'Status', 'Late'],
        ...days.map((d) => [fmtDate(d.work_date), person(d.employee_id)?.employee_code ?? '', person(d.employee_id)?.full_name ?? '',
          fmtTime(d.first_in), d.is_open ? '-' : fmtTime(d.last_out), fmtMinutes(d.worked_minutes), STATUS_LABEL[d.status], d.is_late ? 'Yes' : 'No'])],
    },
  ];
};

export const downloadReport = async (kind: 'pdf' | 'excel', data: AdminAttendance, period: Period, from: string, to: string) => {
  const tables = reportTables(data, period, from, to);
  const name = `attendance-${period}-${from}${to === from ? '' : `-to-${to}`}`;
  const title = `Global Chemicals LLC - Attendance, ${fmtDate(from)}${to === from ? '' : ` to ${fmtDate(to)}`}`;
  if (kind === 'pdf') return downloadPdf(`${name}.pdf`, title, tables);
  const XLSX = await import('xlsx');
  const book = XLSX.utils.book_new();
  for (const t of tables) {
    const sheet = XLSX.utils.aoa_to_sheet(t.rows);
    sheet['!cols'] = t.rows[0].map((_, i) => ({ wch: Math.min(40, Math.max(...t.rows.map((r) => r[i].length)) + 2) }));
    XLSX.utils.book_append_sheet(book, sheet, t.heading.slice(0, 31));
  }
  XLSX.writeFile(book, `${name}.xlsx`);
};
