import * as React from 'react';
import { ChartCard } from '../ChartCard';
import { DataTable, MoneyCell, type SmColumnDef } from '../DataTable';
import { SalesFilterBar } from '../FilterBar';
import { ReportRequired, SectionTitle } from './shared';
import { Card, CardContent } from '@/components/ui/card';
import { CategoryRevenueChart, ReturnsVsCancellationsChart } from '@/components/charts/SalesCharts';
import { useReports } from '@/context/ReportContext';
import { useFilters } from '@/context/FilterContext';
import { useUIPrefs } from '@/context/UIPrefsContext';
import { pct } from '@/lib/processData';
import { formatINR, formatPct, formatNumber } from '@/lib/format';
import type { Chart as ChartJS } from 'chart.js';

interface CatRow {
  cat: string; gu: number; gmv: number; cu: number; ca: number; ru: number; ra: number; fu: number; fa: number;
  retPct: number; canPct: number; revContr: number; skuCount: number; rank: number;
}

export function CategoryPage({ onUpload }: { onUpload: () => void }) {
  const { sales } = useReports();
  const { filteredSales } = useFilters();
  const { prefs } = useUIPrefs();
  const catRef = React.useRef<ChartJS<'bar'> | null>(null);
  const rcRef = React.useRef<ChartJS<'bar'> | null>(null);

  const data = filteredSales;

  const rows = React.useMemo<CatRow[]>(() => {
    if (!data) return [];
    // Count SKUs per category from the processed SKU aggregates is not tracked
    // by the engine, so category-level SKU counts are not displayed (documented limitation).
    return Object.entries(data.categories)
      .sort((a, b) => b[1].fa - a[1].fa)
      .map(([cat, c], i) => ({
        cat, rank: i + 1, ...c, skuCount: 0,
        retPct: pct(c.ru, c.gu), canPct: pct(c.cu, c.gu), revContr: pct(c.fa, data.totalFinalAmt),
      }));
  }, [data]);

  const columns = React.useMemo<SmColumnDef<CatRow>[]>(() => [
    { accessorKey: 'rank', header: '#', size: 52, meta: { align: 'right' } },
    { accessorKey: 'cat', header: 'Category', size: 220, meta: { sticky: true }, cell: ({ row }) => <span className="font-medium">{row.original.cat}</span> },
    { accessorKey: 'gu', header: 'Gross Units', meta: { align: 'right', numeric: true }, cell: ({ row }) => formatNumber(row.original.gu) },
    { accessorKey: 'gmv', header: 'GMV', meta: { align: 'right', numeric: true }, cell: ({ row }) => <MoneyCell value={row.original.gmv} /> },
    { accessorKey: 'ru', header: 'Return Units', meta: { align: 'right', numeric: true }, cell: ({ row }) => formatNumber(row.original.ru) },
    { accessorKey: 'ra', header: 'Return Amount', meta: { align: 'right', numeric: true }, cell: ({ row }) => <MoneyCell value={row.original.ra} muted /> },
    { accessorKey: 'cu', header: 'Cancel Units', meta: { align: 'right', numeric: true }, cell: ({ row }) => formatNumber(row.original.cu) },
    { accessorKey: 'ca', header: 'Cancel Amount', meta: { align: 'right', numeric: true }, cell: ({ row }) => <MoneyCell value={row.original.ca} muted /> },
    { accessorKey: 'fa', header: 'Final Amount', meta: { align: 'right', numeric: true }, cell: ({ row }) => <span className="font-medium"><MoneyCell value={row.original.fa} /></span> },
    { accessorKey: 'retPct', header: 'Return %', meta: { align: 'right', numeric: true }, cell: ({ row }) => formatPct(row.original.retPct, 1) },
    { accessorKey: 'canPct', header: 'Cancel %', meta: { align: 'right', numeric: true }, cell: ({ row }) => formatPct(row.original.canPct, 1) },
    { accessorKey: 'revContr', header: 'Contribution', meta: { align: 'right', numeric: true }, cell: ({ row }) => formatPct(row.original.revContr, 1) },
  ], []);

  if (!sales) return <ReportRequired kind="sales" onUpload={onUpload} />;
  if (!data) return null;

  const worstRet = [...rows].filter(r => r.gu > 0).sort((a, b) => b.retPct - a.retPct)[0];
  const worstCan = [...rows].filter(r => r.gu > 0).sort((a, b) => b.canPct - a.canPct)[0];

  return (
    <div className="space-y-5">
      <SalesFilterBar categories={Object.keys(data.categories)} />

      <section className="grid gap-3 lg:grid-cols-2" aria-label="Category visualizations">
        <ChartCard title="Revenue by category" description="Final sale amount per category" chartRef={catRef}>
          <CategoryRevenueChart data={data} chartRef={catRef} />
        </ChartCard>
        <ChartCard title="Returns vs cancellations" description="Units lost per category" chartRef={rcRef}>
          <ReturnsVsCancellationsChart data={data} chartRef={rcRef} />
        </ChartCard>
      </section>

      <section aria-label="Category risk summary">
        <div className="grid gap-3 sm:grid-cols-2">
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-ink-muted">Highest return-rate category</p>
              {worstRet ? (
                <>
                  <p className="mt-1 text-lg font-semibold text-ink">{worstRet.cat}</p>
                  <p className="tnum mt-0.5 text-xs text-ink-muted">
                    {formatPct(worstRet.retPct, 1)} return rate · {formatINR(worstRet.ra)} return amount
                  </p>
                </>
              ) : <p className="mt-1 text-sm text-ink-faint">No category data</p>}
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-ink-muted">Highest cancellation-rate category</p>
              {worstCan ? (
                <>
                  <p className="mt-1 text-lg font-semibold text-ink">{worstCan.cat}</p>
                  <p className="tnum mt-0.5 text-xs text-ink-muted">
                    {formatPct(worstCan.canPct, 1)} cancellation rate · {formatINR(worstCan.ca)} cancellation amount
                  </p>
                </>
              ) : <p className="mt-1 text-sm text-ink-faint">No category data</p>}
            </CardContent>
          </Card>
        </div>
      </section>

      <section aria-label="Category performance table">
        <SectionTitle
          title="Category performance"
          description={`${rows.length} categories ranked by final sale amount. Rates use category-level unit totals.`}
        />
        <DataTable
          columns={columns}
          data={rows}
          getRowId={(row) => row.cat}
          searchable
          searchPlaceholder="Search category…"
          density={prefs.density}
          caption="Category-level sales performance"
        />
      </section>

      <div className="rounded-card border border-line bg-surface px-4 py-3 text-xs leading-relaxed text-ink-muted shadow-card">
        <strong className="font-medium text-ink">Reading this page:</strong> a category can look healthy while one SKU carries most of its
        revenue. Use the SKU Analysis page to check concentration inside your top categories before making portfolio-wide changes.
      </div>
    </div>
  );
}
