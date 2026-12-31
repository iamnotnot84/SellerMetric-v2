import * as React from 'react';
import { DollarSign, ShoppingCart, Package, Percent, RotateCcw, XCircle, TrendingDown, AlertTriangle, Target, Layers } from 'lucide-react';
import { MetricCard } from '../MetricCard';
import { ChartCard } from '../ChartCard';
import { DataTable, MoneyCell, PctCell, CopyCell, type SmColumnDef } from '../DataTable';
import { SalesFilterBar } from '../FilterBar';
import { ReportRequired, SectionTitle, StatTile } from './shared';
import { Card, CardContent } from '@/components/ui/card';

import { RevenueTrendChart, GrossVsFinalChart, CategoryRevenueChart, LeakageChart, TopSkusChart, ReturnsVsCancellationsChart, RevenueWaterfallChart, RevenueConcentrationChart } from '@/components/charts/SalesCharts';
import { useReports } from '@/context/ReportContext';
import { useFilters } from '@/context/FilterContext';
import { useUIPrefs } from '@/context/UIPrefsContext';
import { pct } from '@/lib/processData';
import { formatINR, formatPct, formatNumber, formatDateDisplay } from '@/lib/format';
import { SalesSkuDrawer, type SalesSkuDetail } from '../SKUDetailDrawer';
import type { Chart as ChartJS } from 'chart.js';

export function SalesPage({ onUpload }: { onUpload: () => void }) {
  const { sales } = useReports();
  const { filteredSales } = useFilters();
  const { prefs } = useUIPrefs();
  const [skuDetail, setSkuDetail] = React.useState<SalesSkuDetail | null>(null);

  const trendRef = React.useRef<ChartJS<'line'> | null>(null);
  const grossRef = React.useRef<ChartJS<'line'> | null>(null);
  const catRef = React.useRef<ChartJS<'bar'> | null>(null);
  const leakRef = React.useRef<ChartJS<'doughnut'> | null>(null);
  const skuRef = React.useRef<ChartJS<'bar'> | null>(null);
  const rcRef = React.useRef<ChartJS<'bar'> | null>(null);
  const wfRef = React.useRef<ChartJS<'bar'> | null>(null);
  const concRef = React.useRef<ChartJS<'line'> | null>(null);

  const data = filteredSales;

  const skuRows = React.useMemo(() => {
    if (!data) return [];
    return data.sortedSkuKeys.map((sku, i) => {
      const s = data.skus[sku];
      return {
        sku, rank: i + 1, ...s,
        retPct: pct(s.ru, s.gu),
        canPct: pct(s.cu, s.gu),
        revContr: pct(s.fa, data.totalFinalAmt),
        highRet: s.gu >= 5 && pct(s.ru, s.gu) > data.globalRetAvg && pct(s.ru, s.gu) > 0,
        highCan: s.gu >= 5 && pct(s.cu, s.gu) > data.globalCanAvg && pct(s.cu, s.gu) > 0,
      };
    });
  }, [data]);

  const columns = React.useMemo<SmColumnDef<(typeof skuRows)[number]>[]>(() => [
    { accessorKey: 'rank', header: '#', size: 48, meta: { align: 'right' } },
    {
      accessorKey: 'sku', header: 'SKU ID', size: 200,
      meta: { sticky: true },
      cell: ({ row }) => <CopyCell value={row.original.sku} maxWidth={170} />,
    },
    { accessorKey: 'gu', header: 'Gross Units', meta: { align: 'right', numeric: true }, cell: ({ row }) => formatNumber(row.original.gu) },
    { accessorKey: 'gmv', header: 'GMV', meta: { align: 'right', numeric: true }, cell: ({ row }) => <MoneyCell value={row.original.gmv} /> },
    { accessorKey: 'cu', header: 'Cancel Units', meta: { align: 'right', numeric: true }, cell: ({ row }) => formatNumber(row.original.cu) },
    { accessorKey: 'ca', header: 'Cancel Amount', meta: { align: 'right', numeric: true }, cell: ({ row }) => <MoneyCell value={row.original.ca} muted /> },
    { accessorKey: 'ru', header: 'Return Units', meta: { align: 'right', numeric: true }, cell: ({ row }) => formatNumber(row.original.ru) },
    { accessorKey: 'ra', header: 'Return Amount', meta: { align: 'right', numeric: true }, cell: ({ row }) => <MoneyCell value={row.original.ra} muted /> },
    { accessorKey: 'fu', header: 'Final Units', meta: { align: 'right', numeric: true }, cell: ({ row }) => formatNumber(row.original.fu) },
    { accessorKey: 'fa', header: 'Final Amount', meta: { align: 'right', numeric: true }, cell: ({ row }) => <span className="font-medium"><MoneyCell value={row.original.fa} /></span> },
    {
      accessorKey: 'retPct', header: 'Return %', meta: { align: 'right', numeric: true },
      cell: ({ row }) => (
        <span className={row.original.highRet ? 'font-semibold text-warning' : ''}>{formatPct(row.original.retPct, 1)}</span>
      ),
    },
    {
      accessorKey: 'canPct', header: 'Cancel %', meta: { align: 'right', numeric: true },
      cell: ({ row }) => (
        <span className={row.original.highCan ? 'font-semibold text-negative' : ''}>{formatPct(row.original.canPct, 1)}</span>
      ),
    },
    { accessorKey: 'revContr', header: 'Contribution', meta: { align: 'right', numeric: true }, cell: ({ row }) => <PctCell value={row.original.revContr} decimals={1} /> },
  ], []);

  if (!sales) return <ReportRequired kind="sales" onUpload={onUpload} />;
  if (!data) return null;

  const badRetCount = skuRows.filter(r => r.highRet).length;
  const badCanCount = skuRows.filter(r => r.highCan).length;

  return (
    <div className="space-y-5">
      <SalesFilterBar categories={Object.keys(data.categories)} />

      {/* KPIs */}
      <section aria-label="Sales KPIs">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <MetricCard label="Total GMV" value={formatINR(data.totalGMV)} icon={DollarSign} metricKey="gmv" />
          <MetricCard label="Final Sale Amount" value={formatINR(data.totalFinalAmt)} icon={ShoppingCart} metricKey="final-amount" tone="positive" />
          <MetricCard label="Gross Units" value={formatNumber(data.totalGrossUnits)} icon={Package} metricKey="gross-units" />
          <MetricCard label="Final Sale Units" value={formatNumber(data.totalFinalUnits)} icon={Package} metricKey="final-units" />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <MetricCard label="Net Realization" value={formatPct(data.netRealization, 1)} icon={Percent} metricKey="net-realization" tone={data.netRealization >= 85 ? 'positive' : 'warning'} />
          <MetricCard label="Return Rate" value={formatPct(data.returnRate, 1)} icon={RotateCcw} metricKey="return-rate" sub={`${formatNumber(data.totalReturnUnits)} units · ${formatINR(data.totalReturnAmt)}`} />
          <MetricCard label="Cancellation Rate" value={formatPct(data.cancelRate, 1)} icon={XCircle} metricKey="cancel-rate" sub={`${formatNumber(data.totalCancelUnits)} units · ${formatINR(data.totalCancelAmt)}`} />
          <MetricCard label="Revenue Leakage" value={formatINR(data.totalGMV - data.totalFinalAmt)} icon={TrendingDown} metricKey="revenue-leakage" tone="negative" sub="GMV − final sales" />
        </div>
      </section>

      {/* Daily performance highlights */}
      <section aria-label="Daily performance highlights">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <StatTile label="Highest revenue day" value={formatINR(data.maxRevVal)} sub={formatDateDisplay(data.maxRevDay)} tone="positive" />
          <StatTile label="Lowest revenue day" value={data.minRevVal === Infinity ? '—' : formatINR(data.minRevVal)} sub={formatDateDisplay(data.minRevDay)} tone="negative" />
          <StatTile label="Highest return day" value={`${formatNumber(data.maxRetVal)} units`} sub={formatDateDisplay(data.maxRetDay)} tone="warning" />
        </div>
      </section>

      {/* Charts */}
      <section className="grid gap-3 lg:grid-cols-2" aria-label="Sales visualizations">
        <ChartCard title="Daily revenue trend" description="Final sale amount per order date" className="lg:col-span-2" chartRef={trendRef}>
          <RevenueTrendChart data={data} chartRef={trendRef} />
        </ChartCard>
        <ChartCard title="Gross vs final sales" description="GMV against realized final sale amount, daily" chartRef={grossRef}>
          <GrossVsFinalChart data={data} chartRef={grossRef} />
        </ChartCard>
        <ChartCard title="Revenue by category" description="Final sale amount per category" chartRef={catRef}>
          <CategoryRevenueChart data={data} chartRef={catRef} />
        </ChartCard>
        <ChartCard title="Revenue waterfall" description="How reported GMV relates to cancellations, returns and final sales" chartRef={wfRef}>
          <RevenueWaterfallChart data={data} chartRef={wfRef} />
        </ChartCard>
        <ChartCard title="Revenue leakage" description="GMV split into realized revenue, returns and cancellations" chartRef={leakRef}>
          <LeakageChart data={data} chartRef={leakRef} />
        </ChartCard>
        <ChartCard title="Top SKUs by revenue" description="Top 10 SKUs ranked by final sale amount" chartRef={skuRef}>
          <TopSkusChart data={data} count={10} chartRef={skuRef} />
        </ChartCard>
        <ChartCard title="Returns vs cancellations" description="Units lost to returns and cancellations by category" chartRef={rcRef}>
          <ReturnsVsCancellationsChart data={data} chartRef={rcRef} />
        </ChartCard>
        <ChartCard title="Revenue concentration" description="Cumulative share of realized revenue as SKUs are added by rank" className="lg:col-span-2" chartRef={concRef}>
          <RevenueConcentrationChart data={data} chartRef={concRef} />
        </ChartCard>
      </section>

      {/* Concentration & flags */}
      <section aria-label="Revenue concentration and flagged products">
        <SectionTitle title="Concentration & risk flags" description="Deterministic thresholds from your aggregated data" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardContent className="flex items-start gap-3 p-4">
              <Target className="mt-0.5 h-5 w-5 shrink-0 text-brand-500" aria-hidden="true" />
              <div>
                <p className="text-xs text-ink-muted">Top 20% SKU contribution</p>
                <p className="tnum mt-1 text-xl font-semibold text-ink">{formatPct(data.top20Pct, 1)}</p>
                <p className="mt-0.5 text-[11px] text-ink-faint">{data.top20Count} of {data.totalSkuCount.toLocaleString('en-IN')} SKUs drive this share of final revenue</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-start gap-3 p-4">
              <Layers className="mt-0.5 h-5 w-5 shrink-0 text-warning" aria-hidden="true" />
              <div>
                <p className="text-xs text-ink-muted">Top 3 SKU dependency</p>
                <p className="tnum mt-1 text-xl font-semibold text-ink">{formatPct(data.top3Pct, 1)}</p>
                <p className="mt-0.5 text-[11px] text-ink-faint">Share of final revenue from your three largest SKUs</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-start gap-3 p-4">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-negative" aria-hidden="true" />
              <div>
                <p className="text-xs text-ink-muted">Flagged SKUs</p>
                <p className="tnum mt-1 text-xl font-semibold text-ink">{badRetCount + badCanCount}</p>
                <p className="mt-0.5 text-[11px] text-ink-faint">
                  {badRetCount} above-average return · {badCanCount} above-average cancellation
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* SKU table */}
      <section aria-label="SKU performance table">
        <SectionTitle
          title="SKU performance"
          description={`All ${data.totalSkuCount.toLocaleString('en-IN')} SKUs ranked by final sale amount. Click a row for detail.`}
        />
        <DataTable
          columns={columns}
          data={skuRows}
          getRowId={(row) => row.sku}
          searchable
          searchPlaceholder="Search SKU…"
          density={prefs.density}
          onRowClick={(row) => setSkuDetail({
            sku: row.sku, gu: row.gu, gmv: row.gmv, cu: row.cu, ca: row.ca, ru: row.ru, ra: row.ra, fu: row.fu, fa: row.fa,
            rank: row.rank, totalSkus: data.totalSkuCount, totalFinalAmt: data.totalFinalAmt,
            globalRetAvg: data.globalRetAvg, globalCanAvg: data.globalCanAvg,
          })}
          virtualize={skuRows.length > 400}
          maxHeight={520}
          caption="SKU-level sales performance"
        />
      </section>

      <SalesSkuDrawer detail={skuDetail} onClose={() => setSkuDetail(null)} />
    </div>
  );
}
