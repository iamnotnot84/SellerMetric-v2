/**
 * Tests for the filtering module (new SellerMetric 2.0 feature).
 * Verifies that filtered processing reuses the exact engine semantics.
 */
import { describe, expect, it } from 'vitest';
import type { RawRow, ReturnRecord } from '../src/lib/types';
import {
  EMPTY_SALES_FILTERS, EMPTY_RETURN_FILTERS,
  processFilteredSales, filterReturnRecords, filterSalesRows,
  inDateRange, resolveDateRangePreset, buildPeriodComparison,
  salesFiltersActive, returnFiltersActive,
} from '../src/lib/filtering';
import { processData } from '../src/lib/processData';

function row(sku: string, cat: string, date: string, gu: number, gmv: number, cu: number, ca: number, ru: number, ra: number, fu: number, fa: number): RawRow {
  return {
    'SKU ID': sku, Category: cat, 'Order Date': date,
    'Gross Units': String(gu), GMV: String(gmv),
    'Cancellation Units': String(cu), 'Cancellation Amount': String(ca),
    'Return Units': String(ru), 'Return Amount': String(ra),
    'Final Sale Units': String(fu), 'Final Sale Amount': String(fa),
  };
}

const ROWS: RawRow[] = [
  row('SKU-A', 'Cat-1', '2026-08-01', 100, 50000, 5, 2500, 10, 5000, 85, 42500),
  row('SKU-B', 'Cat-1', '2026-08-01', 80, 40000, 4, 2000, 8, 4000, 68, 34000),
  row('SKU-C', 'Cat-2', '2026-08-02', 60, 30000, 3, 1500, 6, 3000, 51, 25500),
  row('SKU-D', 'Cat-2', '2026-08-03', 40, 20000, 2, 1000, 4, 2000, 34, 17000),
];

describe('processFilteredSales', () => {
  it('with no filters matches the unfiltered engine exactly', () => {
    expect(processFilteredSales(ROWS, EMPTY_SALES_FILTERS)).toEqual(processData(ROWS));
  });

  it('filters by date range and re-aggregates through the engine', () => {
    const d = processFilteredSales(ROWS, { ...EMPTY_SALES_FILTERS, range: { preset: 'custom', from: '2026-08-01', to: '2026-08-01' } });
    expect(d.totalGrossUnits).toBe(180);
    expect(d.totalGMV).toBe(90000);
    expect(d.sortedDates).toEqual(['2026-08-01']);
    expect(d.totalSkuCount).toBe(2);
  });

  it('filters by category', () => {
    const d = processFilteredSales(ROWS, { ...EMPTY_SALES_FILTERS, categories: ['Cat-2'] });
    expect(d.totalGMV).toBe(50000);
    expect(d.totalSkuCount).toBe(2);
  });

  it('filters by SKU text search', () => {
    const d = processFilteredSales(ROWS, { ...EMPTY_SALES_FILTERS, skuQuery: 'sku-a' });
    expect(d.totalSkuCount).toBe(1);
    expect(d.totalGMV).toBe(50000);
  });

  it('applies SKU-level revenue range filters in a second pass', () => {
    // Only SKU-A (42500) and SKU-B (34000) have final >= 30000
    const d = processFilteredSales(ROWS, { ...EMPTY_SALES_FILTERS, minFinal: 30000 });
    expect(d.totalSkuCount).toBe(2);
    expect(d.sortedSkuKeys).toEqual(['SKU-A', 'SKU-B']);
    expect(d.totalFinalAmt).toBe(76500);
  });

  it('applies return-rate range filters on full SKU aggregates', () => {
    // SKU-A: 10%, SKU-B: 10%, SKU-C: 10%, SKU-D: 10% → all equal; use a different set
    const rows = [
      row('HIGH', 'C', '2026-08-01', 100, 10000, 0, 0, 30, 3000, 70, 7000),  // 30% return
      row('LOW', 'C', '2026-08-01', 100, 10000, 0, 0, 5, 500, 95, 9500),    // 5% return
    ];
    const d = processFilteredSales(rows, { ...EMPTY_SALES_FILTERS, minReturnRate: 20 });
    expect(d.totalSkuCount).toBe(1);
    expect(d.sortedSkuKeys).toEqual(['HIGH']);
    expect(d.totalGMV).toBe(10000);
  });

  it('combines date and category filters consistently', () => {
    const d = processFilteredSales(ROWS, {
      ...EMPTY_SALES_FILTERS,
      range: { preset: 'custom', from: '2026-08-02', to: '2026-08-03' },
      categories: ['Cat-2'],
    });
    expect(d.totalSkuCount).toBe(2);
    expect(d.sortedDates).toEqual(['2026-08-02', '2026-08-03']);
  });
});

describe('inDateRange', () => {
  it('accepts everything for the entire preset', () => {
    expect(inDateRange('2020-01-01', EMPTY_SALES_FILTERS.range)).toBe(true);
    expect(inDateRange(null, EMPTY_SALES_FILTERS.range)).toBe(true);
  });

  it('respects inclusive bounds', () => {
    const r = { preset: 'custom' as const, from: '2026-08-01', to: '2026-08-03' };
    expect(inDateRange('2026-08-01', r)).toBe(true);
    expect(inDateRange('2026-08-03', r)).toBe(true);
    expect(inDateRange('2026-07-31', r)).toBe(false);
    expect(inDateRange('2026-08-04', r)).toBe(false);
  });

  it('normalizes ISO timestamps to date keys', () => {
    const r = { preset: 'custom' as const, from: '2026-08-01', to: '2026-08-01' };
    expect(inDateRange('2026-08-01T18:30:00Z', r)).toBe(true);
  });
});

describe('resolveDateRangePreset', () => {
  const today = new Date(2026, 7, 19); // 19 Aug 2026

  it('resolves today', () => {
    expect(resolveDateRangePreset('today', today)).toEqual({ from: '2026-08-19', to: '2026-08-19' });
  });

  it('resolves last 7 days', () => {
    expect(resolveDateRangePreset('last7', today)).toEqual({ from: '2026-08-13', to: '2026-08-19' });
  });

  it('resolves this month', () => {
    expect(resolveDateRangePreset('thisMonth', today)).toEqual({ from: '2026-08-01', to: '2026-08-19' });
  });

  it('resolves previous month across year boundary', () => {
    const jan = new Date(2026, 0, 15);
    expect(resolveDateRangePreset('prevMonth', jan)).toEqual({ from: '2025-12-01', to: '2025-12-31' });
  });

  it('returns unbounded for entire/custom', () => {
    expect(resolveDateRangePreset('entire', today)).toEqual({ from: null, to: null });
    expect(resolveDateRangePreset('custom', today)).toEqual({ from: null, to: null });
  });
});

describe('filterReturnRecords', () => {
  const mkRecord = (overrides: Partial<ReturnRecord>): ReturnRecord => ({
    sku: 'S', product: 'P', price: 100, quantity: 1, refundAmount: 100,
    requestDate: new Date('2026-08-01T00:00:00'), returnType: 'Customer Return',
    reason: 'R', subReason: '', status: 'Completed', ...overrides,
  });

  it('returns everything with no filters', () => {
    const records = [mkRecord({}), mkRecord({ requestDate: null })];
    expect(filterReturnRecords(records, EMPTY_RETURN_FILTERS)).toHaveLength(2);
  });

  it('filters by date range and excludes undated records', () => {
    const records = [
      mkRecord({ requestDate: new Date('2026-08-01T00:00:00') }),
      mkRecord({ requestDate: new Date('2026-08-05T00:00:00') }),
      mkRecord({ requestDate: null }),
    ];
    const out = filterReturnRecords(records, { ...EMPTY_RETURN_FILTERS, range: { preset: 'custom', from: '2026-08-01', to: '2026-08-02' } });
    expect(out).toHaveLength(1);
  });

  it('filters by reason and status', () => {
    const records = [
      mkRecord({ reason: 'A', status: 'Completed' }),
      mkRecord({ reason: 'B', status: 'In Progress' }),
      mkRecord({ reason: 'A', status: 'In Progress' }),
    ];
    expect(filterReturnRecords(records, { ...EMPTY_RETURN_FILTERS, reasons: ['A'] })).toHaveLength(2);
    expect(filterReturnRecords(records, { ...EMPTY_RETURN_FILTERS, statuses: ['Completed'] })).toHaveLength(1);
  });
});

describe('buildPeriodComparison', () => {
  it('splits a multi-day range into two equal halves', () => {
    const cmp = buildPeriodComparison(ROWS, '2026-08-01', '2026-08-03');
    expect(cmp).not.toBeNull();
    expect(cmp!.previousRange.to).toBe('2026-08-02');
    expect(cmp!.currentRange.from).toBe('2026-08-03');
    // previous half covers 08-01..08-02 → SKUs A,B,C
    expect(cmp!.previous.totalSkuCount).toBe(3);
    // current half covers 08-03 → SKU-D
    expect(cmp!.current.totalSkuCount).toBe(1);
  });

  it('returns null for a single-day range', () => {
    expect(buildPeriodComparison(ROWS, '2026-08-01', '2026-08-01')).toBeNull();
  });

  it('returns null for an inverted range', () => {
    expect(buildPeriodComparison(ROWS, '2026-08-03', '2026-08-01')).toBeNull();
  });
});

describe('filter activity detection', () => {
  it('detects active sales filters', () => {
    expect(salesFiltersActive(EMPTY_SALES_FILTERS)).toBe(false);
    expect(salesFiltersActive({ ...EMPTY_SALES_FILTERS, skuQuery: 'x' })).toBe(true);
    expect(salesFiltersActive({ ...EMPTY_SALES_FILTERS, minFinal: 10 })).toBe(true);
  });

  it('detects active return filters', () => {
    expect(returnFiltersActive(EMPTY_RETURN_FILTERS)).toBe(false);
    expect(returnFiltersActive({ ...EMPTY_RETURN_FILTERS, returnType: 'RTO' })).toBe(true);
    expect(returnFiltersActive({ ...EMPTY_RETURN_FILTERS, reasons: ['A'] })).toBe(true);
  });
});

describe('filterSalesRows', () => {
  it('returns all rows for empty filters', () => {
    expect(filterSalesRows(ROWS, EMPTY_SALES_FILTERS)).toHaveLength(4);
  });
});
