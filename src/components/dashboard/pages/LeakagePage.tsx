import * as React from 'react';
import { TrendingDown, Scale, AlertTriangle } from 'lucide-react';
import { ChartCard } from '../ChartCard';
import { MetricCard } from '../MetricCard';
import { SalesFilterBar } from '../FilterBar';
import { ReportRequired, SectionTitle } from './shared';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { RevenueWaterfallChart, LeakageChart, CategoryRevenueChart } from '@/components/charts/SalesCharts';
import { useReports } from '@/context/ReportContext';
import { useFilters } from '@/context/FilterContext';
import { pct } from '@/lib/processData';
import { formatINR, formatPct, formatNumber } from '@/lib/format';
import type { Chart as ChartJS } from 'chart.js';

export function LeakagePage({ onUpload }: { onUpload: () => void }) {
  const { sales } = useReports();
  const { filteredSales } = useFilters();
  const wfRef = React.useRef<ChartJS<'bar'> | null>(null);
  const leakRef = React.useRef<ChartJS<'doughnut'> | null>(null);
  const catRef = React.useRef<ChartJS<'bar'> | null>(null);

  const data = filteredSales;
  if (!sales) return <ReportRequired kind="sales" onUpload={onUpload} />;
  if (!data) return null;

  // Reconciliation: GMV − cancellations − returns vs reported final amount.
  // The engine uses the reported Final Sale Amount directly; any difference is
  // surfaced here, never forced to reconcile.
  const expectedFinal = data.totalGMV - data.totalCancelAmt - data.totalReturnAmt;
  const reconciliationDiff = data.totalFinalAmt - expectedFinal;
  const gap = data.totalGMV - data.totalFinalAmt;
  const gapPct = data.totalGMV > 0 ? (gap / data.totalGMV) * 100 : 0;

  const topLeakCats = Object.entries(data.categories)
    .map(([cat, c]) => ({ cat, leak: c.ra + c.ca, ra: c.ra, ca: c.ca, fa: c.fa, gmv: c.gmv, gu: c.gu, ru: c.ru, cu: c.cu }))
    .sort((a, b) => b.leak - a.leak)
    .slice(0, 6);

  const topLeakSkus = data.sortedSkuKeys
    .map(sku => ({ sku, ...data.skus[sku], leak: data.skus[sku].ra + data.skus[sku].ca }))
    .sort((a, b) => b.leak - a.leak)
    .slice(0, 8);

  return (
    <div className="space-y-5">
      <SalesFilterBar categories={Object.keys(data.categories)} />

      {/* KPI strip */}
      <section aria-label="Leakage KPIs">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <MetricCard label="Reported GMV" value={formatINR(data.totalGMV)} metricKey="gmv" />
          <MetricCard label="Lost to returns" value={formatINR(data.totalReturnAmt)} metricKey="return-rate" tone="warning" sub={`${formatPct(pct(data.totalReturnAmt, data.totalGMV), 1)} of GMV`} />
          <MetricCard label="Lost to cancellations" value={formatINR(data.totalCancelAmt)} metricKey="cancel-rate" tone="negative" sub={`${formatPct(pct(data.totalCancelAmt, data.totalGMV), 1)} of GMV`} />
          <MetricCard label="Final sale amount" value={formatINR(data.totalFinalAmt)} metricKey="final-amount" tone="positive" />
        </div>
      </section>

      {/* Waterfall + composition */}
      <section className="grid gap-3 lg:grid-cols-2" aria-label="Revenue breakdown">
        <ChartCard title="Revenue waterfall" description="GMV reduced by cancellations and returns to reach final sales" chartRef={wfRef}>
          <RevenueWaterfallChart data={data} chartRef={wfRef} />
        </ChartCard>
        <ChartCard title="Leakage composition" description="How reported GMV is distributed" chartRef={leakRef}>
          <LeakageChart data={data} chartRef={leakRef} />
        </ChartCard>
      </section>

      {/* Reconciliation */}
      <section aria-label="Reconciliation">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Scale className="h-4 w-4 text-brand-500" aria-hidden="true" />
              Reconciliation check
            </CardTitle>
            <CardDescription>
              Reported values are used exactly as exported. If GMV − cancellations − returns does not equal the reported Final Sale
              Amount, the difference is shown here — SellerMetric never adjusts source values to force a chart to balance.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
              <div className="flex items-baseline justify-between gap-4 border-b border-line py-1.5">
                <dt className="text-ink-muted">GMV − cancellations − returns</dt>
                <dd className="tnum font-medium text-ink">{formatINR(expectedFinal)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-b border-line py-1.5">
                <dt className="text-ink-muted">Reported Final Sale Amount</dt>
                <dd className="tnum font-medium text-ink">{formatINR(data.totalFinalAmt)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-b border-line py-1.5">
                <dt className="text-ink-muted">Difference</dt>
                <dd className={`tnum font-semibold ${Math.abs(reconciliationDiff) < 1 ? 'text-positive' : 'text-warning'}`}>
                  {formatINR(reconciliationDiff)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-b border-line py-1.5">
                <dt className="text-ink-muted">Visible realization gap (GMV − final)</dt>
                <dd className="tnum font-medium text-ink">{formatINR(gap)} <span className="text-ink-faint">({gapPct.toFixed(1)}%)</span></dd>
              </div>
            </dl>
            {Math.abs(reconciliationDiff) >= 1 && (
              <div className="mt-3 flex items-start gap-2 rounded-control border border-warning-line bg-warning-soft px-3 py-2.5 text-xs leading-relaxed text-ink">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" aria-hidden="true" />
                <p>
                  The report does not balance exactly. Differences can reflect the export&rsquo;s own definitions, timing, or
                  adjustments. Use the report documentation and settlement data before treating the difference as recoverable money.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      {/* Leakage attribution */}
      <section className="grid gap-3 lg:grid-cols-2" aria-label="Leakage attribution">
        <ChartCard title="Leakage by category" description="Final sale amount per category, with leakage context below" chartRef={catRef}>
          <CategoryRevenueChart data={data} chartRef={catRef} />
        </ChartCard>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingDown className="h-4 w-4 text-negative" aria-hidden="true" />
              Largest leakage contributors
            </CardTitle>
            <CardDescription>Return + cancellation amount, ranked. Large absolute leakage and high percentage leakage answer different questions.</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <ul className="divide-y divide-line">
              {topLeakSkus.map((s, i) => {
                const leakPct = s.gmv > 0 ? (s.leak / s.gmv) * 100 : 0;
                return (
                  <li key={s.sku} className="flex items-center gap-3 px-4 py-2.5">
                    <span className="tnum w-5 shrink-0 text-xs text-ink-faint">{i + 1}</span>
                    <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-ink" title={s.sku}>{s.sku}</span>
                    <span className="tnum shrink-0 text-[13px] text-ink">{formatINR(s.leak)}</span>
                    <Badge tone={leakPct > 25 ? 'negative' : leakPct > 15 ? 'warning' : 'neutral'} className="tnum w-16 justify-center">
                      {leakPct.toFixed(1)}%
                    </Badge>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>
      </section>

      {/* Category leakage table */}
      <section aria-label="Category leakage table">
        <SectionTitle title="Leakage by category" description="Where returns and cancellations remove the most reported GMV" />
        <Card>
          <CardContent className="p-0">
            <div className="scroll-slim overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-line bg-canvas-deep text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
                    <th className="px-4 py-2.5">Category</th>
                    <th className="px-4 py-2.5 text-right">Return amount</th>
                    <th className="px-4 py-2.5 text-right">Cancel amount</th>
                    <th className="px-4 py-2.5 text-right">Total leakage</th>
                    <th className="px-4 py-2.5 text-right">Leakage % of GMV</th>
                    <th className="px-4 py-2.5 text-right">Final amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {topLeakCats.map(c => (
                    <tr key={c.cat} className="hover:bg-canvas-deep/60">
                      <td className="px-4 py-2.5 font-medium text-ink">{c.cat}</td>
                      <td className="tnum px-4 py-2.5 text-right text-warning">{formatINR(c.ra)}</td>
                      <td className="tnum px-4 py-2.5 text-right text-negative">{formatINR(c.ca)}</td>
                      <td className="tnum px-4 py-2.5 text-right font-medium text-ink">{formatINR(c.leak)}</td>
                      <td className="tnum px-4 py-2.5 text-right text-ink-muted">{formatPct(pct(c.leak, c.gmv || 1), 1)}</td>
                      <td className="tnum px-4 py-2.5 text-right text-ink">{formatINR(c.fa)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </section>

      <div className="rounded-card border border-line bg-surface px-4 py-3 text-xs leading-relaxed text-ink-muted shadow-card">
        <strong className="font-medium text-ink">Scope:</strong> revenue leakage here describes the part of reported GMV removed by
        cancellations and returns before the Final Sale Amount is reached. It is a focused sales-report view — not profit, not
        settlement reconciliation, and not a guarantee of recoverable money. {formatNumber(data.totalSkuCount)} SKUs and{' '}
        {formatNumber(data.sortedDates.length)} dates are included in the current view.
      </div>
    </div>
  );
}
