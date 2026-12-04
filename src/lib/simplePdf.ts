/**
 * A small PDF writer for plain tables (A4 landscape, Courier), so reports can be
 * downloaded without adding a PDF library. Latin characters only: anything else
 * is written as "?" (use the Excel download for Arabic or other scripts).
 */
export interface PdfTable { heading: string; rows: string[][] }   // rows[0] is the column titles

const WIDTH = 842, HEIGHT = 595, MARGIN = 32, MAX_COL = 30;

const clean = (s: string) => s.replace(/[–—]/g, '-').replace(/[’‘]/g, "'").replace(/[^\x20-\x7e\xa0-\xff]/g, '?');
const escape = (s: string) => s.replace(/[\\()]/g, '\\$&');

export function buildPdf(title: string, tables: PdfTable[]): Uint8Array {
  const pages: string[] = [];
  let ops: string[] = [], y = 0;
  const text = (s: string, size: number, bold = false) => {
    ops.push(`BT /F${bold ? 2 : 1} ${size.toFixed(2)} Tf ${MARGIN} ${y.toFixed(2)} Td (${escape(s)}) Tj ET`);
    y -= size * 1.6;
  };
  const newPage = () => {
    if (ops.length) pages.push(ops.join('\n'));
    ops = []; y = HEIGHT - MARGIN - 10;
    text(clean(title), 13, true);
  };
  newPage();
  for (const t of tables) {
    const widths = t.rows[0].map((_, i) => Math.min(MAX_COL, Math.max(...t.rows.map((r) => clean(r[i] ?? '').length))));
    const chars = widths.reduce((a, b) => a + b + 2, 0);
    const size = Math.min(9, (WIDTH - 2 * MARGIN) / (chars * 0.6));
    const line = (r: string[]) => widths.map((w, i) => clean(r[i] ?? '').slice(0, w).padEnd(w + 2)).join('');
    const head = () => { text(line(t.rows[0]), size, true); };
    if (y < MARGIN + 60) newPage();
    y -= 6;
    text(clean(t.heading), 11, true);
    head();
    for (const r of t.rows.slice(1)) {
      if (y < MARGIN) { newPage(); head(); }
      text(line(r), size);
    }
    if (t.rows.length === 1) text('No records.', size);
  }
  pages.push(ops.join('\n'));

  const font = (name: string) => `<< /Type /Font /Subtype /Type1 /BaseFont /${name} /Encoding /WinAnsiEncoding >>`;
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${5 + i * 2} 0 R`).join(' ')}] >>`,
    font('Courier'), font('Courier-Bold'),
    ...pages.flatMap((content, i) => [
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${WIDTH} ${HEIGHT}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${6 + i * 2} 0 R >>`,
      `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
    ]),
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = objects.map((body, i) => { const at = pdf.length; pdf += `${i + 1} 0 obj\n${body}\nendobj\n`; return at; });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  // Every character is below 256, so one character is one byte.
  return Uint8Array.from(pdf, (c) => c.charCodeAt(0));
}

export function downloadPdf(fileName: string, title: string, tables: PdfTable[]) {
  const url = URL.createObjectURL(new Blob([buildPdf(title, tables)], { type: 'application/pdf' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
