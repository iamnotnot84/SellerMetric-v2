/**
 * Regression tests for the return calculation engine.
 * Locks the exact behavior of normalizeReturnData() and computeReturnMetrics().
 */
import { describe, expect, it } from 'vitest';
import { normalizeReturnData, computeReturnMetrics } from '../src/lib/returnProcessor';

/** Baseline return dataset from the specification (section 19). */
const BASELINE = [
  {
    'SKU': 'SKU-X', 'Product': 'Product X', 'Total Price': '500', 'Quantity': '2',
    'Return Requested Date': '2026-08-01', 'Return Type': 'Courier Return',
    'Return Reason': 'Customer refused delivery', 'Return Sub-reason': 'Not available',
    'Return Status': 'Completed',
  },
  {
    'SKU': 'SKU-Y', 'Product': 'Product Y', 'Total Price': '300', 'Quantity': '1',
    'Return Requested Date': '2026-08-02', 'Return Type': 'Customer Return',
    'Return Reason': 'Quality issue', 'Return Sub-reason': 'Defective',
    'Return Status': 'Completed',
  },
];

describe('normalizeReturnData — baseline dataset (spec section 19)', () => {
  const records = normalizeReturnData(BASELINE);

  it('normalizes both records', () => expect(records).toHaveLength(2));

  it('calculates refund as price × quantity', () => {
    expect(records[0].refundAmount).toBe(1000); // ₹500 × 2
    expect(records[1].refundAmount).toBe(300);  // ₹300 × 1
  });

  it('classifies courier returns as RTO', () => {
    expect(records[0].returnType).toBe('RTO');
    expect(records[1].returnType).toBe('Customer Return');
  });

  it('preserves reason, sub-reason and status', () => {
    expect(records[0].reason).toBe('Customer refused delivery');
    expect(records[0].subReason).toBe('Not available');
    expect(records[0].status).toBe('Completed');
  });

  it('parses the request date', () => {
    expect(records[0].requestDate).not.toBeNull();
    expect(records[0].requestDate!.toISOString().slice(0, 10)).toBe('2026-08-01');
  });
});

describe('computeReturnMetrics — baseline dataset (spec section 19)', () => {
  const records = normalizeReturnData(BASELINE);
  const m = computeReturnMetrics(records, { search: '', returnType: 'All' });

  it('counts 2 return records', () => expect(m.global.totalReturns).toBe(2));
  it('computes total refund = ₹1,300', () => expect(m.global.totalRefund).toBe(1300));
  it('computes average refund = ₹650', () => expect(m.global.avgRefund).toBe(650));
  it('computes RTO share = 50%', () => expect(m.global.rtoRate).toBe(50));
  it('computes customer return share = 50%', () => expect(m.global.customerReturnRate).toBe(50));
  it('counts 1 RTO and 1 customer return', () => {
    expect(m.global.rtoCount).toBe(1);
    expect(m.global.customerReturnCount).toBe(1);
  });
  it('ranks both reasons at 1 record each', () => {
    expect(m.topReasons).toHaveLength(2);
    expect(m.topReasons.every(r => r.count === 1)).toBe(true);
  });
  it('builds a daily trend with both dates', () => {
    expect(m.trendData.labels).toEqual(['2026-08-01', '2026-08-02']);
    expect(m.trendData.values).toEqual([1, 1]);
  });
});

describe('computeReturnMetrics — insight thresholds', () => {
  it('flags high RTO when share exceeds 40%', () => {
    const rows = Array.from({ length: 10 }, (_, i) => ({
      'SKU': `SKU-${i}`, 'Product': `P${i}`, 'Total Price': '100', 'Quantity': '1',
      'Return Requested Date': '2026-08-01',
      'Return Type': i < 5 ? 'Courier Return' : 'Customer Return',
      'Return Reason': `Reason ${i}`, 'Return Status': 'Completed',
    }));
    const m = computeReturnMetrics(normalizeReturnData(rows), { search: '', returnType: 'All' });
    expect(m.global.rtoRate).toBe(50);
    expect(m.insights.some((ins) => ins.text.includes('High RTO Alert'))).toBe(true);
  });

  it('does NOT flag RTO at exactly 40%', () => {
    const rows = Array.from({ length: 10 }, (_, i) => ({
      'SKU': `SKU-${i}`, 'Product': `P${i}`, 'Total Price': '100', 'Quantity': '1',
      'Return Requested Date': '2026-08-01',
      'Return Type': i < 4 ? 'Courier Return' : 'Customer Return',
      'Return Reason': `Reason ${i}`, 'Return Status': 'Completed',
    }));
    const m = computeReturnMetrics(normalizeReturnData(rows), { search: '', returnType: 'All' });
    expect(m.global.rtoRate).toBe(40);
    expect(m.insights.some(i => i.text.includes('High RTO Alert'))).toBe(false);
  });

  it('flags critical leakage when leading reason exceeds 30%', () => {
    const rows = [
      ...Array.from({ length: 4 }, (_, i) => ({ 'SKU': `S${i}`, 'Product': 'P', 'Total Price': '100', 'Quantity': '1', 'Return Type': 'Customer Return', 'Return Reason': 'Quality issue', 'Return Status': 'Done' })),
      ...Array.from({ length: 6 }, (_, i) => ({ 'SKU': `T${i}`, 'Product': 'P', 'Total Price': '100', 'Quantity': '1', 'Return Type': 'Customer Return', 'Return Reason': `Other ${i}`, 'Return Status': 'Done' })),
    ];
    const m = computeReturnMetrics(normalizeReturnData(rows), { search: '', returnType: 'All' });
    expect(m.insights.some(i => i.text.includes('Critical Leakage') && i.text.includes('40.0%'))).toBe(true);
  });

  it('flags SKU anomaly when leading SKU exceeds 15% of returns', () => {
    const rows = [
      ...Array.from({ length: 2 }, () => ({ 'SKU': 'HOT-SKU', 'Product': 'P', 'Total Price': '100', 'Quantity': '1', 'Return Type': 'Customer Return', 'Return Reason': 'R', 'Return Status': 'Done' })),
      ...Array.from({ length: 8 }, (_, i) => ({ 'SKU': `OTHER-${i}`, 'Product': 'P', 'Total Price': '100', 'Quantity': '1', 'Return Type': 'Customer Return', 'Return Reason': 'R', 'Return Status': 'Done' })),
    ];
    const m = computeReturnMetrics(normalizeReturnData(rows), { search: '', returnType: 'All' });
    expect(m.insights.some(i => i.text.includes('SKU Anomaly') && i.text.includes('HOT-SKU'))).toBe(true);
  });

  it('does NOT flag SKU anomaly at exactly 15%', () => {
    const rows = [
      ...Array.from({ length: 3 }, () => ({ 'SKU': 'HOT-SKU', 'Product': 'P', 'Total Price': '100', 'Quantity': '1', 'Return Type': 'Customer Return', 'Return Reason': 'R', 'Return Status': 'Done' })),
      ...Array.from({ length: 17 }, (_, i) => ({ 'SKU': `OTHER-${i}`, 'Product': 'P', 'Total Price': '100', 'Quantity': '1', 'Return Type': 'Customer Return', 'Return Reason': 'R', 'Return Status': 'Done' })),
    ];
    const m = computeReturnMetrics(normalizeReturnData(rows), { search: '', returnType: 'All' });
    expect(m.insights.some(i => i.text.includes('SKU Anomaly'))).toBe(false);
  });
});

describe('computeReturnMetrics — filtering', () => {
  const records = normalizeReturnData(BASELINE);

  it('filters by return type', () => {
    const m = computeReturnMetrics(records, { search: '', returnType: 'RTO' });
    expect(m.global.totalReturns).toBe(1);
    expect(m.global.totalRefund).toBe(1000);
    expect(m.global.rtoRate).toBe(100);
  });

  it('filters by search on SKU and product', () => {
    const bySku = computeReturnMetrics(records, { search: 'sku-x', returnType: 'All' });
    expect(bySku.global.totalReturns).toBe(1);
    const byProduct = computeReturnMetrics(records, { search: 'product y', returnType: 'All' });
    expect(byProduct.global.totalReturns).toBe(1);
  });

  it('returns empty metrics for no matches', () => {
    const m = computeReturnMetrics(records, { search: 'zzz', returnType: 'All' });
    expect(m.global.totalReturns).toBe(0);
    expect(m.global.totalRefund).toBe(0);
    expect(m.global.avgRefund).toBe(0);
    expect(m.global.rtoRate).toBe(0);
    expect(m.insights).toHaveLength(0);
  });
});

describe('normalizeReturnData — edge cases', () => {
  it('returns empty array for empty input', () => {
    expect(normalizeReturnData([])).toEqual([]);
  });

  it('defaults quantity to 1 and price to 0 when missing/invalid', () => {
    const [r] = normalizeReturnData([{ 'SKU': 'S1', 'Product': 'P', 'Total Price': 'abc', 'Quantity': '', 'Return Type': 'Customer Return', 'Return Reason': 'R', 'Return Status': 'S' }]);
    expect(r.price).toBe(0);
    expect(r.quantity).toBe(1);
    expect(r.refundAmount).toBe(0);
  });

  it('defaults missing reason to "Not Specified" and missing product to "Unknown Product"', () => {
    const [r] = normalizeReturnData([{ 'SKU': 'S1', 'Total Price': '100', 'Quantity': '1', 'Return Type': 'Customer Return', 'Return Status': 'S' }]);
    expect(r.reason).toBe('Not Specified');
    expect(r.product).toBe('Unknown Product');
  });

  it('filters rows with fewer than 3 non-empty values', () => {
    const rows = [
      { 'SKU': 'S1', 'Product': 'P', 'Total Price': '100', 'Quantity': '1', 'Return Type': 'Customer Return', 'Return Reason': 'R', 'Return Status': 'S' },
      { 'SKU': '', 'Product': '', 'Total Price': '', 'Quantity': '', 'Return Type': '', 'Return Reason': '', 'Return Status': '' },
    ];
    expect(normalizeReturnData(rows)).toHaveLength(1);
  });

  it('filters rows with an empty SKU when the SKU column exists', () => {
    const rows = [
      { 'SKU': 'S1', 'Product': 'P', 'Total Price': '100', 'Quantity': '1', 'Return Type': 'Customer Return', 'Return Reason': 'R', 'Return Status': 'S' },
      { 'SKU': '', 'Product': 'P2', 'Total Price': '200', 'Quantity': '1', 'Return Type': 'Customer Return', 'Return Reason': 'R2', 'Return Status': 'S2' },
    ];
    expect(normalizeReturnData(rows)).toHaveLength(1);
  });

  it('handles header aliases (Item Name, Price, Qty, Date)', () => {
    const rows = [{
      'SKU ID': 'S1', 'Item Name': 'Alias Product', 'Price': '250', 'Qty': '3',
      'Date': '2026-08-05', 'Return Type': 'Courier Return', 'Return Reason': 'R', 'Return Status': 'S',
    }];
    const [r] = normalizeReturnData(rows);
    expect(r.product).toBe('Alias Product');
    expect(r.refundAmount).toBe(750);
    expect(r.returnType).toBe('RTO');
    expect(r.requestDate!.toISOString().slice(0, 10)).toBe('2026-08-05');
  });

  it('caps topSkus at 50 entries', () => {
    const rows = Array.from({ length: 60 }, (_, i) => ({
      'SKU': `SKU-${i}`, 'Product': 'P', 'Total Price': '10', 'Quantity': '1',
      'Return Type': 'Customer Return', 'Return Reason': 'R', 'Return Status': 'S',
    }));
    const m = computeReturnMetrics(normalizeReturnData(rows), { search: '', returnType: 'All' });
    expect(m.topSkus).toHaveLength(50);
  });
});
