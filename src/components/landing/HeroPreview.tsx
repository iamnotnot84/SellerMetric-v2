import * as React from 'react';
import { DollarSign, ShoppingCart, Percent, RotateCcw, XCircle } from 'lucide-react';
import { RevenueTrendChart, LeakageChart } from '@/components/charts/SalesCharts';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { buildDemoDataset } from '@/lib/demoData';
import { formatINR, formatPct, formatNumber } from '@/lib/format';
import type { Chart as ChartJS } from 'chart.js';

/**
 * Hero dashboard preview — renders the REAL dashboard components with the
 * demo dataset. Clearly labelled as sample data; no fake connected-store
 * indicators or unsupported metrics.
 */
export function HeroPreview() {
  const demo = React.useMemo(() => buildDemoDataset(), []);
  const { sales } = demo;
  const trendRef = React.useRef<ChartJS<'line'> | null>(null);
  const leakRef = React.useRef<ChartJS<'doughnut'> | null>(null);

  return (
    <div className="relative">
      {/* Browser chrome */}
      <Card className="overflow-hidden shadow-raised">
        <div className="flex items-center gap-2 border-b border-line bg-canvas-deep px-4 py-2.5">
          <span className="flex gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
            <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
            <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
          </span>
          <div className="mx-auto flex items-center gap-1.5 rounded-md bg-surface px-3 py-1 text-[10px] text-ink-faint">
            <span className="h-1.5 w-1.5 rounded-full bg-positive" aria-hidden="true" />
            sellermetric.vercel.app
          </div>
          <Badge tone="info" className="text-[10px]">Sample data</Badge>
        </div>

        {/* Mini dashboard */}
        <div className="bg-canvas p-3 sm:p-4">
          {/* KPI row */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <MiniKpi label="Total GMV" value={formatINR(sales.totalGMV)} icon={DollarSign} />
            <MiniKpi label="Final Sale" value={formatINR(sales.totalFinalAmt)} icon={ShoppingCart} tone="positive" />
            <MiniKpi label="Net Realization" value={formatPct(sales.netRealization, 1)} icon={Percent} tone={sales.netRealization >= 85 ? 'positive' : 'warning'} />
            <MiniKpi label="Return Rate" value={formatPct(sales.returnRate, 1)} icon={RotateCcw} tone="warning" />
          </div>

          {/* Charts */}
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            <Card className="p-3 sm:col-span-2">
              <p className="mb-2 text-[11px] font-semibold text-ink">Revenue trend</p>
              <div className="h-28 sm:h-32">
                <RevenueTrendChart data={sales} chartRef={trendRef} />
              </div>
            </Card>
            <Card className="p-3">
              <p className="mb-2 text-[11px] font-semibold text-ink">Where revenue goes</p>
              <div className="h-28 sm:h-32">
                <LeakageChart data={sales} chartRef={leakRef} />
              </div>
            </Card>
          </div>

          {/* Footer strip */}
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-md bg-surface px-3 py-2 text-[10px] text-ink-muted">
            <span className="tnum"><strong className="text-ink">{formatNumber(sales.totalSkuCount)}</strong> SKUs</span>
            <span className="tnum"><strong className="text-ink">{formatNumber(sales.sortedDates.length)}</strong> days</span>
            <span className="tnum"><strong className="text-ink">{formatNumber(sales.totalGrossUnits)}</strong> gross units</span>
            <span className="tnum"><strong className="text-ink">{formatINR(sales.totalReturnAmt)}</strong> return amount</span>
            <span className="ml-auto flex items-center gap-1 text-ink-faint"><XCircle className="h-3 w-3" aria-hidden="true" /> Illustrative figures</span>
          </div>
        </div>
      </Card>
    </div>
  );
}

function MiniKpi({ label, value, icon: Icon, tone = 'default' }: { label: string; value: string; icon: React.ElementType; tone?: 'default' | 'positive' | 'warning' }) {
  const toneClass = { default: 'text-ink', positive: 'text-positive', warning: 'text-warning' }[tone];
  return (
    <div className="rounded-md border border-line bg-surface px-2.5 py-2">
      <div className="flex items-center justify-between gap-1">
        <span className="truncate text-[9px] font-medium uppercase tracking-wide text-ink-faint">{label}</span>
        <Icon className="h-3 w-3 shrink-0 text-ink-faint" aria-hidden="true" />
      </div>
      <p className={`tnum mt-0.5 truncate text-[15px] font-semibold ${toneClass}`}>{value}</p>
    </div>
  );
}
