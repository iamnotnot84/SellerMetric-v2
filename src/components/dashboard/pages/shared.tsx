import * as React from 'react';
import { Upload, FileSpreadsheet, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/feedback';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/misc';

/** Shown when a page needs a report that is not loaded. */
export function ReportRequired({
  kind,
  onUpload,
}: {
  kind: 'sales' | 'returns';
  onUpload: () => void;
}) {
  const isSales = kind === 'sales';
  return (
    <EmptyState
      icon={isSales ? FileSpreadsheet : RotateCcw}
      title={isSales ? 'No Sales Report loaded' : 'No Return Report loaded'}
      description={
        isSales
          ? 'Upload your Flipkart Sales Report (CSV, XLSX, XLS or TSV) to unlock this analysis. You can upload a Return Report independently as well.'
          : 'Upload your Flipkart Return Report to analyse RTO, customer returns, refund exposure and return reasons.'
      }
      action={
        <Button onClick={onUpload} className="gap-2">
          <Upload className="h-4 w-4" />
          Upload {isSales ? 'Sales' : 'Return'} Report
        </Button>
      }
    />
  );
}

export function DashboardLoading() {
  return (
    <div className="space-y-4" aria-label="Loading dashboard" role="status">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-[104px]" />)}
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <Skeleton className="h-72" />
        <Skeleton className="h-72" />
      </div>
      <Skeleton className="h-64" />
    </div>
  );
}

/** Consistent section heading inside dashboard pages. */
export function SectionTitle({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
      <div>
        <h2 className="text-sm font-semibold text-ink">{title}</h2>
        {description && <p className="mt-0.5 text-xs text-ink-muted">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

/** Small stat tile used inside analysis panels. */
export function StatTile({ label, value, sub, tone = 'default' }: { label: string; value: string; sub?: string; tone?: 'default' | 'positive' | 'negative' | 'warning' }) {
  const toneClass = {
    default: 'text-ink',
    positive: 'text-positive',
    negative: 'text-negative',
    warning: 'text-warning',
  }[tone];
  return (
    <Card>
      <CardContent className="p-3.5">
        <p className="text-[11px] font-medium text-ink-muted">{label}</p>
        <p className={`tnum mt-1 text-lg font-semibold ${toneClass}`}>{value}</p>
        {sub && <p className="mt-0.5 text-[11px] text-ink-faint">{sub}</p>}
      </CardContent>
    </Card>
  );
}
