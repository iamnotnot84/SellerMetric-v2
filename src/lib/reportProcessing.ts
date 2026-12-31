/**
 * Report processing pipeline — orchestrates the existing parsing and
 * calculation engines. The engines themselves (fileParser, processData,
 * returnProcessor) are unchanged; this module only sequences them and
 * collects a data-quality summary for the UI.
 */
import type { RawRow, ProcessedData, ReturnRecord } from './types';
import { parseFile, detectFileType, type DetectedFileType } from './fileParser';
import { processData } from './processData';
import { normalizeReturnData } from './returnProcessor';

export type ProcessingStage =
  | 'idle'
  | 'reading'
  | 'detecting'
  | 'validating'
  | 'processing'
  | 'calculating'
  | 'preparing';

export const PROCESSING_STAGES: { key: ProcessingStage; label: string }[] = [
  { key: 'reading', label: 'Reading file' },
  { key: 'detecting', label: 'Detecting report type' },
  { key: 'validating', label: 'Validating columns' },
  { key: 'processing', label: 'Processing records' },
  { key: 'calculating', label: 'Calculating analytics' },
  { key: 'preparing', label: 'Preparing dashboard' },
];

export interface DataQualitySummary {
  detectedType: DetectedFileType;
  rawRows: number;
  validRows: number;
  missingSku: number;
  missingCategory: number;
  missingDate: number;
  nonNumericCells: number;
  warnings: string[];
  headers: string[];
  missingRequiredColumns: string[];
}

export interface ProcessedReport {
  type: DetectedFileType;
  rows: RawRow[]; // kept for filtering and exports
  sales: ProcessedData | null;
  returns: ReturnRecord[];
  quality: DataQualitySummary;
}

const SALES_REQUIRED_COLUMNS = [
  'SKU ID', 'Category', 'Order Date', 'Gross Units', 'GMV',
  'Cancellation Units', 'Cancellation Amount', 'Return Units',
  'Return Amount', 'Final Sale Units', 'Final Sale Amount',
];

const RETURN_REQUIRED_COLUMNS = ['SKU', 'Total Price', 'Quantity', 'Return Type', 'Return Reason'];

const NUMERIC_SALES_COLUMNS = [
  'Gross Units', 'GMV', 'Cancellation Units', 'Cancellation Amount',
  'Return Units', 'Return Amount', 'Final Sale Units', 'Final Sale Amount',
];

function findHeader(headers: string[], target: string): string | null {
  const t = target.toLowerCase().trim();
  const exact = headers.find(h => h.toLowerCase().trim() === t);
  if (exact) return exact;
  return headers.find(h => h.toLowerCase().trim().includes(t)) ?? null;
}

/** Normalize raw rows into Record<string,string> (matches the original App behavior). */
export function toStringRows(rows: RawRow[]): Record<string, string>[] {
  return rows.map(row => Object.fromEntries(Object.keys(row).map(key => [key, row[key] || ''])));
}

/**
 * Run the full pipeline for one uploaded file.
 * `onStage` receives real stage transitions as work completes — no artificial delays.
 */
export async function processReportFile(
  file: File,
  onStage: (stage: ProcessingStage) => void,
): Promise<ProcessedReport> {
  onStage('reading');
  const rows = await parseFile(file);

  onStage('detecting');
  const type = detectFileType(rows);
  const headers = rows.length > 0 ? Object.keys(rows[0]) : [];

  onStage('validating');
  const required = type === 'sales' ? SALES_REQUIRED_COLUMNS : RETURN_REQUIRED_COLUMNS;
  const missingRequiredColumns = required.filter(col => !findHeader(headers, col));

  onStage('processing');
  const quality = summarizeQuality(rows, type, headers, missingRequiredColumns);

  let sales: ProcessedData | null = null;
  let returns: ReturnRecord[] = [];

  onStage('calculating');
  if (type === 'sales') {
    sales = processData(rows);
    if (rows.length === 0) throw new Error('This sales report contains no data rows.');
    if (sales.totalSkuCount === 0) throw new Error('No SKUs could be read from this sales report. Check that the file uses standard Flipkart Sales Report headers.');
  } else {
    returns = normalizeReturnData(toStringRows(rows));
    if (returns.length === 0) {
      throw new Error('No valid return records were found. Check that the file includes SKU, Product, Total Price, Quantity, Return Type and Return Reason columns.');
    }
  }

  onStage('preparing');
  return { type, rows, sales, returns, quality };
}

/** Data-quality summary computed separately from the processing logic. */
export function summarizeQuality(rows: RawRow[], type: DetectedFileType, headers: string[], missingRequiredColumns: string[]): DataQualitySummary {
  let missingSku = 0;
  let missingCategory = 0;
  let missingDate = 0;
  let nonNumericCells = 0;

  const skuCol = findHeader(headers, 'SKU');
  const catCol = findHeader(headers, 'Category');
  const dateCol = findHeader(headers, type === 'sales' ? 'Order Date' : 'Return Requested Date');

  for (const row of rows) {
    if (skuCol && !(row[skuCol] || '').trim()) missingSku++;
    if (type === 'sales') {
      if (catCol && !(row[catCol] || '').trim()) missingCategory++;
      if (dateCol && !(row[dateCol] || '').trim()) missingDate++;
      for (const col of NUMERIC_SALES_COLUMNS) {
        const header = findHeader(headers, col);
        if (!header) continue;
        const v = (row[header] || '').trim();
        if (v !== '' && Number.isNaN(parseFloat(v))) nonNumericCells++;
      }
    }
  }

  const validRows = type === 'sales'
    ? rows.filter(r => !skuCol || (r[skuCol] || '').trim() !== '').length
    : rows.length;

  const warnings: string[] = [];
  if (missingRequiredColumns.length > 0) {
    warnings.push(`Missing expected columns: ${missingRequiredColumns.join(', ')}. Related metrics may read as zero — check the export format.`);
  }
  if (missingSku > 0) warnings.push(`${missingSku} row${missingSku > 1 ? 's have' : ' has'} no SKU value; those rows are grouped under "Unknown".`);
  if (type === 'sales' && missingDate > 0) warnings.push(`${missingDate} row${missingDate > 1 ? 's have' : ' has'} no Order Date; those rows are grouped under "Unknown" in daily trends.`);
  if (type === 'sales' && missingCategory > 0) warnings.push(`${missingCategory} row${missingCategory > 1 ? 's have' : ' has'} no Category; grouped under "Unknown".`);
  if (nonNumericCells > 0) warnings.push(`${nonNumericCells} non-numeric value${nonNumericCells > 1 ? 's were' : ' was'} found in numeric columns and treated as 0.`);

  return {
    detectedType: type, rawRows: rows.length, validRows,
    missingSku, missingCategory, missingDate, nonNumericCells,
    warnings, headers, missingRequiredColumns,
  };
}
