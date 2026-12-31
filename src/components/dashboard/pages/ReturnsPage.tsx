import * as React from 'react';
import { RotateCcw, IndianRupee, Truck, PackageX, MessageSquareWarning, TrendingUp, Info } from 'lucide-react';
import { MetricCard } from '../MetricCard';
import { ChartCard } from '../ChartCard';
import { DataTable, MoneyCell, CopyCell, type SmColumnDef } from '../DataTable';
import { ReturnInsightCard } from '../InsightCard';
import { ReportRequired, SectionTitle } from './shared';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ReturnTrendChart, ReturnTypeChart, ReasonChart, TopReturnSkusChart, RefundBySkuChart } from '@/components/charts/ReturnCharts';
import { ReturnSkuDrawer } from '../SKUDetailDrawer';
import { useReports } from '@/context/ReportContext';
import { useFilters } from '@/context/FilterContext';
import { useUIPrefs } from '@/context/UIPrefsContext';
import { computeReturnMetrics } from '@/lib/returnProcessor';
import { formatINR, formatPct, formatNumber } from '@/lib/format';
import type { ReturnSkuData } from '@/lib/types';
import type { Chart as ChartJS } from 'chart.js';

export function ReturnsPage({ onUpload }: { onUpload: () => void }) {
  const { returnRecords } = useReports();
  const { filteredReturnRecords, returnFilters, setReturnFilters, returnFiltersOn, resetAll } = useFilters();
  const { prefs } = useUIPrefs();
  const [selectedSku, setSelectedSku] = React.useState<ReturnSkuData | null>(null);

  const metrics = React.useMemo(
    () => computeReturnMetrics(filteredReturnRecords, { search: returnFilters.search, returnType: returnFilters.returnType }),
    [filteredReturnRecords, returnFilters.search, returnFilters.returnType],
  );

  const trendRef = React.useRef<ChartJS<'line'> | null>(null);
  const typeRef = React.useRef<ChartJS<'doughnut'> | null>(null);
  const reasonRef = React.useRef<ChartJS<'bar'> | null>(null);
  const skuRef = React.useRef<ChartJS<'bar'> | null>(null);
  const refundRef = React.useRef<ChartJS<'bar'> | null>(null);

  const columns = React.useMemo<SmColumnDef<ReturnSkuData>[]>(() => [
    {
      accessorKey: 'sku', header: 'SKU ID', size: 200, meta: { sticky: true },
      cell: ({ row }) => <CopyCell value={row.original.sku} maxWidth={170} />,
    },
    {
      accessorKey: 'product', header: 'Product', size: 260,
      cell: ({ row }) => <span className="block max-w-[250px] truncate text-ink-muted" title={row.original.product}>{row.original.product}</span>,
    },
    { accessorKey: 'returns', header: 'Records', meta: { align: 'right', numeric: true }, cell: ({ row }) => <span className="font-medium">{formatNumber(row.original.returns)}</span> },
    { accessorKey: 'refund', header: 'Refund', meta: { align: 'right', numeric: true }, cell: ({ row }) => <MoneyCell value={row.original.refund} /> },
    {
      accessorKey: 'rto', header: 'RTO', meta: { align: 'right', numeric: true },
      cell: ({ row }) => {
        const share = row.original.returns > 0 ? (row.original.rto / row.original.returns) * 100 : 0;
        return (
          <span className={share > 40 ? 'font-semibold text-negative' : ''}>
            {formatNumber(row.original.rto)} <span className="text-ink-faint">({share.toFixed(0)}%)</span>
          </span>
        );
      },
    },
    {
      accessorKey: 'topReason', header: 'Top reason', size: 200,
      cell: ({ row }) => {
        const entries = Object.entries(row.original.reasons).sort((a, b) => b[1] - a[1]);
        const top = entries[0];
        if (!top) return <span className="text-ink-faint">—</span>;
        return (
          <span className="inline-flex max-w-[190px] items-center gap-1.5" title={`${top[0]} (${top[1]} records)`}>
            <span className="truncate text-xs">{top[0]}</span>
            <Badge tone="neutral" className="tnum shrink-0">{top[1]}</Badge>
          </span>
        );
      },
    },
  ], []);

  if (returnRecords.length === 0) return <ReportRequired kind="returns" onUpload={onUpload} />;

  const g = metrics.global;

  return (
    <div className="space-y-5">
      {/* Return filters */}
      <div className="no-print flex flex-wrap items-center gap-2 rounded-card border border-line bg-surface px-3 py-2.5 shadow-card">
        <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
          <MessageSquareWarning className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint" aria-hidden="true" />
          <Input
            value={returnFilters.search}
            onChange={e => setReturnFilters(f => ({ ...f, search: e.target.value }))}
            placeholder="Search SKU or product…"
            className="h-8 pl-8 text-xs"
            aria-label="Search return records by SKU or product"
          />
        </div>
        <Select
          value={returnFilters.returnType}
          onChange={e => setReturnFilters(f => ({ ...f, returnType: e.target.value }))}
          className="w-44"
          aria-label="Filter by return type"
        >
          <option value="All">All return types</option>
          <option value="RTO">RTO (courier)</option>
          <option value="Customer Return">Customer returns</option>
        </Select>
        {returnFiltersOn && (
          <Button variant="ghost" size="sm" onClick={resetAll} className="gap-1.5 text-xs">Reset filters</Button>
        )}
        <span className="tnum ml-auto text-xs text-ink-faint">
          {formatNumber(metrics.global.totalReturns)} of {formatNumber(returnRecords.length)} records shown
        </span>
      </div>

      {/* KPIs */}
      <section aria-label="Return KPIs">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <MetricCard label="Total return records" value={formatNumber(g.totalReturns)} icon={RotateCcw} metricKey="total-returns" sub="Records, not units" />
          <MetricCard label="Refund leakage" value={formatINR(g.totalRefund)} icon={IndianRupee} metricKey="refund-leakage" tone="negative" sub="Price × quantity" />
          <MetricCard label="Average refund" value={formatINR(g.avgRefund)} icon={TrendingUp} metricKey="avg-refund" />
          <MetricCard label="RTO share" value={formatPct(g.rtoRate, 1)} icon={Truck} metricKey="rto-share" tone={g.rtoRate > 40 ? 'warning' : 'default'} sub={`${formatNumber(g.rtoCount)} of ${formatNumber(g.totalReturns)} records`} />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <MetricCard label="Customer return share" value={formatPct(g.customerReturnRate, 1)} icon={PackageX} metricKey="customer-return-share" sub={`${formatNumber(g.customerReturnCount)} records`} />
          <MetricCard label="Most common reason" value={<span className="text-base leading-snug">{g.topReason}</span>} icon={MessageSquareWarning} sub={metrics.topReasons[0] ? `${formatNumber(metrics.topReasons[0].count)} records · ${((metrics.topReasons[0].count / (g.totalReturns || 1)) * 100).toFixed(1)}% of returns` : undefined} />
          <MetricCard label="SKUs with returns" value={formatNumber(metrics.topSkus.length)} icon={PackageX} sub="Ranked by return records" />
          <MetricCard label="Reasons tracked" value={formatNumber(metrics.topReasons.length)} icon={MessageSquareWarning} sub="Distinct return reasons" />
        </div>
      </section>

      {/* Insights from the return engine */}
      {metrics.insights.length > 0 && (
        <section aria-label="Automated return insights">
          <SectionTitle title="Automated insights" description="Rule-based flags from the return analysis engine" />
          <div className="grid gap-3 lg:grid-cols-2">
            {metrics.insights.map((ins, i) => <ReturnInsightCard key={i} insight={ins} />)}
          </div>
        </section>
      )}

      {/* Charts */}
      <section className="grid gap-3 lg:grid-cols-2" aria-label="Return visualizations">
        <ChartCard title="Daily return trends" description="Return records per Return Requested Date" className="lg:col-span-2" chartRef={trendRef}>
          <ReturnTrendChart metrics={metrics} chartRef={trendRef} />
        </ChartCard>
        <ChartCard title="RTO vs customer returns" description="Courier returns (failed delivery) against post-delivery customer returns" chartRef={typeRef}>
          <ReturnTypeChart metrics={metrics} chartRef={typeRef} />
        </ChartCard>
        <ChartCard title="Return reasons" description="Records grouped by Return Reason" chartRef={reasonRef}>
          <ReasonChart metrics={metrics} chartRef={reasonRef} />
        </ChartCard>
        <ChartCard title="Most returned SKUs" description="Top SKUs by return record count" chartRef={skuRef}>
          <TopReturnSkusChart metrics={metrics} chartRef={skuRef} />
        </ChartCard>
        <ChartCard title="Refund impact by SKU" description="Refund exposure (price × quantity) per SKU" chartRef={refundRef}>
          <RefundBySkuChart metrics={metrics} chartRef={refundRef} />
        </ChartCard>
      </section>

      {/* Reason breakdown table */}
      <section aria-label="Return reason breakdown">
        <SectionTitle title="Reason breakdown" description="Counts and share of all loaded return records" />
        <Card>
          <CardContent className="p-0">
            <ul className="divide-y divide-line">
              {metrics.topReasons.slice(0, 10).map((r, i) => {
                const share = g.totalReturns > 0 ? (r.count / g.totalReturns) * 100 : 0;
                return (
                  <li key={r.reason} className="flex items-center gap-3 px-4 py-2.5">
                    <span className="tnum w-6 shrink-0 text-xs text-ink-faint">{i + 1}</span>
                    <span className="min-w-0 flex-1 truncate text-[13px] text-ink" title={r.reason}>{r.reason}</span>
                    <div className="hidden w-32 sm:block">
                      <div className="h-1.5 overflow-hidden rounded-full bg-canvas-deep">
                        <div className="h-full rounded-full bg-warning" style={{ width: `${share}%` }} />
                      </div>
                    </div>
                    <span className="tnum w-16 shrink-0 text-right text-[13px] font-medium text-ink">{formatNumber(r.count)}</span>
                    <span className="tnum w-14 shrink-0 text-right text-xs text-ink-muted">{share.toFixed(1)}%</span>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>
      </section>

      {/* SKU table */}
      <section aria-label="Return records by SKU">
        <SectionTitle
          title="Returns by SKU"
          description={`${metrics.topSkus.length.toLocaleString('en-IN')} SKUs ranked by return records. Click a row for the full detail drawer.`}
        />
        <DataTable
          columns={columns}
          data={metrics.topSkus}
          getRowId={(row) => row.sku}
          searchable
          searchPlaceholder="Filter SKU table…"
          density={prefs.density}
          onRowClick={(row) => setSelectedSku(row)}
          caption="Return records aggregated by SKU"
        />
      </section>

      <div className="flex items-start gap-2 rounded-card border border-line bg-surface px-4 py-3 text-xs leading-relaxed text-ink-muted shadow-card">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-info" aria-hidden="true" />
        <p>
          <strong className="font-medium text-ink">Records vs units:</strong> this dashboard counts return records from the Return Report.
          One record can contain multiple units; the refund amount uses price × quantity. Sales Report return rate and Return Report RTO share
          use different denominators and are intentionally kept separate.
        </p>
      </div>

      <ReturnSkuDrawer sku={selectedSku} onClose={() => setSelectedSku(null)} />
    </div>
  );
}
