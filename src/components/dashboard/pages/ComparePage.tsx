import * as React from 'react';
import { GitCompareArrows, Info } from 'lucide-react';
import { MetricCard, type Delta } from '../MetricCard';
import { ReportRequired, SectionTitle, StatTile } from './shared';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useReports } from '@/context/ReportContext';
import { buildPeriodComparison } from '@/lib/filtering';
import { formatINR, formatPct, formatNumber, formatDateDisplay } from '@/lib/format';

export function ComparePage({ onUpload }: { onUpload: () => void }) {
  const { salesRows, salesMeta } = useReports();

  const comparison = React.useMemo(() => {
    if (!salesRows || !salesMeta?.dateFrom || !salesMeta?.dateTo) return null;
    return buildPeriodComparison(salesRows, salesMeta.dateFrom, salesMeta.dateTo);
  }, [salesRows, salesMeta]);

  if (!salesRows) return <ReportRequired kind="sales" onUpload={onUpload} />;

  if (!comparison) {
    return (
      <div className="flex items-start gap-2 rounded-card border border-line bg-surface px-4 py-3 text-xs leading-relaxed text-ink-muted shadow-card">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-info" aria-hidden="true" />
        <p>
          Period comparison needs at least two distinct days of Order Date data. This report covers{' '}
          {salesMeta?.dateFrom ? formatDateDisplay(salesMeta.dateFrom) : '—'} to {salesMeta?.dateTo ? formatDateDisplay(salesMeta.dateTo) : '—'}.
          Upload a report with a longer date range to compare periods.
        </p>
      </div>
    );
  }

  const { current, previous, currentRange, previousRange } = comparison;

  const rel = (cur: number, prev: number): Delta | null => {
    if (prev === 0) return cur === 0 ? { value: 0 } : null;
    return { value: ((cur - prev) / prev) * 100 };
  };
  const pp = (cur: number, prev: number): Delta => ({ value: cur - prev, isPoints: true });

  const rows: { label: string; metricKey?: string; cur: string; prev: string; delta: Delta | null; invert?: boolean }[] = [
    { label: 'Total GMV', metricKey: 'gmv', cur: formatINR(current.totalGMV), prev: formatINR(previous.totalGMV), delta: rel(current.totalGMV, previous.totalGMV) },
    { label: 'Final Sale Amount', metricKey: 'final-amount', cur: formatINR(current.totalFinalAmt), prev: formatINR(previous.totalFinalAmt), delta: rel(current.totalFinalAmt, previous.totalFinalAmt) },
    { label: 'Gross Units', metricKey: 'gross-units', cur: formatNumber(current.totalGrossUnits), prev: formatNumber(previous.totalGrossUnits), delta: rel(current.totalGrossUnits, previous.totalGrossUnits) },
    { label: 'Final Sale Units', metricKey: 'final-units', cur: formatNumber(current.totalFinalUnits), prev: formatNumber(previous.totalFinalUnits), delta: rel(current.totalFinalUnits, previous.totalFinalUnits) },
    { label: 'Net Realization', metricKey: 'net-realization', cur: formatPct(current.netRealization, 1), prev: formatPct(previous.netRealization, 1), delta: pp(current.netRealization, previous.netRealization) },
    { label: 'Return Rate', metricKey: 'return-rate', cur: formatPct(current.returnRate, 1), prev: formatPct(previous.returnRate, 1), delta: { ...pp(current.returnRate, previous.returnRate), invert: true }, invert: true },
    { label: 'Cancellation Rate', metricKey: 'cancel-rate', cur: formatPct(current.cancelRate, 1), prev: formatPct(previous.cancelRate, 1), delta: { ...pp(current.cancelRate, previous.cancelRate), invert: true }, invert: true },
    { label: 'Return Amount', cur: formatINR(current.totalReturnAmt), prev: formatINR(previous.totalReturnAmt), delta: { ...(rel(current.totalReturnAmt, previous.totalReturnAmt) ?? { value: 0 }), invert: true }, invert: true },
    { label: 'Cancellation Amount', cur: formatINR(current.totalCancelAmt), prev: formatINR(previous.totalCancelAmt), delta: { ...(rel(current.totalCancelAmt, previous.totalCancelAmt) ?? { value: 0 }), invert: true }, invert: true },
    { label: 'SKUs sold', cur: formatNumber(current.totalSkuCount), prev: formatNumber(previous.totalSkuCount), delta: rel(current.totalSkuCount, previous.totalSkuCount) },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2.5 rounded-card border border-line bg-surface px-4 py-3 shadow-card">
        <GitCompareArrows className="h-4 w-4 shrink-0 text-brand-500" aria-hidden="true" />
        <p className="text-xs leading-relaxed text-ink-muted">
          Your report&rsquo;s date range is split into two equal consecutive periods. Both halves are processed with the exact same
          calculation engine — no comparison data is fabricated when a period has no records.
        </p>
      </div>

      <section className="grid gap-3 sm:grid-cols-2" aria-label="Period definitions">
        <StatTile
          label="Previous period"
          value={`${formatDateDisplay(previousRange.from)} – ${formatDateDisplay(previousRange.to)}`}
          sub={`${formatNumber(previous.totalGrossUnits)} gross units · ${formatINR(previous.totalGMV)} GMV`}
        />
        <StatTile
          label="Current period"
          value={`${formatDateDisplay(currentRange.from)} – ${formatDateDisplay(currentRange.to)}`}
          sub={`${formatNumber(current.totalGrossUnits)} gross units · ${formatINR(current.totalGMV)} GMV`}
        />
      </section>

      <section aria-label="Headline changes">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <MetricCard label="GMV change" value={formatINR(current.totalGMV - previous.totalGMV)} delta={rel(current.totalGMV, previous.totalGMV)} tone={(current.totalGMV - previous.totalGMV) >= 0 ? 'positive' : 'negative'} sub="Absolute change" />
          <MetricCard label="Final revenue change" value={formatINR(current.totalFinalAmt - previous.totalFinalAmt)} delta={rel(current.totalFinalAmt, previous.totalFinalAmt)} tone={(current.totalFinalAmt - previous.totalFinalAmt) >= 0 ? 'positive' : 'negative'} sub="Absolute change" />
          <MetricCard label="Realization change" value={`${(current.netRealization - previous.netRealization) >= 0 ? '+' : ''}${(current.netRealization - previous.netRealization).toFixed(2)} pp`} delta={pp(current.netRealization, previous.netRealization)} tone={current.netRealization >= previous.netRealization ? 'positive' : 'negative'} sub="Percentage points" />
          <MetricCard label="Return rate change" value={`${(current.returnRate - previous.returnRate) >= 0 ? '+' : ''}${(current.returnRate - previous.returnRate).toFixed(2)} pp`} delta={{ ...pp(current.returnRate, previous.returnRate), invert: true }} tone={current.returnRate <= previous.returnRate ? 'positive' : 'negative'} sub="Lower is better" />
        </div>
      </section>

      <section aria-label="Full comparison">
        <SectionTitle title="Metric-by-metric comparison" description="Absolute values for each period, with relative and percentage-point changes" />
        <Card>
          <CardContent className="p-0">
            <div className="scroll-slim overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-line bg-canvas-deep text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
                    <th className="px-4 py-2.5">Metric</th>
                    <th className="px-4 py-2.5 text-right">Previous</th>
                    <th className="px-4 py-2.5 text-right">Current</th>
                    <th className="px-4 py-2.5 text-right">Change</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {rows.map(r => {
                    const good = r.invert ? (r.delta?.value ?? 0) <= 0 : (r.delta?.value ?? 0) >= 0;
                    const flat = Math.abs(r.delta?.value ?? 0) < 0.0001;
                    return (
                      <tr key={r.label} className="hover:bg-canvas-deep/60">
                        <td className="px-4 py-2.5 font-medium text-ink">{r.label}</td>
                        <td className="tnum px-4 py-2.5 text-right text-ink-muted">{r.prev}</td>
                        <td className="tnum px-4 py-2.5 text-right font-medium text-ink">{r.cur}</td>
                        <td className="tnum px-4 py-2.5 text-right">
                          {r.delta === null ? (
                            <Badge tone="neutral">n/a — no prior base</Badge>
                          ) : (
                            <span className={`font-semibold ${flat ? 'text-ink-faint' : good ? 'text-positive' : 'text-negative'}`}>
                              {r.delta.isPoints
                                ? `${r.delta.value > 0 ? '+' : ''}${r.delta.value.toFixed(2)} pp`
                                : `${r.delta.value > 0 ? '+' : ''}${r.delta.value.toFixed(1)}%`}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">How this comparison works</CardTitle>
          <CardDescription>
            The report&rsquo;s full date range is divided into two consecutive halves of equal day count. Each half is filtered at the
            row level and processed with the standard sales engine, so every number matches what the main dashboards show for the
            same dates. Rates use percentage-point changes; amounts and units use relative changes. When the previous period has no
            records, the change shows &ldquo;n/a&rdquo; rather than an invented percentage.
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
