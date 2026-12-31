/**
 * Regression tests for the sales calculation engine.
 *
 * These lock the EXACT behavior of processData() — the non-negotiable
 * business logic from SellerMetric 1.0. The baseline dataset produces the
 * expected results defined in the SellerMetric 2.0 specification (section 19).
 */
import { describe, expect, it } from 'vitest';
import type { RawRow } from '../src/lib/types';
import { processData, exactStr, pct } from '../src/lib/processData';

function row(sku: string, cat: string, date: string, gu: number, gmv: number, cu: number, ca: number, ru: number, ra: number, fu: number, fa: number): RawRow {
  return {
    'SKU ID': sku, Category: cat, 'Order Date': date,
    'Gross Units': String(gu), GMV: String(gmv),
    'Cancellation Units': String(cu), 'Cancellation Amount': String(ca),
    'Return Units': String(ru), 'Return Amount': String(ra),
    'Final Sale Units': String(fu), 'Final Sale Amount': String(fa),
  };
}

/**
 * Baseline dataset from the specification:
 * GU=240, GMV=₹1,20,000, CU=12, CA=₹6,000, RU=24, RA=₹12,000, FU=204, FA=₹1,02,000
 */
const BASELINE: RawRow[] = [
  row('SKU-A', 'Cat-1', '2026-08-01', 100, 50000, 5, 2500, 10, 5000, 85, 42500),
  row('SKU-B', 'Cat-1', '2026-08-01', 80, 40000, 4, 2000, 8, 4000, 68, 34000),
  row('SKU-C', 'Cat-2', '2026-08-02', 60, 30000, 3, 1500, 6, 3000, 51, 25500),
];

describe('processData — baseline dataset (spec section 19)', () => {
  const d = processData(BASELINE);

  it('computes total gross units = 240', () => expect(d.totalGrossUnits).toBe(240));
  it('computes total GMV = ₹1,20,000', () => expect(d.totalGMV).toBe(120000));
  it('computes cancellation units = 12', () => expect(d.totalCancelUnits).toBe(12));
  it('computes cancellation amount = ₹6,000', () => expect(d.totalCancelAmt).toBe(6000));
  it('computes return units = 24', () => expect(d.totalReturnUnits).toBe(24));
  it('computes return amount = ₹12,000', () => expect(d.totalReturnAmt).toBe(12000));
  it('computes final sale units = 204', () => expect(d.totalFinalUnits).toBe(204));
  it('computes final sale amount = ₹1,02,000', () => expect(d.totalFinalAmt).toBe(102000));
  it('computes cancellation rate = 5%', () => expect(d.cancelRate).toBe(5));
  it('computes return rate = 10%', () => expect(d.returnRate).toBe(10));
  it('computes net realization = 85%', () => expect(d.netRealization).toBe(85));
});

describe('processData — aggregation semantics', () => {
  const d = processData(BASELINE);

  it('aggregates SKUs by final sale amount descending', () => {
    expect(d.sortedSkuKeys).toEqual(['SKU-A', 'SKU-B', 'SKU-C']);
    expect(d.skus['SKU-A'].fa).toBe(42500);
    expect(d.skus['SKU-B'].fa).toBe(34000);
    expect(d.skus['SKU-C'].fa).toBe(25500);
  });

  it('aggregates the same SKU across multiple rows', () => {
    const rows = [...BASELINE, row('SKU-A', 'Cat-1', '2026-08-02', 40, 20000, 2, 1000, 4, 2000, 34, 17000)];
    const d2 = processData(rows);
    expect(d2.skus['SKU-A'].gu).toBe(140); // 100 + 40
    expect(d2.skus['SKU-A'].fa).toBe(59500); // 42500 + 17000
    expect(d2.totalGMV).toBe(140000);
  });

  it('aggregates categories', () => {
    expect(d.categories['Cat-1'].fa).toBe(76500);
    expect(d.categories['Cat-2'].fa).toBe(25500);
  });

  it('aggregates dates and sorts them chronologically', () => {
    expect(d.sortedDates).toEqual(['2026-08-01', '2026-08-02']);
    expect(d.dates['2026-08-01'].fa).toBe(76500);
  });

  it('groups missing SKU/Category/Date under "Unknown"', () => {
    const rows: RawRow[] = [{
      'SKU ID': '', Category: '', 'Order Date': '',
      'Gross Units': '1', GMV: '100', 'Cancellation Units': '0', 'Cancellation Amount': '0',
      'Return Units': '0', 'Return Amount': '0', 'Final Sale Units': '1', 'Final Sale Amount': '100',
    }];
    const d2 = processData(rows);
    expect(d2.skus['Unknown']).toBeDefined();
    expect(d2.categories['Unknown']).toBeDefined();
    expect(d2.dates['Unknown']).toBeDefined();
  });

  it('finds highest revenue day', () => {
    expect(d.maxRevDay).toBe('2026-08-01');
    expect(d.maxRevVal).toBe(76500);
  });

  it('finds lowest revenue day', () => {
    expect(d.minRevDay).toBe('2026-08-02');
    expect(d.minRevVal).toBe(25500);
  });

  it('finds highest return day', () => {
    expect(d.maxRetDay).toBe('2026-08-01');
    expect(d.maxRetVal).toBe(18);
  });

  it('computes top 20% contribution (ceil of 20% of SKU count)', () => {
    // 3 SKUs → top20Count = ceil(0.6) = 1 → top SKU-A = 42500 / 102000
    expect(d.top20Count).toBe(1);
    expect(d.top20Pct).toBeCloseTo((42500 / 102000) * 100, 6);
  });

  it('computes top 3 dependency', () => {
    expect(d.top3Pct).toBe(100);
  });

  it('exposes global return/cancel averages equal to the rates', () => {
    expect(d.globalRetAvg).toBe(10);
    expect(d.globalCanAvg).toBe(5);
  });
});

describe('processData — zero-denominator and edge handling', () => {
  it('returns zero rates for empty data', () => {
    const d = processData([]);
    expect(d.totalGrossUnits).toBe(0);
    expect(d.totalGMV).toBe(0);
    expect(d.cancelRate).toBe(0);
    expect(d.returnRate).toBe(0);
    expect(d.netRealization).toBe(0);
    expect(d.top20Pct).toBe(0);
    expect(d.top3Pct).toBe(0);
    expect(d.totalSkuCount).toBe(0);
  });

  it('returns zero rates when gross units are zero but GMV exists', () => {
    const d = processData([row('SKU-Z', 'Cat', '2026-08-01', 0, 5000, 0, 0, 0, 0, 0, 5000)]);
    expect(d.cancelRate).toBe(0);
    expect(d.returnRate).toBe(0);
    expect(d.netRealization).toBe(100);
  });

  it('returns zero net realization when GMV is zero', () => {
    const d = processData([row('SKU-Z', 'Cat', '2026-08-01', 10, 0, 0, 0, 0, 0, 10, 0)]);
    expect(d.netRealization).toBe(0);
  });

  it('treats non-numeric and blank values as 0', () => {
    const rows: RawRow[] = [{
      'SKU ID': 'SKU-Q', Category: 'Cat', 'Order Date': '2026-08-01',
      'Gross Units': 'abc', GMV: '', 'Cancellation Units': '1.5', 'Cancellation Amount': 'x',
      'Return Units': '-2', 'Return Amount': '3.5', 'Final Sale Units': '', 'Final Sale Amount': '7',
    }];
    const d = processData(rows);
    expect(d.totalGrossUnits).toBe(0);
    expect(d.totalGMV).toBe(0);
    expect(d.totalCancelUnits).toBe(1.5);
    expect(d.totalReturnUnits).toBe(-2); // negative values are preserved as parsed
    expect(d.totalReturnAmt).toBe(3.5);
    expect(d.totalFinalAmt).toBe(7);
  });

  it('handles duplicate rows without deduplication', () => {
    const d = processData([BASELINE[0], BASELINE[0]]);
    expect(d.totalGrossUnits).toBe(200);
    expect(d.totalGMV).toBe(100000);
    expect(d.totalSkuCount).toBe(1);
  });

  it('handles invalid dates by grouping under the raw string', () => {
    const d = processData([row('SKU-A', 'Cat', 'not-a-date', 10, 1000, 0, 0, 0, 0, 10, 1000)]);
    expect(d.dates['not-a-date']).toBeDefined();
    expect(d.sortedDates).toEqual(['not-a-date']);
  });
});

describe('exactStr and pct helpers', () => {
  it('exactStr formats with up to 4 fraction digits (en-US grouping)', () => {
    expect(exactStr(120000)).toBe('120,000');
    expect(exactStr(1234.56789)).toBe('1,234.5679');
    expect(exactStr(0)).toBe('0');
  });

  it('pct returns 0 for zero denominator', () => {
    expect(pct(5, 0)).toBe(0);
    expect(pct(1, 3)).toBeCloseTo(33.3333, 3);
  });
});
