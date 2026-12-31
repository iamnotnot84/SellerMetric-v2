import * as React from 'react';
import { Filter, RotateCcw, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/components/ui/utils';
import { useFilters } from '@/context/FilterContext';
import { EMPTY_SALES_FILTERS, type SalesFilters } from '@/lib/filtering';
import { formatINR } from '@/lib/format';
import { Label } from '@/components/ui/misc';

interface Chip {
  key: string;
  label: string;
  clear: (f: SalesFilters) => SalesFilters;
}

function buildChips(f: SalesFilters): Chip[] {
  const chips: Chip[] = [];
  for (const c of f.categories) {
    chips.push({ key: `cat-${c}`, label: c, clear: ff => ({ ...ff, categories: ff.categories.filter(x => x !== c) }) });
  }
  if (f.skuQuery.trim()) chips.push({ key: 'sku', label: `SKU: ${f.skuQuery.trim()}`, clear: ff => ({ ...ff, skuQuery: '' }) });
  if (f.minFinal !== null) chips.push({ key: 'minFinal', label: `Final ≥ ${formatINR(f.minFinal)}`, clear: ff => ({ ...ff, minFinal: null }) });
  if (f.maxFinal !== null) chips.push({ key: 'maxFinal', label: `Final ≤ ${formatINR(f.maxFinal)}`, clear: ff => ({ ...ff, maxFinal: null }) });
  if (f.minReturnRate !== null) chips.push({ key: 'minRet', label: `Return ≥ ${f.minReturnRate}%`, clear: ff => ({ ...ff, minReturnRate: null }) });
  if (f.maxReturnRate !== null) chips.push({ key: 'maxRet', label: `Return ≤ ${f.maxReturnRate}%`, clear: ff => ({ ...ff, maxReturnRate: null }) });
  if (f.minCancelRate !== null) chips.push({ key: 'minCan', label: `Cancel ≥ ${f.minCancelRate}%`, clear: ff => ({ ...ff, minCancelRate: null }) });
  if (f.maxCancelRate !== null) chips.push({ key: 'maxCan', label: `Cancel ≤ ${f.maxCancelRate}%`, clear: ff => ({ ...ff, maxCancelRate: null }) });
  return chips;
}

function NumInput({ value, onChange, placeholder, suffix, ariaLabel }: {
  value: number | null; onChange: (v: number | null) => void; placeholder: string; suffix?: string; ariaLabel: string;
}) {
  return (
    <div className="relative">
      <Input
        type="number"
        inputMode="decimal"
        value={value ?? ''}
        placeholder={placeholder}
        aria-label={ariaLabel}
        onChange={e => onChange(e.target.value === '' ? null : Number(e.target.value))}
        className={cn('h-8 text-xs', suffix && 'pr-8')}
        min={0}
      />
      {suffix && <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] text-ink-faint">{suffix}</span>}
    </div>
  );
}

/** Advanced sales filters. Date range lives in the top bar; this bar handles the rest. */
export function SalesFilterBar({ categories }: { categories: string[] }) {
  const { salesFilters, setSalesFilters, salesFiltersOn, resetAll } = useFilters();
  const [expanded, setExpanded] = React.useState(false);
  const chips = buildChips(salesFilters);

  const set = (patch: Partial<SalesFilters>) => setSalesFilters(f => ({ ...f, ...patch }));

  return (
    <div className="no-print rounded-card border border-line bg-surface shadow-card">
      <div className="flex items-center gap-2 px-3 py-2">
        <Button
          variant={expanded || salesFiltersOn ? 'secondary' : 'ghost'}
          size="sm"
          onClick={() => setExpanded(e => !e)}
          aria-expanded={expanded}
          className="gap-1.5"
        >
          <Filter className="h-3.5 w-3.5" />
          Filters
          {chips.length > 0 && <Badge tone="brand">{chips.length}</Badge>}
        </Button>
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
          {chips.map(chip => (
            <span
              key={chip.key}
              className="inline-flex items-center gap-1 rounded-full border border-brand-line bg-brand-soft py-0.5 pl-2.5 pr-1 text-[11px] font-medium text-brand-600 dark:text-brand-300"
            >
              {chip.label}
              <button
                type="button"
                aria-label={`Remove filter ${chip.label}`}
                className="rounded-full p-0.5 hover:bg-brand-200/60"
                onClick={() => setSalesFilters(f => chip.clear(f))}
              >
                <X className="h-2.5 w-2.5" />
              </button>
            </span>
          ))}
        </div>
        {salesFiltersOn && (
          <Button variant="ghost" size="sm" onClick={resetAll} className="gap-1.5 text-xs">
            <RotateCcw className="h-3 w-3" />
            Reset
          </Button>
        )}
      </div>

      {expanded && (
        <div className="grid grid-cols-2 gap-3 border-t border-line px-3 py-3 sm:grid-cols-3 lg:grid-cols-4">
          <div className="col-span-2 sm:col-span-1">
            <Label htmlFor="sf-sku">SKU search</Label>
            <Input id="sf-sku" value={salesFilters.skuQuery} onChange={e => set({ skuQuery: e.target.value })} placeholder="Filter by SKU ID…" className="mt-1 h-8 text-xs" />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <Label>Categories</Label>
            <div className="mt-1 flex max-h-20 flex-wrap gap-1 overflow-y-auto scroll-slim rounded-control border border-line p-1.5">
              {categories.map(c => {
                const active = salesFilters.categories.includes(c);
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => set({ categories: active ? salesFilters.categories.filter(x => x !== c) : [...salesFilters.categories, c] })}
                    className={cn(
                      'rounded px-1.5 py-0.5 text-[11px] font-medium transition-colors',
                      active ? 'bg-brand-500 text-white' : 'bg-canvas-deep text-ink-muted hover:text-ink',
                    )}
                    aria-pressed={active}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <Label>Final sale amount (₹)</Label>
            <div className="mt-1 flex items-center gap-1">
              <NumInput value={salesFilters.minFinal} onChange={v => set({ minFinal: v })} placeholder="Min" ariaLabel="Minimum final sale amount" />
              <span className="text-ink-faint">–</span>
              <NumInput value={salesFilters.maxFinal} onChange={v => set({ maxFinal: v })} placeholder="Max" ariaLabel="Maximum final sale amount" />
            </div>
          </div>
          <div>
            <Label>Return rate (%)</Label>
            <div className="mt-1 flex items-center gap-1">
              <NumInput value={salesFilters.minReturnRate} onChange={v => set({ minReturnRate: v })} placeholder="Min" suffix="%" ariaLabel="Minimum SKU return rate" />
              <span className="text-ink-faint">–</span>
              <NumInput value={salesFilters.maxReturnRate} onChange={v => set({ maxReturnRate: v })} placeholder="Max" suffix="%" ariaLabel="Maximum SKU return rate" />
            </div>
          </div>
          <div>
            <Label>Cancellation rate (%)</Label>
            <div className="mt-1 flex items-center gap-1">
              <NumInput value={salesFilters.minCancelRate} onChange={v => set({ minCancelRate: v })} placeholder="Min" suffix="%" ariaLabel="Minimum SKU cancellation rate" />
              <span className="text-ink-faint">–</span>
              <NumInput value={salesFilters.maxCancelRate} onChange={v => set({ maxCancelRate: v })} placeholder="Max" suffix="%" ariaLabel="Maximum SKU cancellation rate" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function ResetFiltersButton() {
  const { resetAll } = useFilters();
  return (
    <Button variant="ghost" size="sm" onClick={resetAll} className="gap-1.5 text-xs">
      <RotateCcw className="h-3 w-3" />
      Reset filters
    </Button>
  );
}

export { EMPTY_SALES_FILTERS };
