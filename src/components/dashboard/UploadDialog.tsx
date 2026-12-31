import * as React from 'react';
import {
  UploadCloud, FileSpreadsheet, FileUp, CheckCircle2, AlertTriangle, XCircle,
  Loader2, ShieldCheck, Download, FileText,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/components/ui/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { getAcceptString, isFileSupported, getFileFormatLabel } from '@/lib/fileSupport';
import { formatFileSize } from '@/lib/format';
import {
  processReportFile, PROCESSING_STAGES, type ProcessedReport, type ProcessingStage, type DataQualitySummary,
} from '@/lib/reportProcessing';
import { useReports } from '@/context/ReportContext';
import { generateDemoSalesRows, generateDemoReturnRecords } from '@/lib/demoData';

const MAX_SIZE = 50 * 1024 * 1024;

type Phase = 'pick' | 'processing' | 'success' | 'error';

export function UploadDialog({
  open,
  onClose,
  expectedType,
}: {
  open: boolean;
  onClose: () => void;
  expectedType?: 'sales' | 'returns';
}) {
  const { loadReport } = useReports();
  const [phase, setPhase] = React.useState<Phase>('pick');
  const [stage, setStage] = React.useState<ProcessingStage>('idle');
  const [file, setFile] = React.useState<File | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<ProcessedReport | null>(null);
  const [dragOver, setDragOver] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (open) {
      setPhase('pick'); setStage('idle'); setFile(null); setError(null); setResult(null);
    }
  }, [open]);

  const handleFile = React.useCallback(async (f: File) => {
    if (!isFileSupported(f)) {
      setError(`Unsupported format "${getFileFormatLabel(f.name)}". Please choose a CSV, XLSX, XLS, or TSV report.`);
      setPhase('error');
      return;
    }
    if (f.size > MAX_SIZE) {
      setError(`This file is ${formatFileSize(f.size)}. The maximum supported size is 50 MB.`);
      setPhase('error');
      return;
    }
    setFile(f);
    setError(null);
    setPhase('processing');
    setStage('reading');
    try {
      const report = await processReportFile(f, setStage);
      setResult(report);
      setPhase('success');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to process this report. Check the file format and standard Flipkart headers.');
      setPhase('error');
    }
  }, []);

  const confirm = () => {
    if (result && file) {
      loadReport(result, file);
      toast.success(
        result.type === 'sales'
          ? `Sales report loaded — ${result.sales?.totalSkuCount ?? 0} SKUs analysed`
          : `Return report loaded — ${result.returns.length} return records`,
      );
      onClose();
    }
  };

  const stageIndex = PROCESSING_STAGES.findIndex(s => s.key === stage);
  const progressPct = phase === 'processing' ? ((stageIndex + 1) / PROCESSING_STAGES.length) * 100 : 0;

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o && phase !== 'processing') onClose(); }}>
      <DialogContent showClose={phase !== 'processing'} className="max-w-md" aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>
            {phase === 'success' ? 'Report ready' : phase === 'error' ? 'Could not read report' : 'Upload a Flipkart report'}
          </DialogTitle>
          <DialogDescription>
            {phase === 'pick' && (expectedType === 'sales'
              ? 'Upload your Flipkart Sales Report. It is parsed and calculated privately in this browser tab.'
              : expectedType === 'returns'
                ? 'Upload your Flipkart Return Report. It is parsed and calculated privately in this browser tab.'
                : 'Upload a Sales or Return report — SellerMetric detects the type automatically.')}
            {phase === 'processing' && `Processing ${file?.name ?? 'file'}…`}
            {phase === 'success' && 'Review the detected details, then open the dashboard.'}
            {phase === 'error' && 'Your previously loaded reports are unchanged.'}
          </DialogDescription>
        </DialogHeader>

        {phase === 'pick' && (
          <div className="space-y-4">
            <div
              onDragOver={e => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={e => {
                e.preventDefault(); setDragOver(false);
                const f = e.dataTransfer.files?.[0];
                if (f) void handleFile(f);
              }}
              onClick={() => inputRef.current?.click()}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); inputRef.current?.click(); } }}
              role="button"
              tabIndex={0}
              aria-label="Choose a report file or drag and drop it here"
              className={cn(
                'flex cursor-pointer flex-col items-center justify-center rounded-card border-2 border-dashed px-6 py-10 text-center transition-colors',
                dragOver ? 'border-brand-500 bg-brand-soft' : 'border-line-strong bg-canvas hover:border-brand-400 hover:bg-brand-soft/50',
              )}
            >
              <UploadCloud className={cn('mb-3 h-9 w-9', dragOver ? 'text-brand-500' : 'text-ink-faint')} aria-hidden="true" />
              <p className="text-sm font-medium text-ink">Drop your report here, or click to browse</p>
              <p className="mt-1 text-xs text-ink-muted">CSV, XLSX, XLS, TSV · up to 50 MB</p>
            </div>
            <input
              ref={inputRef}
              type="file"
              accept={getAcceptString()}
              className="hidden"
              onChange={e => {
                const f = e.target.files?.[0];
                if (f) void handleFile(f);
                e.target.value = '';
              }}
            />
            <div className="flex items-center gap-2 rounded-control bg-canvas-deep px-3 py-2 text-xs text-ink-muted">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-positive" aria-hidden="true" />
              Processed privately in your browser. Nothing is uploaded to a server.
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={() => downloadExample('sales')} className="gap-1.5 text-xs">
                <Download className="h-3 w-3" /> Example sales report
              </Button>
              <Button variant="outline" size="sm" onClick={() => downloadExample('returns')} className="gap-1.5 text-xs">
                <Download className="h-3 w-3" /> Example return report
              </Button>
            </div>
          </div>
        )}

        {phase === 'processing' && (
          <div className="space-y-4 py-2">
            <div className="flex items-center gap-3">
              <FileSpreadsheet className="h-8 w-8 shrink-0 text-brand-500" aria-hidden="true" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink">{file?.name}</p>
                <p className="tnum text-xs text-ink-faint">{file ? formatFileSize(file.size) : ''} · {file ? getFileFormatLabel(file.name) : ''}</p>
              </div>
              <Loader2 className="ml-auto h-4 w-4 animate-spin text-brand-500" aria-hidden="true" />
            </div>
            <Progress value={progressPct} aria-label="Processing progress" />
            <ol className="space-y-1.5" aria-label="Processing stages">
              {PROCESSING_STAGES.map((s, i) => {
                const done = i < stageIndex;
                const active = i === stageIndex;
                return (
                  <li key={s.key} className={cn('flex items-center gap-2 text-xs', done ? 'text-ink-muted' : active ? 'font-medium text-ink' : 'text-ink-faint')}>
                    {done
                      ? <CheckCircle2 className="h-3.5 w-3.5 text-positive" aria-hidden="true" />
                      : active
                        ? <Loader2 className="h-3.5 w-3.5 animate-spin text-brand-500" aria-hidden="true" />
                        : <span className="h-3.5 w-3.5 rounded-full border border-line-strong" aria-hidden="true" />}
                    {s.label}
                  </li>
                );
              })}
            </ol>
          </div>
        )}

        {phase === 'success' && result && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-positive" aria-hidden="true" />
              <span className="text-sm font-medium text-ink">
                {result.type === 'sales' ? 'Sales report detected' : 'Return report detected'}
              </span>
              <Badge tone={result.type === 'sales' ? 'brand' : 'warning'}>
                {result.type === 'sales' ? 'Sales' : 'Returns'}
              </Badge>
            </div>
            <QualitySummary quality={result.quality} result={result} />
            {result.quality.warnings.length > 0 && (
              <div className="space-y-1.5">
                {result.quality.warnings.map((w, i) => (
                  <div key={i} className="flex items-start gap-2 rounded-control border border-warning-line bg-warning-soft px-2.5 py-2 text-xs text-ink">
                    <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0 text-warning" aria-hidden="true" />
                    {w}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {phase === 'error' && (
          <div className="space-y-3">
            <div className="flex items-start gap-2 rounded-control border border-negative-line bg-negative-soft px-3 py-3 text-sm text-ink">
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-negative" aria-hidden="true" />
              <div>
                <p className="font-medium">This report could not be processed</p>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">{error}</p>
              </div>
            </div>
            <p className="text-xs text-ink-faint">
              Supported formats: CSV, XLSX, XLS, TSV. The file should be a standard Flipkart Seller Hub export with a header row.
            </p>
          </div>
        )}

        <DialogFooter>
          {phase === 'pick' && <Button variant="secondary" onClick={onClose}>Cancel</Button>}
          {phase === 'error' && (
            <>
              <Button variant="secondary" onClick={onClose}>Cancel</Button>
              <Button onClick={() => { setPhase('pick'); setError(null); }} className="gap-1.5">
                <FileUp className="h-3.5 w-3.5" /> Try another file
              </Button>
            </>
          )}
          {phase === 'success' && (
            <>
              <Button variant="secondary" onClick={() => { setPhase('pick'); setResult(null); }}>Upload different file</Button>
              <Button onClick={confirm} className="gap-1.5">
                <FileText className="h-3.5 w-3.5" /> Open dashboard
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function QualitySummary({ quality, result }: { quality: DataQualitySummary; result: ProcessedReport }) {
  const rows: [string, string][] = [
    ['Records detected', quality.rawRows.toLocaleString('en-IN')],
    ['Valid rows', quality.validRows.toLocaleString('en-IN')],
  ];
  if (result.type === 'sales' && result.sales) {
    rows.push(['SKUs found', result.sales.totalSkuCount.toLocaleString('en-IN')]);
    rows.push(['Days covered', result.sales.sortedDates.length.toLocaleString('en-IN')]);
    rows.push(['Total GMV', `₹${result.sales.totalGMV.toLocaleString('en-IN')}`]);
  } else if (result.type === 'returns') {
    rows.push(['Return records', result.returns.length.toLocaleString('en-IN')]);
    rows.push(['RTO records', result.returns.filter(r => r.returnType === 'RTO').length.toLocaleString('en-IN')]);
  }
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-control border border-line bg-canvas px-3 py-3 text-xs sm:grid-cols-3">
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt className="text-ink-faint">{k}</dt>
          <dd className="tnum mt-0.5 font-semibold text-ink">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Download a small example report generated in the browser. */
function downloadExample(kind: 'sales' | 'returns') {
  let csv = '';
  if (kind === 'sales') {
    const rows = generateDemoSalesRows(3, 42).slice(0, 40);
    const headers = ['SKU ID', 'Category', 'Order Date', 'Gross Units', 'GMV', 'Cancellation Units', 'Cancellation Amount', 'Return Units', 'Return Amount', 'Final Sale Units', 'Final Sale Amount'];
    csv = [headers.join(','), ...rows.map(r => headers.map(h => r[h as keyof typeof r] ?? '').join(','))].join('\n');
  } else {
    const records = generateDemoReturnRecords(7).slice(0, 30);
    const headers = ['SKU', 'Product', 'Total Price', 'Quantity', 'Return Requested Date', 'Return Type', 'Return Reason', 'Return Sub-reason', 'Return Status'];
    csv = [
      headers.join(','),
      ...records.map(r => [r.sku, r.product, r.price, r.quantity, r.requestDate?.toISOString().slice(0, 10) ?? '', r.returnType === 'RTO' ? 'Courier Return' : 'Customer Return', r.reason, r.subReason, r.status]
        .map(v => { const s = String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(',')),
    ].join('\n');
  }
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = kind === 'sales' ? 'example-flipkart-sales-report.csv' : 'example-flipkart-return-report.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  toast.success(`Example ${kind} report downloaded`);
}
