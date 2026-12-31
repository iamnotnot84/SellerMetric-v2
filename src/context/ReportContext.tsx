import * as React from 'react';
import type { RawRow, ProcessedData, ReturnRecord } from '@/lib/types';
import type { ProcessedReport, DataQualitySummary } from '@/lib/reportProcessing';
import { buildDemoDataset } from '@/lib/demoData';
import { parseReportDate } from '@/lib/format';

export interface ReportMeta {
  kind: 'sales' | 'returns';
  filename: string;
  format: string;
  sizeBytes: number;
  rows: number;
  dateFrom: string | null;
  dateTo: string | null;
  loadedAt: string;
  quality: DataQualitySummary;
}

interface ReportContextValue {
  salesRows: RawRow[] | null;
  sales: ProcessedData | null;
  returnRecords: ReturnRecord[];
  demo: boolean;
  salesMeta: ReportMeta | null;
  returnMeta: ReportMeta | null;
  hasData: boolean;
  loadReport: (report: ProcessedReport, file: File) => void;
  clearSales: () => void;
  clearReturns: () => void;
  clearAll: () => void;
  startDemo: () => void;
  exitDemo: () => void;
}

const ReportContext = React.createContext<ReportContextValue | null>(null);

function dateRangeOfSales(rows: RawRow[]): { from: string | null; to: string | null } {
  let from: string | null = null;
  let to: string | null = null;
  for (const r of rows) {
    const d = parseReportDate(r['Order Date']);
    if (!d) continue;
    const key = d.toISOString().slice(0, 10);
    if (from === null || key < from) from = key;
    if (to === null || key > to) to = key;
  }
  return { from, to };
}

function dateRangeOfReturns(records: ReturnRecord[]): { from: string | null; to: string | null } {
  let from: string | null = null;
  let to: string | null = null;
  for (const r of records) {
    if (!r.requestDate) continue;
    const key = r.requestDate.toISOString().slice(0, 10);
    if (from === null || key < from) from = key;
    if (to === null || key > to) to = key;
  }
  return { from, to };
}

export function ReportProvider({ children }: { children: React.ReactNode }) {
  const [salesRows, setSalesRows] = React.useState<RawRow[] | null>(null);
  const [sales, setSales] = React.useState<ProcessedData | null>(null);
  const [returnRecords, setReturnRecords] = React.useState<ReturnRecord[]>([]);
  const [salesMeta, setSalesMeta] = React.useState<ReportMeta | null>(null);
  const [returnMeta, setReturnMeta] = React.useState<ReportMeta | null>(null);
  const [demo, setDemo] = React.useState(false);

  const loadReport = React.useCallback((report: ProcessedReport, file: File) => {
    const now = new Date().toISOString();
    const ext = file.name.includes('.') ? file.name.slice(file.name.lastIndexOf('.')).toUpperCase().replace('.', '') : 'FILE';
    // Loading a real report always exits demo mode — demo and real data never mix.
    setDemo(false);
    if (report.type === 'sales' && report.sales) {
      setSalesRows(report.rows);
      setSales(report.sales);
      const range = dateRangeOfSales(report.rows);
      setSalesMeta({
        kind: 'sales', filename: file.name, format: ext, sizeBytes: file.size,
        rows: report.rows.length, dateFrom: range.from, dateTo: range.to,
        loadedAt: now, quality: report.quality,
      });
    } else if (report.type === 'returns') {
      setReturnRecords(report.returns);
      const range = dateRangeOfReturns(report.returns);
      setReturnMeta({
        kind: 'returns', filename: file.name, format: ext, sizeBytes: file.size,
        rows: report.returns.length, dateFrom: range.from, dateTo: range.to,
        loadedAt: now, quality: report.quality,
      });
    }
  }, []);

  const clearSales = React.useCallback(() => {
    setSalesRows(null); setSales(null); setSalesMeta(null);
  }, []);

  const clearReturns = React.useCallback(() => {
    setReturnRecords([]); setReturnMeta(null);
  }, []);

  const clearAll = React.useCallback(() => {
    setSalesRows(null); setSales(null); setReturnRecords([]);
    setSalesMeta(null); setReturnMeta(null); setDemo(false);
  }, []);

  const startDemo = React.useCallback(() => {
    const ds = buildDemoDataset();
    setSalesRows(ds.salesRows);
    setSales(ds.sales);
    setReturnRecords(ds.returnRecords);
    const salesRange = dateRangeOfSales(ds.salesRows);
    const returnRange = dateRangeOfReturns(ds.returnRecords);
    setSalesMeta({
      kind: 'sales', filename: 'demo-sales-report.csv', format: 'CSV', sizeBytes: 0,
      rows: ds.salesRows.length, dateFrom: salesRange.from, dateTo: salesRange.to,
      loadedAt: new Date().toISOString(),
      quality: { detectedType: 'sales', rawRows: ds.salesRows.length, validRows: ds.salesRows.length, missingSku: 0, missingCategory: 0, missingDate: 0, nonNumericCells: 0, warnings: [], headers: [], missingRequiredColumns: [] },
    });
    setReturnMeta({
      kind: 'returns', filename: 'demo-return-report.csv', format: 'CSV', sizeBytes: 0,
      rows: ds.returnRecords.length, dateFrom: returnRange.from, dateTo: returnRange.to,
      loadedAt: new Date().toISOString(),
      quality: { detectedType: 'returns', rawRows: ds.returnRecords.length, validRows: ds.returnRecords.length, missingSku: 0, missingCategory: 0, missingDate: 0, nonNumericCells: 0, warnings: [], headers: [], missingRequiredColumns: [] },
    });
    setDemo(true);
  }, []);

  const exitDemo = React.useCallback(() => {
    setSalesRows(null); setSales(null); setReturnRecords([]);
    setSalesMeta(null); setReturnMeta(null); setDemo(false);
  }, []);

  const value = React.useMemo<ReportContextValue>(() => ({
    salesRows, sales, returnRecords, demo, salesMeta, returnMeta,
    hasData: !!sales || returnRecords.length > 0,
    loadReport, clearSales, clearReturns, clearAll, startDemo, exitDemo,
  }), [salesRows, sales, returnRecords, demo, salesMeta, returnMeta, loadReport, clearSales, clearReturns, clearAll, startDemo, exitDemo]);

  return <ReportContext.Provider value={value}>{children}</ReportContext.Provider>;
}

export function useReports(): ReportContextValue {
  const ctx = React.useContext(ReportContext);
  if (!ctx) throw new Error('useReports must be used within ReportProvider');
  return ctx;
}
