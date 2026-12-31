import * as React from 'react';
import { useReports } from './ReportContext';
import {
  EMPTY_SALES_FILTERS, EMPTY_RETURN_FILTERS,
  processFilteredSales, filterReturnRecords,
  salesFiltersActive, returnFiltersActive,
  type SalesFilters, type ReturnFilters,
} from '@/lib/filtering';

interface FilterContextValue {
  salesFilters: SalesFilters;
  setSalesFilters: React.Dispatch<React.SetStateAction<SalesFilters>>;
  returnFilters: ReturnFilters;
  setReturnFilters: React.Dispatch<React.SetStateAction<ReturnFilters>>;
  /** Sales data recomputed through the exact processData() engine on the filtered subset. */
  filteredSales: ReturnType<typeof processFilteredSales> | null;
  /** Return records pre-filtered by date/reason/status (search & type handled by computeReturnMetrics). */
  filteredReturnRecords: ReturnType<typeof filterReturnRecords>;
  salesFiltersOn: boolean;
  returnFiltersOn: boolean;
  scopeLabel: string;
  filterDescription: string;
  resetAll: () => void;
}

const FilterContext = React.createContext<FilterContextValue | null>(null);

const PRESET_LABELS: Record<string, string> = {
  entire: 'Entire report',
  today: 'Today',
  yesterday: 'Yesterday',
  last7: 'Last 7 days',
  last30: 'Last 30 days',
  last90: 'Last 90 days',
  thisMonth: 'This month',
  prevMonth: 'Previous month',
  custom: 'Custom range',
};

export function FilterProvider({ children }: { children: React.ReactNode }) {
  const { salesRows, returnRecords } = useReports();
  const [salesFilters, setSalesFilters] = React.useState<SalesFilters>(EMPTY_SALES_FILTERS);
  const [returnFilters, setReturnFilters] = React.useState<ReturnFilters>(EMPTY_RETURN_FILTERS);

  // When reports change (upload/replace/clear/demo), filters reset to avoid
  // silently applying stale criteria to a different dataset.
  React.useEffect(() => {
    setSalesFilters(EMPTY_SALES_FILTERS);
    setReturnFilters(EMPTY_RETURN_FILTERS);
  }, [salesRows, returnRecords]);

  const filteredSales = React.useMemo(
    () => (salesRows ? processFilteredSales(salesRows, salesFilters) : null),
    [salesRows, salesFilters],
  );

  const filteredReturnRecords = React.useMemo(
    () => filterReturnRecords(returnRecords, returnFilters),
    [returnRecords, returnFilters],
  );

  const scopeLabel = React.useMemo(() => {
    const r = salesFilters.range.preset !== 'entire' ? salesFilters.range : returnFilters.range;
    if (r.preset === 'custom' && r.from && r.to) return `${r.from} → ${r.to}`;
    return PRESET_LABELS[r.preset] ?? 'Entire report';
  }, [salesFilters.range, returnFilters.range]);

  const filterDescription = React.useMemo(() => {
    const parts: string[] = [];
    if (salesFilters.range.preset !== 'entire') parts.push(`Sales date: ${PRESET_LABELS[salesFilters.range.preset]}${salesFilters.range.from && salesFilters.range.to && salesFilters.range.preset === 'custom' ? ` (${salesFilters.range.from} → ${salesFilters.range.to})` : ''}`);
    if (salesFilters.categories.length) parts.push(`Categories: ${salesFilters.categories.join(', ')}`);
    if (salesFilters.skuQuery.trim()) parts.push(`SKU search: ${salesFilters.skuQuery.trim()}`);
    if (salesFilters.minFinal !== null) parts.push(`Min final ₹${salesFilters.minFinal}`);
    if (salesFilters.maxFinal !== null) parts.push(`Max final ₹${salesFilters.maxFinal}`);
    if (salesFilters.minReturnRate !== null) parts.push(`Min return ${salesFilters.minReturnRate}%`);
    if (salesFilters.maxReturnRate !== null) parts.push(`Max return ${salesFilters.maxReturnRate}%`);
    if (salesFilters.minCancelRate !== null) parts.push(`Min cancel ${salesFilters.minCancelRate}%`);
    if (salesFilters.maxCancelRate !== null) parts.push(`Max cancel ${salesFilters.maxCancelRate}%`);
    if (returnFilters.range.preset !== 'entire') parts.push(`Return date: ${PRESET_LABELS[returnFilters.range.preset]}${returnFilters.range.from && returnFilters.range.to && returnFilters.range.preset === 'custom' ? ` (${returnFilters.range.from} → ${returnFilters.range.to})` : ''}`);
    if (returnFilters.returnType !== 'All') parts.push(`Return type: ${returnFilters.returnType}`);
    if (returnFilters.search.trim()) parts.push(`Return search: ${returnFilters.search.trim()}`);
    if (returnFilters.reasons.length) parts.push(`Reasons: ${returnFilters.reasons.length} selected`);
    if (returnFilters.statuses.length) parts.push(`Statuses: ${returnFilters.statuses.length} selected`);
    return parts.length ? parts.join(' · ') : 'None';
  }, [salesFilters, returnFilters]);

  const resetAll = React.useCallback(() => {
    setSalesFilters(EMPTY_SALES_FILTERS);
    setReturnFilters(EMPTY_RETURN_FILTERS);
  }, []);

  const value = React.useMemo<FilterContextValue>(() => ({
    salesFilters, setSalesFilters,
    returnFilters, setReturnFilters,
    filteredSales, filteredReturnRecords,
    salesFiltersOn: salesFiltersActive(salesFilters),
    returnFiltersOn: returnFiltersActive(returnFilters),
    scopeLabel, filterDescription, resetAll,
  }), [salesFilters, returnFilters, filteredSales, filteredReturnRecords, scopeLabel, filterDescription, resetAll]);

  return <FilterContext.Provider value={value}>{children}</FilterContext.Provider>;
}

export function useFilters(): FilterContextValue {
  const ctx = React.useContext(FilterContext);
  if (!ctx) throw new Error('useFilters must be used within FilterProvider');
  return ctx;
}
