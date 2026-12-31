import * as React from 'react';
import { DollarSign, TrendingUp, TrendingDown, Package, RotateCcw, XCircle, AlertTriangle, ShoppingCart, Percent } from 'lucide-react';
import { MetricCard } from '../MetricCard';
import { ChartCard } from '../ChartCard';
import { InsightCard } from '../InsightCard';
import { ReportRequired, SectionTitle } from './shared';
import { RevenueTrendChart, LeakageChart, TopSkusChart } from '@/components/charts/SalesCharts';
import { ReturnTypeChart } from '@/components/charts/ReturnCharts';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useReports } from '@/context/ReportContext';
import { useFilters } from '@/context/FilterContext';
import { computeReturnMetrics } from '@/lib/returnProcessor';
import { generateSalesInsights } from '@/lib/insights';
import { formatINR, formatPct, formatNumber } from '@/lib/format';
import type { Chart as ChartJS } from 'chart.js';

export function OverviewPage({ onUpload, onNavigate }: { onUpload: () => void; onNavigate: (p: string) => void }) {
  const { sales, returnRecords } = useReports();
  const { filteredSales, filteredReturnRecords, returnFilters } = useFilters();

  const returnMetrics = React.useMemo(
    () => computeReturnMetrics(filteredReturnRecords, { search: returnFilters.search, returnType: returnFilters.returnType }),
    [filteredReturnRecords, returnFilters.search, returnFilters.returnType],
  );

  const insights = React.useMemo(() => (filteredSales ? generateSalesInsights(filteredSales) : []), [filteredSales]);
  const topInsights = insights.slice(0, 3);

  const trendRef = React.useRef<ChartJS<'line'> | null>(null);
  const leakRef = React.useRef<ChartJS<'doughnut'> | null>(null);
  const skuRef = React.useRef<ChartJS<'bar'> | null>(null);
  const rtoRef = React.useRef<ChartJS<'doughnut'> | null>(null);

  if (!sales && returnRecords.length === 0) {
    return <ReportRequired kind="sales" onUpload={onUpload} />;
  }

  return (
    <div className="space-y-5">
      {/* Primary KPIs */}
      {filteredSales && (
        <section aria-label="Primary financial KPIs">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <MetricCard label="Total GMV" value={formatINR(filteredSales.totalGMV)} icon={DollarSign} metricKey="gmv" sub="Gross merchandise value" />
            <MetricCard label="Final Sale Amount" value={formatINR(filteredSales.totalFinalAmt)} icon={ShoppingCart} metricKey="final-amount" sub="Realized revenue" tone="positive" />
            <MetricCard label="Net Realization" value={formatPct(filteredSales.netRealization, 1)} icon={Percent} metricKey="net-realization" sub="Of GMV realized" tone={filteredSales.netRealization >= 85 ? 'positive' : 'warning'} />
            <MetricCard label="Revenue Leakage" value={formatINR(filteredSales.totalGMV - filteredSales.totalFinalAmt)} icon={TrendingDown} metricKey="revenue-leakage" sub="GMV − final sales" tone="negative" />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <MetricCard label="Gross Units" value={formatNumber(filteredSales.totalGrossUnits)} icon={Package} metricKey="gross-units" />
            <MetricCard label="Final Sale Units" value={formatNumber(filteredSales.totalFinalUnits)} icon={Package} metricKey="final-units" />
            <MetricCard label="Return Rate" value={formatPct(filteredSales.returnRate, 1)} icon={RotateCcw} metricKey="return-rate" sub={`${formatNumber(filteredSales.totalReturnUnits)} units`} tone={filteredSales.returnRate > 10 ? 'warning' : 'default'} />
            <MetricCard label="Cancellation Rate" value={formatPct(filteredSales.cancelRate, 1)} icon={XCircle} metricKey="cancel-rate" sub={`${formatNumber(filteredSales.totalCancelUnits)} units`} tone={filteredSales.cancelRate > 5 ? 'warning' : 'default'} />
          </div>
        </section>
      )}

      {/* Trends + leakage */}
      <section className="grid gap-3 lg:grid-cols-3" aria-label="Revenue trends and breakdown">
        {filteredSales && (
          <>
            <ChartCard title="Revenue trend" description="Daily final sale amount from your Sales Report" className="lg:col-span-2" chartRef={trendRef}>
              <RevenueTrendChart data={filteredSales} chartRef={trendRef} />
            </ChartCard>
            <ChartCard title="Where revenue goes" description="Reported GMV split into final sales, returns and cancellations" chartRef={leakRef}>
              <LeakageChart data={filteredSales} chartRef={leakRef} />
            </ChartCard>
          </>
        )}
        {returnMetrics.global.totalReturns > 0 && (
          <ChartCard title="RTO vs customer returns" description="Share of loaded return records that are courier returns (RTO)" chartRef={rtoRef}>
            <ReturnTypeChart metrics={returnMetrics} chartRef={rtoRef} />
          </ChartCard>
        )}
      </section>

      {/* Priority insights */}
      {(topInsights.length > 0 || returnMetrics.insights.length > 0) && (
        <section aria-label="Priority insights">
          <SectionTitle
            title="What needs attention"
            description="Rule-based analysis of your loaded reports"
            actions={
              <Button variant="ghost" size="sm" onClick={() => onNavigate('insights')} className="gap-1 text-xs">
                All insights
              </Button>
            }
          />
          <div className="grid gap-3 lg:grid-cols-2">
            {topInsights.map(ins => (
              <InsightCard key={ins.id} insight={ins} onNavigate={(t) => onNavigate(t)} />
            ))}
            {returnMetrics.insights.slice(0, Math.max(0, 3 - topInsights.length)).map((ins, i) => (
              <div key={i} className="print-surface rounded-card border border-line border-l-[3px] border-l-warning bg-surface p-4 shadow-card">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
                  <p className="text-xs leading-relaxed text-ink">{ins.text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Top SKUs + category */}
      {filteredSales && (
        <section className="grid gap-3 lg:grid-cols-2" aria-label="Product performance">
          <ChartCard title="Top SKUs by revenue" description="Ranked by final sale amount" chartRef={skuRef}>
            <TopSkusChart data={filteredSales} count={8} chartRef={skuRef} />
          </ChartCard>
          <Card>
            <CardContent className="p-0">
              <div className="flex items-center justify-between border-b border-line px-4 py-3">
                <h3 className="text-sm font-semibold text-ink">Category performance</h3>
                <Button variant="ghost" size="sm" className="text-xs" onClick={() => onNavigate('category')}>View all</Button>
              </div>
              <ul className="divide-y divide-line">
                {Object.entries(filteredSales.categories)
                  .sort((a, b) => b[1].fa - a[1].fa)
                  .slice(0, 6)
                  .map(([cat, c]) => {
                    const share = filteredSales.totalFinalAmt > 0 ? (c.fa / filteredSales.totalFinalAmt) * 100 : 0;
                    return (
                      <li key={cat} className="flex items-center gap-3 px-4 py-2.5">
                        <span className="min-w-0 flex-1 truncate text-[13px] text-ink" title={cat}>{cat}</span>
                        <span className="tnum text-[13px] font-medium text-ink">{formatINR(c.fa)}</span>
                        <Badge tone="neutral" className="tnum w-14 justify-center">{share.toFixed(1)}%</Badge>
                      </li>
                    );
                  })}
              </ul>
            </CardContent>
          </Card>
        </section>
      )}

      {/* Return summary strip */}
      {returnMetrics.global.totalReturns > 0 && (
        <section aria-label="Return summary">
          <SectionTitle title="Return snapshot" description="From your loaded Return Report" />
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <MetricCard label="Return records" value={formatNumber(returnMetrics.global.totalReturns)} icon={RotateCcw} metricKey="total-returns" />
            <MetricCard label="Refund leakage" value={formatINR(returnMetrics.global.totalRefund)} icon={TrendingUp} metricKey="refund-leakage" tone="negative" />
            <MetricCard label="RTO share" value={formatPct(returnMetrics.global.rtoRate, 1)} icon={AlertTriangle} metricKey="rto-share" tone={returnMetrics.global.rtoRate > 40 ? 'warning' : 'default'} sub={`${returnMetrics.global.rtoCount} courier returns`} />
            <MetricCard label="Top return reason" value={<span className="text-base">{returnMetrics.global.topReason}</span>} icon={RotateCcw} sub={returnMetrics.topReasons[0] ? `${returnMetrics.topReasons[0].count} records` : undefined} />
          </div>
        </section>
      )}
    </div>
  );
}
