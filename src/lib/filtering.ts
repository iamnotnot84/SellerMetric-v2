/**
 * Advanced filtering — NEW SellerMetric 2.0 feature.
 *
 * Design contract:
 * - This module NEVER reimplements business calculations. It only selects
 *   subsets of the underlying records and then calls the exact same
 *   `processData()` / `computeReturnMetrics()` functions used by the
 *   unfiltered dashboard. Filtered KPIs, charts, tables and exports are
 *   therefore guaranteed to use identical calculation semantics.
 * - All functions here are independently unit-tested (tests/filtering.test.ts).
 */
import type { RawRow, ProcessedData, ReturnRecord } from './types';
import { processData } from './processData';

// ============================================================================
// DATE RANGES
// ============================================================================

export type DateRangePreset =
  | 'entire'
  | 'today'
  | 'yesterday'
  | 'last7'
  | 'last30'
  | 'last90'
  | 'thisMonth'
  | 'prevMonth'
  | 'custom';

export interface DateRange {
  preset: DateRangePreset;
  from: string | null; // YYYY-MM-DD inclusive, null = unbounded
  to: string | null; // YYYY-MM-DD inclusive, null = unbounded
}

export const ENTIRE_RANGE: DateRange = { preset: 'entire', from: null, to: null };

/** Compute a concrete [from, to] range (inclusive, local dates as YYYY-MM-DD) for a preset. */
export function resolveDateRangePreset(preset: DateRangePreset, today = new Date()): { from: string | null; to: string | null } {
  const d = (date: Date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  switch (preset) {
    case 'today':
      return { from: d(startOfToday), to: d(startOfToday) };
    case 'yesterday': {
      const y = new Date(startOfToday);
      y.setDate(y.getDate() - 1);
      return { from: d(y), to: d(y) };
    }
    case 'last7': {
      const f = new Date(startOfToday);
      f.setDate(f.getDate() - 6);
      return { from: d(f), to: d(startOfToday) };
    }
    case 'last30': {
      const f = new Date(startOfToday);
      f.setDate(f.getDate() - 29);
      return { from: d(f), to: d(startOfToday) };
    }
    case 'last90': {
      const f = new Date(startOfToday);
      f.setDate(f.getDate() - 89);
      return { from: d(f), to: d(startOfToday) };
    }
    case 'thisMonth':
      return { from: d(new Date(today.getFullYear(), today.getMonth(), 1)), to: d(startOfToday) };
    case 'prevMonth': {
      const firstOfPrev = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      const lastPrev = new Date(today.getFullYear(), today.getMonth(), 0);
      return { from: d(firstOfPrev), to: d(lastPrev) };
    }
    case 'custom':
    case 'entire':
    default:
      return { from: null, to: null };
  }
}

/** Is a date key (YYYY-MM-DD or parseable string) inside the inclusive range? */
export function inDateRange(value: string | null | undefined, range: DateRange): boolean {
  if (range.preset === 'entire' || (!range.from && !range.to)) return true;
  if (!value) return false;
  // Normalize to YYYY-MM-DD when possible; otherwise compare lexicographically on the raw string
  let key = value;
  if (/^\d{4}-\d{2}-\d{2}/.test(value)) {
    key = value.slice(0, 10);
  } else {
    const t = Date.parse(value);
    if (!Number.isNaN(t)) {
      const dt = new Date(t);
      key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    }
  }
  if (range.from && key < range.from) return false;
  if (range.to && key > range.to) return false;
  return true;
}

// ============================================================================
// SALES FILTERS
// ============================================================================

export interface SalesFilters {
  range: DateRange;
  categories: string[]; // empty = all
  skuQuery: string; // matches SKU ID or (when available) product name
  minFinal: number | null; // SKU final sale amount lower bound
  maxFinal: number | null; // SKU final sale amount upper bound
  minReturnRate: number | null; // SKU return % lower bound
  maxReturnRate: number | null; // SKU return % upper bound
  minCancelRate: number | null; // SKU cancellation % lower bound
  maxCancelRate: number | null; // SKU cancellation % upper bound
}

export const EMPTY_SALES_FILTERS: SalesFilters = {
  range: ENTIRE_RANGE,
  categories: [],
  skuQuery: '',
  minFinal: null,
  maxFinal: null,
  minReturnRate: null,
  maxReturnRate: null,
  minCancelRate: null,
  maxCancelRate: null,
};

export function salesFiltersActive(f: SalesFilters): boolean {
  return (
    f.range.preset !== 'entire' ||
    f.categories.length > 0 ||
    f.skuQuery.trim() !== '' ||
    f.minFinal !== null ||
    f.maxFinal !== null ||
    f.minReturnRate !== null ||
    f.maxReturnRate !== null ||
    f.minCancelRate !== null ||
    f.maxCancelRate !== null
  );
}

/**
 * Filter raw sales rows by row-level criteria (date, category, SKU text).
 * SKU-level range filters (revenue / return % / cancel %) are applied by
 * `processFilteredSales` in a second pass so that rates are always computed
 * on full SKU aggregates first — never on partial rows.
 */
export function filterSalesRows(rows: RawRow[], f: SalesFilters): RawRow[] {
  const q = f.skuQuery.trim().toLowerCase();
  return rows.filter(row => {
    if (f.range.preset !== 'entire' && !inDateRange(row['Order Date'], f.range)) return false;
    if (f.categories.length > 0) {
      const cat = row['Category'] || 'Unknown';
      if (!f.categories.includes(cat)) return false;
    }
    if (q) {
      const sku = (row['SKU ID'] || '').toLowerCase();
      if (!sku.includes(q)) return false;
    }
    return true;
  });
}

/**
 * Two-pass filtered processing:
 * 1. Filter rows by date/category/SKU text.
 * 2. Run the exact `processData()` engine.
 * 3. Determine SKUs passing the revenue/rate range filters.
 * 4. Re-filter rows to those SKUs and run `processData()` again so every
 *    aggregate (totals, categories, dates, rates) is internally consistent.
 */
export function processFilteredSales(rows: RawRow[], f: SalesFilters): ProcessedData {
  const baseRows = filterSalesRows(rows, f);
  const needsSkuPass =
    f.minFinal !== null || f.maxFinal !== null ||
    f.minReturnRate !== null || f.maxReturnRate !== null ||
    f.minCancelRate !== null || f.maxCancelRate !== null;

  if (!needsSkuPass) return processData(baseRows);

  const first = processData(baseRows);
  const qualifying = new Set<string>();
  for (const sku of first.sortedSkuKeys) {
    const s = first.skus[sku];
    if (f.minFinal !== null && s.fa < f.minFinal) continue;
    if (f.maxFinal !== null && s.fa > f.maxFinal) continue;
    const retPct = s.gu > 0 ? (s.ru / s.gu) * 100 : 0;
    const canPct = s.gu > 0 ? (s.cu / s.gu) * 100 : 0;
    if (f.minReturnRate !== null && retPct < f.minReturnRate) continue;
    if (f.maxReturnRate !== null && retPct > f.maxReturnRate) continue;
    if (f.minCancelRate !== null && canPct < f.minCancelRate) continue;
    if (f.maxCancelRate !== null && canPct > f.maxCancelRate) continue;
    qualifying.add(sku);
  }
  const secondRows = baseRows.filter(row => qualifying.has(row['SKU ID'] || 'Unknown'));
  return processData(secondRows);
}

// ============================================================================
// RETURN FILTERS
// ============================================================================

export interface ReturnFilters {
  range: DateRange; // applies to Return Requested Date
  search: string; // SKU or product name (passed through to computeReturnMetrics)
  returnType: string; // 'All' | 'RTO' | 'Customer Return'
  reasons: string[]; // empty = all (new: pre-filter records)
  statuses: string[]; // empty = all (new: pre-filter records)
}

export const EMPTY_RETURN_FILTERS: ReturnFilters = {
  range: ENTIRE_RANGE,
  search: '',
  returnType: 'All',
  reasons: [],
  statuses: [],
};

export function returnFiltersActive(f: ReturnFilters): boolean {
  return (
    f.range.preset !== 'entire' ||
    f.search.trim() !== '' ||
    f.returnType !== 'All' ||
    f.reasons.length > 0 ||
    f.statuses.length > 0
  );
}

/**
 * Pre-filter return records by date range / reason / status. Search and
 * return-type filtering stay inside `computeReturnMetrics()` so its
 * documented behavior (and insight thresholds) are unchanged.
 */
export function filterReturnRecords(records: ReturnRecord[], f: ReturnFilters): ReturnRecord[] {
  const dateActive = f.range.preset !== 'entire' || (!!f.range.from || !!f.range.to);
  return records.filter(r => {
    if (dateActive) {
      if (!r.requestDate) return false; // undated records excluded when a date filter is active
      if (!inDateRange(r.requestDate.toISOString().slice(0, 10), f.range)) return false;
    }
    if (f.reasons.length > 0 && !f.reasons.includes(r.reason)) return false;
    if (f.statuses.length > 0 && !f.statuses.includes(r.status)) return false;
    return true;
  });
}

// ============================================================================
// PERIOD COMPARISON (NEW)
// ============================================================================

export interface PeriodComparison {
  current: ProcessedData;
  previous: ProcessedData;
  currentRange: DateRange;
  previousRange: DateRange;
}

/**
 * Split a concrete date range into two equal consecutive halves and process
 * each half with the exact `processData()` engine. Returns null when the
 * range cannot be split (fewer than 2 distinct days).
 */
export function buildPeriodComparison(rows: RawRow[], from: string, to: string): PeriodComparison | null {
  const start = new Date(`${from}T00:00:00`);
  const end = new Date(`${to}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) return null;
  const spanDays = Math.round((end.getTime() - start.getTime()) / 86400000);
  if (spanDays < 1) return null;
  const mid = new Date(start.getTime() + Math.floor(spanDays / 2) * 86400000);
  const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const midKey = key(mid);
  const previous: DateRange = { preset: 'custom', from, to: midKey };
  const current: DateRange = { preset: 'custom', from: key(new Date(mid.getTime() + 86400000)), to };
  return {
    current: processFilteredSales(rows, { ...EMPTY_SALES_FILTERS, range: current }),
    previous: processFilteredSales(rows, { ...EMPTY_SALES_FILTERS, range: previous }),
    currentRange: current,
    previousRange: previous,
  };
}
