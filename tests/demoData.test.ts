/**
 * Tests for the demo dataset — verifies it flows through the real engines
 * and produces internally consistent numbers.
 */
import { describe, expect, it } from 'vitest';
import { buildDemoDataset, generateDemoSalesRows, generateDemoReturnRecords } from '../src/lib/demoData';

describe('demo dataset', () => {
  it('generates sales rows with all required columns', () => {
    const rows = generateDemoSalesRows(10, 1);
    expect(rows.length).toBeGreaterThan(0);
    for (const r of rows.slice(0, 20)) {
      expect(r['SKU ID']).toBeTruthy();
      expect(r.Category).toBeTruthy();
      expect(r['Order Date']).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Number(r['Gross Units'])).toBeGreaterThanOrEqual(0);
    }
  });

  it('is deterministic for the same seed', () => {
    const a = generateDemoSalesRows(5, 42);
    const b = generateDemoSalesRows(5, 42);
    expect(a).toEqual(b);
  });

  it('produces internally consistent sales aggregates through the real engine', () => {
    const { sales } = buildDemoDataset();
    expect(sales.totalSkuCount).toBeGreaterThan(10);
    expect(sales.totalGrossUnits).toBeGreaterThan(0);
    expect(sales.totalGMV).toBeGreaterThan(0);
    // Final = gross − cancel − return at the unit level
    expect(sales.totalFinalUnits).toBe(sales.totalGrossUnits - sales.totalCancelUnits - sales.totalReturnUnits);
    // Net realization is a rate between 0 and 100
    expect(sales.netRealization).toBeGreaterThan(0);
    expect(sales.netRealization).toBeLessThanOrEqual(100);
    // Top 3 ≤ 100%
    expect(sales.top3Pct).toBeLessThanOrEqual(100);
  });

  it('generates return records through the real normalizer', () => {
    const records = generateDemoReturnRecords(7);
    expect(records.length).toBeGreaterThan(50);
    for (const r of records.slice(0, 10)) {
      expect(r.refundAmount).toBe(r.price * r.quantity);
      expect(['RTO', 'Customer Return']).toContain(r.returnType);
    }
    const rto = records.filter(r => r.returnType === 'RTO').length;
    expect(rto).toBeGreaterThan(0);
    expect(rto).toBeLessThan(records.length);
  });

  it('buildDemoDataset wires sales and returns together', () => {
    const ds = buildDemoDataset();
    expect(ds.salesRows.length).toBeGreaterThan(0);
    expect(ds.returnRecords.length).toBeGreaterThan(0);
    expect(ds.sales.totalSkuCount).toBeGreaterThan(0);
  });
});
