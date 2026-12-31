import * as React from 'react';
import { MessageSquareWarning } from 'lucide-react';
import { MetricCard } from '../MetricCard';
import { ChartCard } from '../ChartCard';
import { ReturnInsightCard } from '../InsightCard';
import { ReportRequired, SectionTitle } from './shared';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ReasonChart } from '@/components/charts/ReturnCharts';
import { useReports } from '@/context/ReportContext';
import { useFilters } from '@/context/FilterContext';
import { computeReturnMetrics } from '@/lib/returnProcessor';
import { formatINR, formatPct, formatNumber } from '@/lib/format';
import type { Chart as ChartJS } from 'chart.js';

export function ReasonsPage({ onUpload }: { onUpload: () => void }) {
  const { returnRecords } = useReports();
  const { filteredReturnRecords, returnFilters } = useFilters();
  const reasonRef = React.useRef<ChartJS<'bar'> | null>(null);

  const metrics = React.useMemo(
    () => computeReturnMetrics(filteredReturnRecords, { search: returnFilters.search, returnType: returnFilters.returnType }),
    [filteredReturnRecords, returnFilters.search, returnFilters.returnType],
  );

  if (returnRecords.length === 0) return <ReportRequired kind="returns" onUpload={onUpload} />;

  const g = metrics.global;
  const total = g.totalReturns || 1;

  // Sub-reason aggregation (new view over the same records; counts only).
  const subReasonMap = new Map<string, { count: number; parent: string; refund: number }>();
  for (const r of filteredReturnRecords) {
    if (!r.subReason) continue;
    const key = `${r.reason}||${r.subReason}`;
    const cur = subReasonMap.get(key) ?? { count: 0, parent: r.reason, refund: 0 };
    cur.count += 1;
    cur.refund += r.refundAmount;
    subReasonMap.set(key, cur);
  }
  const subReasons = [...subReasonMap.entries()]
    .map(([key, v]) => ({ sub: key.split('||')[1], ...v }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 12);

  // Reason × SKU cross-tab for the top reasons.
  const reasonSkuMap = new Map<string, Map<string, number>>();
  for (const r of filteredReturnRecords) {
    if (!reasonSkuMap.has(r.reason)) reasonSkuMap.set(r.reason, new Map());
    const m = reasonSkuMap.get(r.reason)!;
    m.set(r.sku, (m.get(r.sku) ?? 0) + 1);
  }

  return (
    <div className="space-y-5">
      <section aria-label="Reason KPIs">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <MetricCard label="Distinct reasons" value={formatNumber(metrics.topReasons.length)} icon={MessageSquareWarning} sub="Across loaded return records" />
          <MetricCard label="Leading reason" value={<span className="text-base leading-snug">{g.topReason}</span>} icon={MessageSquareWarning} sub={metrics.topReasons[0] ? `${formatPct((metrics.topReasons[0].count / total) * 100, 1)} of all returns` : undefined} />
          <MetricCard label="Top 3 reason share" value={formatPct(((metrics.topReasons[0]?.count ?? 0) + (metrics.topReasons[1]?.count ?? 0) + (metrics.topReasons[2]?.count ?? 0)) / total * 100, 1)} icon={MessageSquareWarning} sub="Concentration of return causes" />
          <MetricCard label="Return records" value={formatNumber(g.totalReturns)} icon={MessageSquareWarning} metricKey="total-returns" />
        </div>
      </section>

      {metrics.insights.length > 0 && (
        <section aria-label="Reason insights">
          <div className="grid gap-3 lg:grid-cols-2">
            {metrics.insights.map((ins, i) => <ReturnInsightCard key={i} insight={ins} />)}
          </div>
        </section>
      )}

      <section aria-label="Reason chart">
        <ChartCard title="Return reasons" description="Records grouped by Return Reason, ranked" chartRef={reasonRef}>
          <ReasonChart metrics={metrics} count={10} chartRef={reasonRef} />
        </ChartCard>
      </section>

      <section className="grid gap-3 lg:grid-cols-2" aria-label="Reason tables">
        <Card>
          <CardContent className="p-0">
            <div className="border-b border-line px-4 py-3">
              <h3 className="text-sm font-semibold text-ink">Reasons ranked</h3>
              <p className="text-[11px] text-ink-faint">Count and share of all loaded return records</p>
            </div>
            <ul className="max-h-[420px] divide-y divide-line overflow-y-auto scroll-slim">
              {metrics.topReasons.map((r, i) => {
                const share = (r.count / total) * 100;
                const skus = reasonSkuMap.get(r.reason);
                const topSku = skus ? [...skus.entries()].sort((a, b) => b[1] - a[1])[0] : undefined;
                return (
                  <li key={r.reason} className="px-4 py-2.5">
                    <div className="flex items-center gap-3">
                      <span className="tnum w-5 shrink-0 text-xs text-ink-faint">{i + 1}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-medium text-ink" title={r.reason}>{r.reason}</span>
                        {topSku && (
                          <span className="block truncate text-[11px] text-ink-faint">
                            Most affected: {topSku[0]} ({topSku[1]} records)
                          </span>
                        )}
                      </span>
                      <div className="hidden w-24 sm:block">
                        <div className="h-1.5 overflow-hidden rounded-full bg-canvas-deep">
                          <div className="h-full rounded-full bg-warning" style={{ width: `${share}%` }} />
                        </div>
                      </div>
                      <span className="tnum w-12 shrink-0 text-right text-[13px] font-medium text-ink">{formatNumber(r.count)}</span>
                      <span className="tnum w-14 shrink-0 text-right text-xs text-ink-muted">{share.toFixed(1)}%</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-0">
            <div className="border-b border-line px-4 py-3">
              <h3 className="text-sm font-semibold text-ink">Sub-reasons</h3>
              <p className="text-[11px] text-ink-faint">Return Sub-reason detail from the report, where present</p>
            </div>
            {subReasons.length === 0 ? (
              <p className="px-4 py-8 text-center text-xs text-ink-faint">No sub-reason data in the loaded report.</p>
            ) : (
              <ul className="max-h-[420px] divide-y divide-line overflow-y-auto scroll-slim">
                {subReasons.map(s => (
                  <li key={`${s.parent}-${s.sub}`} className="flex items-center gap-3 px-4 py-2.5">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] text-ink" title={s.sub}>{s.sub}</span>
                      <span className="block truncate text-[11px] text-ink-faint">{s.parent}</span>
                    </span>
                    <span className="tnum shrink-0 text-[13px] font-medium text-ink">{formatNumber(s.count)}</span>
                    <Badge tone="neutral" className="tnum shrink-0">{formatINR(s.refund)}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </section>

      <SectionTitle title="Acting on reasons" description="Group reasons before acting — a portfolio-level reason may be driven by one or two products" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { t: 'Quality issue', d: 'Inspect product batches, packaging, and supplier consistency for the affected SKUs.' },
          { t: 'Wrong item / variant', d: 'Audit picking accuracy and listing variant attributes (size, colour, model).' },
          { t: 'Not as described', d: 'Compare product content and images with the item actually delivered.' },
          { t: 'Courier / RTO', d: 'Review delivery patterns and address quality — this is a logistics signal, not a product one.' },
        ].map(x => (
          <Card key={x.t}>
            <CardContent className="p-4">
              <h4 className="text-[13px] font-semibold text-ink">{x.t}</h4>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">{x.d}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
