import * as React from 'react';
import { Download, FileSpreadsheet, FileText, Printer, FileType, ChevronDown } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useReports } from '@/context/ReportContext';
import { useFilters } from '@/context/FilterContext';
import {
  exportSalesSummaryCsv, exportSkuTableCsv, exportCategoryTableCsv, exportDailyTableCsv,
  exportReturnsCsv, exportExcelWorkbook, exportExecutiveSummaryPdf,
} from '@/lib/export';

export function ExportMenu({ compact = false }: { compact?: boolean }) {
  const { sales, returnRecords, salesMeta, returnMeta } = useReports();
  const { scopeLabel, filterDescription } = useFilters();
  const [busy, setBusy] = React.useState(false);

  const ctx = {
    scope: scopeLabel,
    filters: filterDescription,
  };

  const run = async (fn: () => void | Promise<void>, label: string) => {
    setBusy(true);
    try {
      await fn();
      toast.success(`${label} exported`);
    } catch (e) {
      toast.error(`Export failed: ${e instanceof Error ? e.message : 'unknown error'}`);
    } finally {
      setBusy(false);
    }
  };

  const hasSales = !!sales;
  const hasReturns = returnRecords.length > 0;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary" size="sm" className="gap-1.5" disabled={busy} aria-label="Export reports">
          <Download className="h-3.5 w-3.5" />
          {!compact && <span>Export</span>}
          <ChevronDown className="h-3 w-3 text-ink-faint" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel>Spreadsheet</DropdownMenuLabel>
        <DropdownMenuItem disabled={!hasSales} onSelect={() => run(() => exportSalesSummaryCsv(sales!, ctx), 'Sales summary CSV')}>
          <FileText className="h-3.5 w-3.5" /> Sales summary (CSV)
        </DropdownMenuItem>
        <DropdownMenuItem disabled={!hasSales} onSelect={() => run(() => exportSkuTableCsv(sales!, ctx), 'SKU table CSV')}>
          <FileText className="h-3.5 w-3.5" /> SKU performance (CSV)
        </DropdownMenuItem>
        <DropdownMenuItem disabled={!hasSales} onSelect={() => run(() => exportCategoryTableCsv(sales!, ctx), 'Category table CSV')}>
          <FileText className="h-3.5 w-3.5" /> Category performance (CSV)
        </DropdownMenuItem>
        <DropdownMenuItem disabled={!hasSales} onSelect={() => run(() => exportDailyTableCsv(sales!, ctx), 'Daily table CSV')}>
          <FileText className="h-3.5 w-3.5" /> Daily performance (CSV)
        </DropdownMenuItem>
        <DropdownMenuItem disabled={!hasReturns} onSelect={() => run(() => exportReturnsCsv(returnRecords, ctx), 'Return records CSV')}>
          <FileText className="h-3.5 w-3.5" /> Return records (CSV)
        </DropdownMenuItem>
        <DropdownMenuItem disabled={!hasSales && !hasReturns} onSelect={() => run(() => exportExcelWorkbook(sales, returnRecords, ctx), 'Excel workbook')}>
          <FileSpreadsheet className="h-3.5 w-3.5" /> Excel workbook (all sheets)
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Documents</DropdownMenuLabel>
        <DropdownMenuItem disabled={!hasSales && !hasReturns} onSelect={() => run(() => exportExecutiveSummaryPdf(sales, returnRecords, ctx), 'Executive summary PDF')}>
          <FileType className="h-3.5 w-3.5" /> Executive summary (PDF)
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => { window.print(); }}>
          <Printer className="h-3.5 w-3.5" /> Print / save as PDF
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <p className="px-2.5 py-1.5 text-[11px] leading-relaxed text-ink-faint">
          Exports include the active scope{filterDescription !== 'None' ? ' and filters' : ''}. Generated locally — nothing leaves your browser.
          {salesMeta || returnMeta ? '' : ' Load a report to enable data exports.'}
        </p>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
