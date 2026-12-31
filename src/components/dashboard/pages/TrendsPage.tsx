import * as React from 'react';
import { CalendarDays } from 'lucide-react';
import { ChartCard } from '../ChartCard';
import { DataTable, MoneyCell, type SmColumnDef } from '../DataTable';
import { SalesFilterBar } from '../FilterBar';
import { ReportRequired, SectionTitle, StatTile } from './shared';
import { RevenueTrendChart, GrossVsFinalChart } from '@/components/charts/SalesCharts';
import { useReports } from '@/context/ReportContext';
import { useFilters } from '@/context/FilterContext';
import { useUIPrefs } from '@/context/UIPrefsContext';
import { formatINR, formatNumber, formatDateDisplay } from '@/lib/format';
import type { Chart as ChartJS } from 'chart.js';

interface DayRow {
  date: string; gu: number; gmv: number; cu: number; ca: number; ru: number; ra: number; fu: number; fa: number;
}

export function TrendsPage({ onUpload }: { onUpload: () => void }) {
  const { sales } = useReports();
  const { filteredSales } = useFilters();
  const { prefs } = useUIPrefs();
  const trendRef = React.useRef<ChartJS<'line'> | null>(null);
  const grossRef = React.useRef<ChartJS<'line'> | null>(null);

  const data = filteredSales;

  const rows = React.useMemo<DayRow[]>(() => {
    if (!data) return [];
    return data.sortedDates.map(d => ({ date: d, ...data.dates[d] }));
  }, [data]);

  const columns = React.useMemo<SmColumnDef<DayRow>[]>(() => [
    { accessorKey: 'date', header: 'Order Date', size: 160, meta: { sticky: true }, cell: ({ row }) => <span className="font-medium">{formatDateDisplay(row.original.date)}</span> },
    { accessorKey: 'gu', header: 'Gross Units', meta: { align: 'right', numeric: true }, cell: ({ row }) => formatNumber(row.original.gu) },
    { accessorKey: 'gmv', header: 'GMV', meta: { align: 'right', numeric: true }, cell: ({ row }) => <MoneyCell value={row.original.gmv} /> },
    { accessorKey: 'cu', header: 'Cancel Units', meta: { align: 'right', numeric: true }, cell: ({ row }) => formatNumber(row.original.cu) },
    { accessorKey: 'ru', header: 'Return Units', meta: { align: 'right', numeric: true }, cell: ({ row }) => formatNumber(row.original.ru) },
    { accessorKey: 'fu', header: 'Final Units', meta: { align: 'right', numeric: true }, cell: ({ row }) => formatNumber(row.original.fu) },
    { accessorKey: 'fa', header: 'Final Amount', meta: { align: 'right', numeric: true }, cell: ({ row }) => <span className="font-medium"><MoneyCell value={row.original.fa} /></span> },
  ], []);

  if (!sales) return <ReportRequired kind="sales" onUpload={onUpload} />;
  if (!data) return null;

  const daysWithData = data.sortedDates.filter(d => d !== 'Unknown').length;
  const avgDaily = daysWithData > 0 ? data.totalFinalAmt / daysWithData : 0;

  return (
    <div className="space-y-5">
      <SalesFilterBar categories={Object.keys(data.categories)} />

      <section aria-label="Daily highlights">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatTile label="Highest revenue day" value={formatINR(data.maxRevVal)} sub={formatDateDisplay(data.maxRevDay)} tone="positive" />
          <StatTile label="Lowest revenue day" value={data.minRevVal === Infinity ? '—' : formatINR(data.minRevVal)} sub={formatDateDisplay(data.minRevDay)} tone="negative" />
          <StatTile label="Highest return day" value={`${formatNumber(data.maxRetVal)} units`} sub={formatDateDisplay(data.maxRetDay)} tone="warning" />
          <StatTile label="Average daily revenue" value={formatINR(avgDaily)} sub={`Across ${formatNumber(daysWithData)} days`} />
        </div>
      </section>

      <section className="grid gap-3 lg:grid-cols-2" aria-label="Daily charts">
        <ChartCard title="Daily revenue trend" description="Final sale amount per order date" className="lg:col-span-2" chartRef={trendRef}>
          <RevenueTrendChart data={data} chartRef={trendRef} />
        </ChartCard>
        <ChartCard title="Gross vs final sales" description="GMV against realized revenue, daily" className="lg:col-span-2" chartRef={grossRef}>
          <GrossVsFinalChart data={data} chartRef={grossRef} />
        </ChartCard>
      </section>

      <section aria-label="Daily performance table">
        <SectionTitle
          title="Day-by-day performance"
          description={`${formatNumber(data.sortedDates.length)} dates in the current view. Sort any column to find patterns.`}
        />
        <DataTable
          columns={columns}
          data={rows}
          getRowId={(row) => row.date}
          density={prefs.density}
          caption="Daily sales performance"
        />
      </section>

      <div className="flex items-start gap-2 rounded-card border border-line bg-surface px-4 py-3 text-xs leading-relaxed text-ink-muted shadow-card">
        <CalendarDays className="mt-0.5 h-3.5 w-3.5 shrink-0 text-info" aria-hidden="true" />
        <p>
          <strong className="font-medium text-ink">Reading trends carefully:</strong> a single unusual day is a prompt to investigate —
          not proof of a durable trend. Compare similar weekdays and promotion periods before changing inventory or pricing.
          Rows without an Order Date are grouped under &ldquo;Unknown&rdquo; by the processing engine.
        </p>
      </div>
    </div>
  );
}
