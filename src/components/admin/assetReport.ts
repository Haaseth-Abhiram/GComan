/** Download of the asset register (Excel or PDF), with who holds what. */
import { exportToExcel } from '@/lib/exportToExcel';
import { downloadPdf } from '@/lib/simplePdf';
import { CATEGORY_TEXT, CLASS_TEXT, CONDITION_TEXT, statusView, type Asset } from '@/portal/lib/assets';

const row = (a: Asset) => ({
  'Tag': a.tag,
  'Name': a.name,
  'Type': CLASS_TEXT[a.class],
  'Category': CATEGORY_TEXT[a.category],
  'Serial no.': a.serial_no ?? '',
  'Location': a.location ?? '',
  'Status': statusView(a).text,
  'Condition': CONDITION_TEXT[a.condition],
  'Held by': a.holder ?? (a.sharers ?? []).map((p) => p.full_name).join(', '),
  'Employee ID': a.holder_code ?? '',
  'Issued on': a.assigned_on ?? '',
  'Bought on': a.purchase_date ?? '',
  'Cost (OMR)': a.purchase_cost ?? '',
  'Supplier': a.supplier ?? '',
  'Warranty until': a.warranty_until ?? '',
  'Insurance until': a.insurance_until ?? '',
  'Service due': a.service_due ?? '',
  'Renews on': a.renews_on ?? '',
  'Quantity': a.seats ?? 1,
});

// The PDF page holds fewer columns than the spreadsheet.
const PDF_COLUMNS = ['Tag', 'Name', 'Category', 'Location', 'Status', 'Held by', 'Service due', 'Renews on'] as const;

export function downloadAssets(kind: 'excel' | 'pdf', assets: Asset[]) {
  const rows = assets.map(row);
  if (kind === 'excel') return exportToExcel(rows, 'asset-register', 'Assets');
  const table = (heading: string, list: typeof rows) => ({
    heading,
    rows: [[...PDF_COLUMNS], ...list.map((r) => PDF_COLUMNS.map((c) => String(r[c])))],
  });
  downloadPdf(`asset-register_${new Date().toISOString().slice(0, 10)}.pdf`, 'Global Chemicals - Asset register',
    (Object.keys(CLASS_TEXT) as (keyof typeof CLASS_TEXT)[]).map((c) => table(CLASS_TEXT[c], rows.filter((r) => r.Type === CLASS_TEXT[c]))));
}
