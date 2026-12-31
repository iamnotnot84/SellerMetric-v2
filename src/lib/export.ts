/**
 * Local export engine — CSV, Excel workbook and executive-summary PDF.
 *
 * All exports are generated entirely in the browser. Spreadsheet cells are
 * sanitized against formula injection (values starting with =, +, -, @ are
 * prefixed with an apostrophe). Calculation precision is preserved: raw
 * numeric values are written as numbers, not pre-formatted strings.
 */
import type { ProcessedData, ReturnRecord } from './types';
import { pct } from './processData';
import { formatINR, formatPct } from './format';

/** Sanitize a cell value against CSV/spreadsheet formula injection. */
export function sanitizeCsvCell(value: unknown): string {
  const s = value === null || value === undefined ? '' : String(value);
  if (/^[=+\-@\t\r]/.test(s)) return `'${s}`;
  return s;
}

function escapeCsv(value: unknown): string {
  const s = sanitizeCsvCell(value);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function toCsv(rows: unknown[][]): string {
  return rows.map(r => r.map(escapeCsv).join(',')).join('\r\n');
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function timestampSlug(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;
}

export interface ExportContext {
  scope: string; // e.g. "Entire report" or a date range label
  filters: string; // human-readable active filter description
}

// ============================================================================
// CSV EXPORTS
// ============================================================================

export function exportSalesSummaryCsv(data: ProcessedData, ctx: ExportContext) {
  const rows: unknown[][] = [
    ['SellerMetric — Sales Report Summary'],
    ['Generated', new Date().toISOString()],
    ['Scope', ctx.scope],
    ['Filters', ctx.filters || 'None'],
    [],
    ['Metric', 'Value'],
    ['Total Gross Units', data.totalGrossUnits],
    ['Total GMV (INR)', data.totalGMV],
    ['Cancellation Units', data.totalCancelUnits],
    ['Cancellation Amount (INR)', data.totalCancelAmt],
    ['Return Units', data.totalReturnUnits],
    ['Return Amount (INR)', data.totalReturnAmt],
    ['Final Sale Units', data.totalFinalUnits],
    ['Final Sale Amount (INR)', data.totalFinalAmt],
    ['Cancellation Rate (%)', Number(data.cancelRate.toFixed(4))],
    ['Return Rate (%)', Number(data.returnRate.toFixed(4))],
    ['Net Realization (%)', Number(data.netRealization.toFixed(4))],
    ['Total SKUs', data.totalSkuCount],
    ['Top 20% SKU Contribution (%)', Number(data.top20Pct.toFixed(4))],
    ['Top 3 SKU Dependency (%)', Number(data.top3Pct.toFixed(4))],
    ['Highest Revenue Day', data.maxRevDay],
    ['Highest Revenue Day Amount (INR)', data.maxRevVal],
    ['Lowest Revenue Day', data.minRevDay],
    ['Lowest Revenue Day Amount (INR)', data.minRevVal === Infinity ? '' : data.minRevVal],
    ['Highest Return Day', data.maxRetDay],
    ['Highest Return Day Units', data.maxRetVal],
    [],
    ['Note', 'Net realization and rates are percentages, not rupee amounts. Revenue leakage = GMV − Final Sale Amount.'],
  ];
  downloadBlob(new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' }), `sellermetric-sales-summary-${timestampSlug()}.csv`);
}

export function exportSkuTableCsv(data: ProcessedData, ctx: ExportContext, limit?: number) {
  const keys = limit ? data.sortedSkuKeys.slice(0, limit) : data.sortedSkuKeys;
  const rows: unknown[][] = [
    ['SellerMetric — SKU Performance'],
    ['Scope', ctx.scope],
    ['Filters', ctx.filters || 'None'],
    limit && limit < data.sortedSkuKeys.length ? [`Showing top ${limit} of ${data.sortedSkuKeys.length} SKUs by final sale amount`] : ['Showing all SKUs'],
    [],
    ['Rank', 'SKU ID', 'Gross Units', 'GMV (INR)', 'Cancellation Units', 'Cancellation Amount (INR)', 'Return Units', 'Return Amount (INR)', 'Final Sale Units', 'Final Sale Amount (INR)', 'Return Rate (%)', 'Cancellation Rate (%)', 'Revenue Contribution (%)'],
  ];
  keys.forEach((sku, i) => {
    const s = data.skus[sku];
    rows.push([
      i + 1, sku, s.gu, s.gmv, s.cu, s.ca, s.ru, s.ra, s.fu, s.fa,
      Number(pct(s.ru, s.gu).toFixed(4)), Number(pct(s.cu, s.gu).toFixed(4)),
      Number(pct(s.fa, data.totalFinalAmt).toFixed(4)),
    ]);
  });
  downloadBlob(new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' }), `sellermetric-skus-${timestampSlug()}.csv`);
}

export function exportCategoryTableCsv(data: ProcessedData, ctx: ExportContext) {
  const entries = Object.entries(data.categories).sort((a, b) => b[1].fa - a[1].fa);
  const rows: unknown[][] = [
    ['SellerMetric — Category Performance'],
    ['Scope', ctx.scope],
    ['Filters', ctx.filters || 'None'],
    [],
    ['Rank', 'Category', 'Gross Units', 'GMV (INR)', 'Cancellation Units', 'Cancellation Amount (INR)', 'Return Units', 'Return Amount (INR)', 'Final Sale Units', 'Final Sale Amount (INR)', 'Return Rate (%)', 'Cancellation Rate (%)', 'Revenue Contribution (%)'],
  ];
  entries.forEach(([cat, c], i) => {
    rows.push([
      i + 1, cat, c.gu, c.gmv, c.cu, c.ca, c.ru, c.ra, c.fu, c.fa,
      Number(pct(c.ru, c.gu).toFixed(4)), Number(pct(c.cu, c.gu).toFixed(4)),
      Number(pct(c.fa, data.totalFinalAmt).toFixed(4)),
    ]);
  });
  downloadBlob(new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' }), `sellermetric-categories-${timestampSlug()}.csv`);
}

export function exportDailyTableCsv(data: ProcessedData, ctx: ExportContext) {
  const rows: unknown[][] = [
    ['SellerMetric — Daily Performance'],
    ['Scope', ctx.scope],
    ['Filters', ctx.filters || 'None'],
    [],
    ['Order Date', 'Gross Units', 'GMV (INR)', 'Cancellation Units', 'Cancellation Amount (INR)', 'Return Units', 'Return Amount (INR)', 'Final Sale Units', 'Final Sale Amount (INR)'],
  ];
  for (const d of data.sortedDates) {
    const dt = data.dates[d];
    rows.push([d, dt.gu, dt.gmv, dt.cu, dt.ca, dt.ru, dt.ra, dt.fu, dt.fa]);
  }
  downloadBlob(new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' }), `sellermetric-daily-${timestampSlug()}.csv`);
}

export function exportReturnsCsv(records: ReturnRecord[], ctx: ExportContext) {
  const rows: unknown[][] = [
    ['SellerMetric — Return Records'],
    ['Scope', ctx.scope],
    ['Filters', ctx.filters || 'None'],
    [],
    ['SKU', 'Product', 'Price (INR)', 'Quantity', 'Refund Amount (INR)', 'Return Requested Date', 'Return Type', 'Return Reason', 'Return Sub-reason', 'Return Status'],
  ];
  for (const r of records) {
    rows.push([
      r.sku, r.product, r.price, r.quantity, r.refundAmount,
      r.requestDate ? r.requestDate.toISOString().slice(0, 10) : '',
      r.returnType, r.reason, r.subReason, r.status,
    ]);
  }
  downloadBlob(new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' }), `sellermetric-returns-${timestampSlug()}.csv`);
}

// ============================================================================
// EXCEL WORKBOOK (SheetJS, dynamically imported)
// ============================================================================

export async function exportExcelWorkbook(data: ProcessedData | null, returns: ReturnRecord[], ctx: ExportContext) {
  const XLSX = await import('xlsx');
  const wb = XLSX.utils.book_new();

  if (data) {
    const summary = XLSX.utils.aoa_to_sheet([
      ['SellerMetric — Sales Report Summary'],
      ['Generated', new Date().toISOString()],
      ['Scope', ctx.scope],
      ['Filters', ctx.filters || 'None'],
      [],
      ['Metric', 'Value'],
      ['Total Gross Units', data.totalGrossUnits],
      ['Total GMV (INR)', data.totalGMV],
      ['Cancellation Units', data.totalCancelUnits],
      ['Cancellation Amount (INR)', data.totalCancelAmt],
      ['Return Units', data.totalReturnUnits],
      ['Return Amount (INR)', data.totalReturnAmt],
      ['Final Sale Units', data.totalFinalUnits],
      ['Final Sale Amount (INR)', data.totalFinalAmt],
      ['Cancellation Rate (%)', Number(data.cancelRate.toFixed(4))],
      ['Return Rate (%)', Number(data.returnRate.toFixed(4))],
      ['Net Realization (%)', Number(data.netRealization.toFixed(4))],
      ['Top 20% SKU Contribution (%)', Number(data.top20Pct.toFixed(4))],
      ['Top 3 SKU Dependency (%)', Number(data.top3Pct.toFixed(4))],
    ]);
    XLSX.utils.book_append_sheet(wb, summary, 'Summary');

    const skuRows: unknown[][] = [['Rank', 'SKU ID', 'Gross Units', 'GMV (INR)', 'Cancellation Units', 'Cancellation Amount (INR)', 'Return Units', 'Return Amount (INR)', 'Final Sale Units', 'Final Sale Amount (INR)', 'Return Rate (%)', 'Cancellation Rate (%)', 'Revenue Contribution (%)']];
    data.sortedSkuKeys.forEach((sku, i) => {
      const s = data.skus[sku];
      skuRows.push([i + 1, sanitizeCsvCell(sku), s.gu, s.gmv, s.cu, s.ca, s.ru, s.ra, s.fu, s.fa, Number(pct(s.ru, s.gu).toFixed(4)), Number(pct(s.cu, s.gu).toFixed(4)), Number(pct(s.fa, data.totalFinalAmt).toFixed(4))]);
    });
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(skuRows), 'SKUs');

    const catRows: unknown[][] = [['Rank', 'Category', 'Gross Units', 'GMV (INR)', 'Cancellation Units', 'Cancellation Amount (INR)', 'Return Units', 'Return Amount (INR)', 'Final Sale Units', 'Final Sale Amount (INR)', 'Return Rate (%)', 'Cancellation Rate (%)', 'Revenue Contribution (%)']];
    Object.entries(data.categories).sort((a, b) => b[1].fa - a[1].fa).forEach(([cat, c], i) => {
      catRows.push([i + 1, sanitizeCsvCell(cat), c.gu, c.gmv, c.cu, c.ca, c.ru, c.ra, c.fu, c.fa, Number(pct(c.ru, c.gu).toFixed(4)), Number(pct(c.cu, c.gu).toFixed(4)), Number(pct(c.fa, data.totalFinalAmt).toFixed(4))]);
    });
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(catRows), 'Categories');

    const dailyRows: unknown[][] = [['Order Date', 'Gross Units', 'GMV (INR)', 'Cancellation Units', 'Cancellation Amount (INR)', 'Return Units', 'Return Amount (INR)', 'Final Sale Units', 'Final Sale Amount (INR)']];
    for (const d of data.sortedDates) {
      const dt = data.dates[d];
      dailyRows.push([d, dt.gu, dt.gmv, dt.cu, dt.ca, dt.ru, dt.ra, dt.fu, dt.fa]);
    }
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(dailyRows), 'Daily');
  }

  if (returns.length > 0) {
    const retRows: unknown[][] = [['SKU', 'Product', 'Price (INR)', 'Quantity', 'Refund Amount (INR)', 'Return Requested Date', 'Return Type', 'Return Reason', 'Return Sub-reason', 'Return Status']];
    for (const r of returns) {
      retRows.push([sanitizeCsvCell(r.sku), sanitizeCsvCell(r.product), r.price, r.quantity, r.refundAmount, r.requestDate ? r.requestDate.toISOString().slice(0, 10) : '', r.returnType, sanitizeCsvCell(r.reason), sanitizeCsvCell(r.subReason), sanitizeCsvCell(r.status)]);
    }
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(retRows), 'Returns');
  }

  XLSX.writeFile(wb, `sellermetric-report-${timestampSlug()}.xlsx`);
}

// ============================================================================
// EXECUTIVE SUMMARY PDF (jsPDF, dynamically imported)
// ============================================================================

export async function exportExecutiveSummaryPdf(
  data: ProcessedData | null,
  returns: ReturnRecord[],
  ctx: ExportContext,
) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const W = doc.internal.pageSize.getWidth();
  const M = 48;
  let y = 64;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(15, 23, 42);
  doc.text('SellerMetric — Executive Summary', M, y);
  y += 22;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(`Generated ${new Date().toLocaleString('en-IN')}  ·  Scope: ${ctx.scope}${ctx.filters && ctx.filters !== 'None' ? `  ·  Filters: ${ctx.filters}` : ''}`, M, y);
  y += 28;

  const section = (title: string) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(37, 99, 235);
    doc.text(title, M, y);
    y += 8;
    doc.setDrawColor(229, 231, 235);
    doc.line(M, y, W - M, y);
    y += 16;
  };
  const kv = (k: string, v: string) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(71, 85, 105);
    doc.text(k, M, y);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(v, W - M, y, { align: 'right' });
    y += 16;
  };

  if (data) {
    section('Sales performance');
    kv('Total GMV', formatINR(data.totalGMV));
    kv('Final Sale Amount', formatINR(data.totalFinalAmt));
    kv('Gross Units / Final Units', `${data.totalGrossUnits.toLocaleString('en-IN')} / ${data.totalFinalUnits.toLocaleString('en-IN')}`);
    kv('Net Realization', formatPct(data.netRealization, 1));
    kv('Return Rate / Cancellation Rate', `${formatPct(data.returnRate, 1)} / ${formatPct(data.cancelRate, 1)}`);
    kv('Return Amount / Cancellation Amount', `${formatINR(data.totalReturnAmt)} / ${formatINR(data.totalCancelAmt)}`);
    kv('SKUs analysed', data.totalSkuCount.toLocaleString('en-IN'));
    kv('Top 20% SKU contribution', formatPct(data.top20Pct, 1));
    kv('Top 3 SKU dependency', formatPct(data.top3Pct, 1));
    y += 8;

    section('Top SKUs by final sale amount');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    data.sortedSkuKeys.slice(0, 10).forEach((sku, i) => {
      const s = data.skus[sku];
      doc.setTextColor(15, 23, 42);
      doc.text(`${i + 1}. ${sku.slice(0, 40)}`, M, y);
      doc.text(`${formatINR(s.fa)}  ·  return ${formatPct(pct(s.ru, s.gu), 1)}  ·  cancel ${formatPct(pct(s.cu, s.gu), 1)}`, W - M, y, { align: 'right' });
      y += 14;
    });
    y += 10;
  }

  if (returns.length > 0) {
    if (y > 640) { doc.addPage(); y = 64; }
    section('Return intelligence');
    const totalRefund = returns.reduce((sum, r) => sum + r.refundAmount, 0);
    const rtoCount = returns.filter(r => r.returnType === 'RTO').length;
    kv('Return records', String(returns.length));
    kv('Total refund leakage', formatINR(totalRefund));
    kv('Average refund', formatINR(returns.length ? totalRefund / returns.length : 0));
    kv('RTO share of returns', formatPct(returns.length ? (rtoCount / returns.length) * 100 : 0, 1));
    kv('Customer return share', formatPct(returns.length ? ((returns.length - rtoCount) / returns.length) * 100 : 0, 1));
    y += 8;
  }

  if (y > 700) { doc.addPage(); y = 64; }
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text('Generated locally in your browser by SellerMetric. No report data was uploaded to any server.', M, y + 20);
  doc.text('Revenue leakage is a sales-report view, not profit or settlement reconciliation. RTO share uses return records as denominator.', M, y + 32);

  doc.save(`sellermetric-executive-summary-${timestampSlug()}.pdf`);
}

// ============================================================================
// CHART PNG
// ============================================================================

export function downloadChartPng(chart: { toBase64Image: (type?: string, quality?: number) => string }, name: string) {
  const url = chart.toBase64Image('image/png', 1);
  const a = document.createElement('a');
  a.href = url;
  a.download = `sellermetric-${name}-${timestampSlug()}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
}
