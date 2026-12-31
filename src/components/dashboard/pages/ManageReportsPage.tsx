import * as React from 'react';
import { FileSpreadsheet, RotateCcw, Upload, Trash2, Sparkles, Clock, Database } from 'lucide-react';
import { toast } from 'sonner';
import { ReportRequired, SectionTitle } from './shared';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useReports, type ReportMeta } from '@/context/ReportContext';
import { formatFileSize, formatDateDisplay, formatNumber } from '@/lib/format';

export function ManageReportsPage({ onUpload }: { onUpload: () => void }) {
  const { salesMeta, returnMeta, sales, returnRecords, demo, clearSales, clearReturns, clearAll, exitDemo } = useReports();
  const [confirmClear, setConfirmClear] = React.useState<'sales' | 'returns' | 'all' | null>(null);

  const hasAny = !!sales || returnRecords.length > 0;

  const doClear = () => {
    if (confirmClear === 'sales') { clearSales(); toast.success('Sales report cleared'); }
    else if (confirmClear === 'returns') { clearReturns(); toast.success('Return report cleared'); }
    else if (confirmClear === 'all') { clearAll(); toast.success('All reports cleared'); }
    setConfirmClear(null);
  };

  return (
    <div className="space-y-5">
      {demo && (
        <div className="flex flex-wrap items-center gap-3 rounded-card border border-info-line bg-info-soft px-4 py-3">
          <Sparkles className="h-4 w-4 shrink-0 text-info" aria-hidden="true" />
          <p className="min-w-0 flex-1 text-xs leading-relaxed text-ink">
            <strong className="font-medium">Demo mode is active.</strong> The dashboard is showing clearly labelled sample data.
            Upload your own report to replace it, or exit demo to start clean.
          </p>
          <Button variant="secondary" size="sm" onClick={() => { exitDemo(); toast.success('Demo data cleared'); }}>
            Exit demo
          </Button>
        </div>
      )}

      {!hasAny && <ReportRequired kind="sales" onUpload={onUpload} />}

      {hasAny && (
        <>
          <SectionTitle title="Loaded reports" description="Reports live in memory for this session only. Closing or refreshing the tab clears them." />
          <div className="grid gap-3 lg:grid-cols-2">
            {salesMeta && (
              <ReportCard
                meta={salesMeta}
                summary={`${sales ? formatNumber(sales.totalSkuCount) + ' SKUs · ' + formatNumber(sales.sortedDates.length) + ' days' : ''}`}
                onReplace={() => onUpload()}
                onClear={() => setConfirmClear('sales')}
              />
            )}
            {returnMeta && (
              <ReportCard
                meta={returnMeta}
                summary={`${formatNumber(returnRecords.length)} return records`}
                onReplace={() => onUpload()}
                onClear={() => setConfirmClear('returns')}
              />
            )}
            {!salesMeta && (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center px-6 py-8 text-center">
                  <FileSpreadsheet className="mb-3 h-7 w-7 text-ink-faint" aria-hidden="true" />
                  <h3 className="text-sm font-semibold text-ink">No Sales Report loaded</h3>
                  <p className="mt-1 text-xs text-ink-muted">Add it any time — both reports work together without double-counting leakage.</p>
                  <Button variant="outline" size="sm" className="mt-4 gap-1.5" onClick={() => onUpload()}>
                    <Upload className="h-3.5 w-3.5" /> Upload Sales Report
                  </Button>
                </CardContent>
              </Card>
            )}
            {!returnMeta && (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center px-6 py-8 text-center">
                  <RotateCcw className="mb-3 h-7 w-7 text-ink-faint" aria-hidden="true" />
                  <h3 className="text-sm font-semibold text-ink">No Return Report loaded</h3>
                  <p className="mt-1 text-xs text-ink-muted">Unlock RTO analysis, return reasons and refund exposure.</p>
                  <Button variant="outline" size="sm" className="mt-4 gap-1.5" onClick={() => onUpload()}>
                    <Upload className="h-3.5 w-3.5" /> Upload Return Report
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <Database className="h-4 w-4 text-ink-faint" aria-hidden="true" />
                Session data
              </CardTitle>
              <CardDescription>
                SellerMetric keeps reports in browser memory only. Nothing is written to storage, sent to a server, or kept after
                you close the tab. Only harmless interface preferences (theme, density) are stored locally.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap items-center gap-2">
              <Button variant="danger-ghost" size="sm" className="gap-1.5" onClick={() => setConfirmClear('all')}>
                <Trash2 className="h-3.5 w-3.5" /> Clear all reports
              </Button>
              <span className="text-xs text-ink-faint">This cannot be undone — you would need to re-upload the files.</span>
            </CardContent>
          </Card>
        </>
      )}

      <Dialog open={!!confirmClear} onOpenChange={(o) => { if (!o) setConfirmClear(null); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Clear {confirmClear === 'all' ? 'all reports' : confirmClear === 'sales' ? 'the sales report' : 'the return report'}?</DialogTitle>
            <DialogDescription>
              The loaded data will be removed from this session. Your original files are not affected. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setConfirmClear(null)}>Cancel</Button>
            <Button variant="danger" onClick={doClear}>Clear</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ReportCard({ meta, summary, onReplace, onClear }: { meta: ReportMeta; summary: string; onReplace: () => void; onClear: () => void }) {
  const isSales = meta.kind === 'sales';
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-control ${isSales ? 'bg-brand-soft' : 'bg-warning-soft'}`}>
              {isSales ? <FileSpreadsheet className="h-4.5 w-4.5 text-brand-500" aria-hidden="true" /> : <RotateCcw className="h-4.5 w-4.5 text-warning" aria-hidden="true" />}
            </span>
            <div className="min-w-0">
              <CardTitle className="truncate text-sm">{isSales ? 'Sales Report' : 'Return Report'}</CardTitle>
              <p className="truncate text-xs text-ink-faint" title={meta.filename}>{meta.filename}</p>
            </div>
          </div>
          <Badge tone={isSales ? 'brand' : 'warning'}>{meta.format}</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
          <div>
            <dt className="text-ink-faint">Records</dt>
            <dd className="tnum mt-0.5 font-medium text-ink">{formatNumber(meta.rows)}</dd>
          </div>
          <div>
            <dt className="text-ink-faint">File size</dt>
            <dd className="tnum mt-0.5 font-medium text-ink">{meta.sizeBytes > 0 ? formatFileSize(meta.sizeBytes) : 'Sample'}</dd>
          </div>
          <div>
            <dt className="text-ink-faint">Date range</dt>
            <dd className="mt-0.5 font-medium text-ink">
              {meta.dateFrom && meta.dateTo ? `${formatDateDisplay(meta.dateFrom)} – ${formatDateDisplay(meta.dateTo)}` : '—'}
            </dd>
          </div>
          <div>
            <dt className="text-ink-faint">Loaded</dt>
            <dd className="mt-0.5 flex items-center gap-1 font-medium text-ink">
              <Clock className="h-3 w-3 text-ink-faint" aria-hidden="true" />
              {formatDateDisplay(meta.loadedAt)}
            </dd>
          </div>
        </dl>
        <p className="tnum mt-2.5 rounded-control bg-canvas-deep px-2.5 py-1.5 text-xs text-ink-muted">{summary}</p>
        {meta.quality.warnings.length > 0 && (
          <details className="mt-2.5">
            <summary className="cursor-pointer text-[11px] font-medium text-warning">
              {meta.quality.warnings.length} data quality note{meta.quality.warnings.length > 1 ? 's' : ''}
            </summary>
            <ul className="mt-1.5 space-y-1 text-[11px] leading-relaxed text-ink-muted">
              {meta.quality.warnings.map((w, i) => <li key={i}>· {w}</li>)}
            </ul>
          </details>
        )}
        <div className="mt-3.5 flex gap-2">
          <Button variant="outline" size="sm" className="gap-1.5" onClick={onReplace}>
            <Upload className="h-3.5 w-3.5" /> Replace
          </Button>
          <Button variant="danger-ghost" size="sm" className="gap-1.5" onClick={onClear}>
            <Trash2 className="h-3.5 w-3.5" /> Clear
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
