import * as React from 'react';
import { Truck, AlertTriangle } from 'lucide-react';
import { MetricCard } from '../MetricCard';
import { ChartCard } from '../ChartCard';
import { ReturnInsightCard } from '../InsightCard';
import { ReportRequired, SectionTitle } from './shared';
import { Card, CardContent } from '@/components/ui/card';

import { ReturnTypeChart, ReturnTrendChart, TopReturnSkusChart } from '@/components/charts/ReturnCharts';
import { useReports } from '@/context/ReportContext';
import { useFilters } from '@/context/FilterContext';
import { computeReturnMetrics } from '@/lib/returnProcessor';
import { formatINR, formatPct, formatNumber } from '@/lib/format';
import type { Chart as ChartJS } from 'chart.js';

export function RtoPage({ onUpload }: { onUpload: () => void }) {
  const { returnRecords } = useReports();
  const { filteredReturnRecords, returnFilters } = useFilters();
  const typeRef = React.useRef<ChartJS<'doughnut'> | null>(null);
  const trendRef = React.useRef<ChartJS<'line'> | null>(null);
  const skuRef = React.useRef<ChartJS<'bar'> | null>(null);

  const allMetrics = React.useMemo(
    () => computeReturnMetrics(filteredReturnRecords, { search: returnFilters.search, returnType: returnFilters.returnType }),
    [filteredReturnRecords, returnFilters.search, returnFilters.returnType],
  );
  const rtoMetrics = React.useMemo(
    () => computeReturnMetrics(filteredReturnRecords, { search: returnFilters.search, returnType: 'RTO' }),
    [filteredReturnRecords, returnFilters.search],
  );

  if (returnRecords.length === 0) return <ReportRequired kind="returns" onUpload={onUpload} />;

  const g = allMetrics.global;
  const rtoSkus = [...rtoMetrics.topSkus].sort((a, b) => b.rto - a.rto).slice(0, 10);
  const rtoRefund = rtoMetrics.global.totalRefund;

  return (
    <div className="space-y-5">
      <section aria-label="RTO KPIs">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <MetricCard label="RTO share of returns" value={formatPct(g.rtoRate, 1)} icon={Truck} metricKey="rto-share" tone={g.rtoRate > 40 ? 'warning' : 'default'} sub="RTO records ÷ all return records" />
          <MetricCard label="RTO records" value={formatNumber(g.rtoCount)} icon={Truck} sub={`${formatNumber(g.customerReturnCount)} customer returns`} />
          <MetricCard label="RTO refund exposure" value={formatINR(rtoRefund)} icon={Truck} tone="negative" sub="Price × quantity of courier returns" />
          <MetricCard label="Customer return share" value={formatPct(g.customerReturnRate, 1)} icon={Truck} metricKey="customer-return-share" sub="Post-delivery returns" />
        </div>
      </section>

      {rtoMetrics.insights.length > 0 && (
        <section aria-label="RTO insights">
          <div className="grid gap-3 lg:grid-cols-2">
            {rtoMetrics.insights.map((ins, i) => <ReturnInsightCard key={i} insight={ins} />)}
          </div>
        </section>
      )}

      <section className="grid gap-3 lg:grid-cols-2" aria-label="RTO charts">
        <ChartCard title="RTO vs customer returns" description="Share of loaded return records that are courier returns" chartRef={typeRef}>
          <ReturnTypeChart metrics={allMetrics} chartRef={typeRef} />
        </ChartCard>
        <ChartCard title="Return trend" description="All return records per request date" chartRef={trendRef}>
          <ReturnTrendChart metrics={allMetrics} chartRef={trendRef} />
        </ChartCard>
        <ChartCard title="SKUs driving RTO" description="Courier return records per SKU" className="lg:col-span-2" chartRef={skuRef}>
          <TopReturnSkusChart metrics={rtoMetrics} count={10} chartRef={skuRef} />
        </ChartCard>
      </section>

      <section aria-label="RTO by SKU">
        <SectionTitle title="RTO concentration by SKU" description="Courier return records per SKU — investigate concentrated products first" />
        <Card>
          <CardContent className="p-0">
            <div className="scroll-slim overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-line bg-canvas-deep text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
                    <th className="px-4 py-2.5">SKU</th>
                    <th className="px-4 py-2.5 text-right">RTO records</th>
                    <th className="px-4 py-2.5 text-right">Share of all RTO</th>
                    <th className="px-4 py-2.5 text-right">Total returns</th>
                    <th className="px-4 py-2.5 text-right">Refund exposure</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {rtoSkus.map(s => (
                    <tr key={s.sku} className="hover:bg-canvas-deep/60">
                      <td className="px-4 py-2.5">
                        <span className="block max-w-[220px] truncate font-medium text-ink" title={s.sku}>{s.sku}</span>
                        <span className="block max-w-[220px] truncate text-[11px] text-ink-faint" title={s.product}>{s.product}</span>
                      </td>
                      <td className="tnum px-4 py-2.5 text-right font-medium text-negative">{formatNumber(s.rto)}</td>
                      <td className="tnum px-4 py-2.5 text-right text-ink-muted">
                        {g.rtoCount > 0 ? formatPct((s.rto / g.rtoCount) * 100, 1) : '—'}
                      </td>
                      <td className="tnum px-4 py-2.5 text-right text-ink-muted">{formatNumber(s.returns)}</td>
                      <td className="tnum px-4 py-2.5 text-right text-ink">{formatINR(s.refund)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </section>

      <div className="flex items-start gap-2 rounded-card border border-line bg-surface px-4 py-3 text-xs leading-relaxed text-ink-muted shadow-card">
        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" aria-hidden="true" />
        <p>
          <strong className="font-medium text-ink">Use the right denominator:</strong> RTO share here is RTO records ÷ all loaded return
          records — it answers &ldquo;what portion of my observed returns are RTO?&rdquo;. It is not RTO ÷ shipped orders. SellerMetric
          classifies return records whose Return Type contains &ldquo;courier&rdquo; as RTO. Location, payment-method and carrier analysis
          require fields from other reports; do not infer them when they are absent.
        </p>
      </div>
    </div>
  );
}
