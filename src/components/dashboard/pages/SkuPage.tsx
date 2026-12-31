import * as React from 'react';
import { Package, AlertTriangle, XCircle, Crown, TrendingDown } from 'lucide-react';
import { DataTable, MoneyCell, CopyCell, type SmColumnDef } from '../DataTable';
import { SalesFilterBar } from '../FilterBar';
import { SalesSkuDrawer, type SalesSkuDetail } from '../SKUDetailDrawer';
import { ReportRequired, SectionTitle } from './shared';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/forms';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useReports } from '@/context/ReportContext';
import { useFilters } from '@/context/FilterContext';
import { useUIPrefs } from '@/context/UIPrefsContext';
import { pct } from '@/lib/processData';
import { formatINR, formatPct, formatNumber } from '@/lib/format';

interface SkuRow {
  sku: string; gu: number; gmv: number; cu: number; ca: number; ru: number; ra: number; fu: number; fa: number;
  retPct: number; canPct: number; revContr: number; rank: number;
}

export function SkuPage({ onUpload }: { onUpload: () => void }) {
  const { sales } = useReports();
  const { filteredSales } = useFilters();
  const { prefs } = useUIPrefs();
  const [detail, setDetail] = React.useState<SalesSkuDetail | null>(null);

  const data = filteredSales;
  const rows = React.useMemo<SkuRow[]>(() => {
    if (!data) return [];
    return data.sortedSkuKeys.map((sku, i) => {
      const s = data.skus[sku];
      return {
        sku, rank: i + 1, ...s,
        retPct: pct(s.ru, s.gu), canPct: pct(s.cu, s.gu), revContr: pct(s.fa, data.totalFinalAmt),
      };
    });
  }, [data]);

  const openDetail = (r: SkuRow) => data && setDetail({
    sku: r.sku, gu: r.gu, gmv: r.gmv, cu: r.cu, ca: r.ca, ru: r.ru, ra: r.ra, fu: r.fu, fa: r.fa,
    rank: r.rank, totalSkus: data.totalSkuCount, totalFinalAmt: data.totalFinalAmt,
    globalRetAvg: data.globalRetAvg, globalCanAvg: data.globalCanAvg,
  });

  const columns = React.useMemo<SmColumnDef<SkuRow>[]>(() => [
    { accessorKey: 'rank', header: '#', size: 52, meta: { align: 'right' } },
    { accessorKey: 'sku', header: 'SKU ID', size: 200, meta: { sticky: true }, cell: ({ row }) => <CopyCell value={row.original.sku} maxWidth={170} /> },
    { accessorKey: 'gu', header: 'Gross Units', meta: { align: 'right', numeric: true }, cell: ({ row }) => formatNumber(row.original.gu) },
    { accessorKey: 'fa', header: 'Final Amount', meta: { align: 'right', numeric: true }, cell: ({ row }) => <span className="font-medium"><MoneyCell value={row.original.fa} /></span> },
    { accessorKey: 'fu', header: 'Final Units', meta: { align: 'right', numeric: true }, cell: ({ row }) => formatNumber(row.original.fu) },
    {
      accessorKey: 'retPct', header: 'Return %', meta: { align: 'right', numeric: true },
      cell: ({ row }) => {
        const bad = data && row.original.gu >= 5 && row.original.retPct > data.globalRetAvg;
        return <span className={bad ? 'font-semibold text-warning' : ''}>{formatPct(row.original.retPct, 1)}</span>;
      },
    },
    {
      accessorKey: 'canPct', header: 'Cancel %', meta: { align: 'right', numeric: true },
      cell: ({ row }) => {
        const bad = data && row.original.gu >= 5 && row.original.canPct > data.globalCanAvg;
        return <span className={bad ? 'font-semibold text-negative' : ''}>{formatPct(row.original.canPct, 1)}</span>;
      },
    },
    { accessorKey: 'ra', header: 'Return Amount', meta: { align: 'right', numeric: true }, cell: ({ row }) => <MoneyCell value={row.original.ra} muted /> },
    { accessorKey: 'revContr', header: 'Contribution', meta: { align: 'right', numeric: true }, cell: ({ row }) => formatPct(row.original.revContr, 1) },
  ], [data]);

  if (!sales) return <ReportRequired kind="sales" onUpload={onUpload} />;
  if (!data) return null;

  const highRet = rows.filter(r => r.gu >= 5 && r.retPct > data.globalRetAvg && r.retPct > 0);
  const highCan = rows.filter(r => r.gu >= 5 && r.canPct > data.globalCanAvg && r.canPct > 0);
  const topByRevenue = [...rows].sort((a, b) => b.fa - a.fa).slice(0, 5);
  const worstByReturn = [...rows].filter(r => r.gu >= 5 && r.ru > 0).sort((a, b) => b.retPct - a.retPct).slice(0, 5);

  return (
    <div className="space-y-5">
      <SalesFilterBar categories={Object.keys(data.categories)} />

      <Tabs defaultValue="all" aria-label="SKU analysis views">
        <TabsList className="w-full overflow-x-auto sm:w-auto">
          <TabsTrigger value="all" className="gap-1.5"><Package className="h-3.5 w-3.5" />All SKUs</TabsTrigger>
          <TabsTrigger value="flags" className="gap-1.5"><AlertTriangle className="h-3.5 w-3.5" />Flagged</TabsTrigger>
          <TabsTrigger value="leaders" className="gap-1.5"><Crown className="h-3.5 w-3.5" />Leaders</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-4">
          <SectionTitle
            title="All SKUs"
            description={`${data.totalSkuCount.toLocaleString('en-IN')} SKUs ranked by final sale amount. Click a row for the SKU drawer.`}
          />
          <DataTable
            columns={columns}
            data={rows}
            getRowId={(row) => row.sku}
            searchable
            searchPlaceholder="Search SKU…"
            density={prefs.density}
            onRowClick={openDetail}
            virtualize={rows.length > 400}
            maxHeight={560}
            caption="All SKUs ranked by final sale amount"
          />
        </TabsContent>

        <TabsContent value="flags" className="mt-4 space-y-4">
          <div className="grid gap-3 lg:grid-cols-2">
            <FlagList
              title="High return SKUs"
              description={`Return rate above your ${formatPct(data.globalRetAvg, 1)} average (min 5 gross units)`}
              icon={AlertTriangle}
              tone="warning"
              rows={highRet}
              onSelect={openDetail}
              valueLabel={(r) => formatPct(r.retPct, 1)}
              amountLabel={(r) => `${formatINR(r.ra)} return amount`}
            />
            <FlagList
              title="High cancellation SKUs"
              description={`Cancellation rate above your ${formatPct(data.globalCanAvg, 1)} average (min 5 gross units)`}
              icon={XCircle}
              tone="negative"
              rows={highCan}
              onSelect={openDetail}
              valueLabel={(r) => formatPct(r.canPct, 1)}
              amountLabel={(r) => `${formatINR(r.ca)} cancellation amount`}
            />
          </div>
          <Card>
            <CardContent className="p-4 text-xs leading-relaxed text-ink-muted">
              <strong className="font-medium text-ink">How flags work:</strong> a SKU is flagged when its rate exceeds the portfolio average
              (return units ÷ gross units, cancellation units ÷ gross units) and it has at least 5 gross units, so tiny-volume noise
              does not dominate the list. Flags are deterministic — no AI inference.
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="leaders" className="mt-4 space-y-4">
          <div className="grid gap-3 lg:grid-cols-2">
            <LeaderCard
              title="Top revenue SKUs"
              description="Highest final sale amount — protect stock and listing health"
              icon={Crown}
              rows={topByRevenue}
              onSelect={openDetail}
              valueLabel={(r) => formatINR(r.fa)}
              subLabel={(r) => `${formatPct(r.revContr, 1)} of revenue · ${formatPct(r.retPct, 1)} return`}
            />
            <LeaderCard
              title="Highest return-rate SKUs"
              description="Above-average return rates with meaningful volume — investigate first"
              icon={TrendingDown}
              rows={worstByReturn}
              onSelect={openDetail}
              valueLabel={(r) => formatPct(r.retPct, 1)}
              subLabel={(r) => `${formatINR(r.ra)} return amount · ${formatNumber(r.gu)} gross units`}
            />
          </div>
          <Card>
            <CardContent className="p-4 text-xs leading-relaxed text-ink-muted">
              <strong className="font-medium text-ink">Priority matrix:</strong> high revenue + high leakage deserves the fastest
              investigation. Low revenue + high leakage may not justify effort. SellerMetric ranks by final sale amount and shows
              leakage rates beside it — it does not calculate profit, because product cost and marketplace fees are not in the
              supported report model.
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <SalesSkuDrawer detail={detail} onClose={() => setDetail(null)} />
    </div>
  );
}

function FlagList({ title, description, icon: Icon, tone, rows, onSelect, valueLabel, amountLabel }: {
  title: string; description: string; icon: React.ElementType; tone: 'warning' | 'negative';
  rows: SkuRow[]; onSelect: (r: SkuRow) => void;
  valueLabel: (r: SkuRow) => string; amountLabel: (r: SkuRow) => string;
}) {
  return (
    <Card>
      <CardContent className="p-0">
        <div className="flex items-center gap-2.5 border-b border-line px-4 py-3">
          <Icon className={`h-4 w-4 ${tone === 'warning' ? 'text-warning' : 'text-negative'}`} aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-semibold text-ink">{title}</h3>
            <p className="truncate text-[11px] text-ink-faint">{description}</p>
          </div>
          <Badge tone={tone === 'warning' ? 'warning' : 'negative'}>{rows.length}</Badge>
        </div>
        {rows.length === 0 ? (
          <p className="px-4 py-8 text-center text-xs text-ink-faint">No SKUs above the average in this view.</p>
        ) : (
          <ul className="max-h-80 divide-y divide-line overflow-y-auto scroll-slim">
            {rows.map(r => (
              <li key={r.sku}>
                <button type="button" onClick={() => onSelect(r)} className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-canvas-deep">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium text-ink">{r.sku}</span>
                    <span className="block truncate text-[11px] text-ink-faint">{amountLabel(r)}</span>
                  </span>
                  <span className={`tnum shrink-0 text-[13px] font-semibold ${tone === 'warning' ? 'text-warning' : 'text-negative'}`}>{valueLabel(r)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

function LeaderCard({ title, description, icon: Icon, rows, onSelect, valueLabel, subLabel }: {
  title: string; description: string; icon: React.ElementType;
  rows: SkuRow[]; onSelect: (r: SkuRow) => void;
  valueLabel: (r: SkuRow) => string; subLabel: (r: SkuRow) => string;
}) {
  return (
    <Card>
      <CardContent className="p-0">
        <div className="flex items-center gap-2.5 border-b border-line px-4 py-3">
          <Icon className="h-4 w-4 text-brand-500" aria-hidden="true" />
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-ink">{title}</h3>
            <p className="text-[11px] text-ink-faint">{description}</p>
          </div>
        </div>
        {rows.length === 0 ? (
          <p className="px-4 py-8 text-center text-xs text-ink-faint">Not enough data in this view.</p>
        ) : (
          <ul className="divide-y divide-line">
            {rows.map((r, i) => (
              <li key={r.sku}>
                <button type="button" onClick={() => onSelect(r)} className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-canvas-deep">
                  <span className="tnum w-5 shrink-0 text-xs font-semibold text-ink-faint">{i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium text-ink">{r.sku}</span>
                    <span className="block truncate text-[11px] text-ink-faint">{subLabel(r)}</span>
                  </span>
                  <span className="tnum shrink-0 text-[13px] font-semibold text-ink">{valueLabel(r)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
