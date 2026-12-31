/**
 * Demo datasets — synthetic Flipkart Sales and Return reports.
 *
 * These rows flow through the exact same `processData()` and
 * `normalizeReturnData()` engines as uploaded files, so demo numbers use
 * identical calculation semantics. Demo data is always clearly labeled in
 * the UI and is never mixed with uploaded reports.
 */
import type { RawRow, ReturnRecord, ProcessedData } from './types';
import { processData } from './processData';
import { normalizeReturnData } from './returnProcessor';
import { toStringRows } from './reportProcessing';

/** Deterministic PRNG so the demo is stable across reloads. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PRODUCT_POOL: { sku: string; product: string; category: string; price: number }[] = [
  { sku: 'FK-HK-0001', product: 'Stainless Steel Cookware Set (5 pcs)', category: 'Home & Kitchen', price: 1899 },
  { sku: 'FK-HK-0002', product: 'Non-Stick Frying Pan 24cm', category: 'Home & Kitchen', price: 749 },
  { sku: 'FK-HK-0003', product: 'Cotton Bedsheet Double Bed with 2 Pillows', category: 'Home & Kitchen', price: 1099 },
  { sku: 'FK-FA-0001', product: "Men's Cotton Round Neck T-Shirt", category: 'Fashion', price: 449 },
  { sku: 'FK-FA-0002', product: "Women's Kurti Printed Rayon", category: 'Fashion', price: 699 },
  { sku: 'FK-FA-0003', product: "Men's Slim Fit Jeans", category: 'Fashion', price: 1199 },
  { sku: 'FK-FA-0004', product: 'Running Shoes Lightweight', category: 'Fashion', price: 1499 },
  { sku: 'FK-BE-0001', product: 'Vitamin C Face Serum 30ml', category: 'Beauty', price: 599 },
  { sku: 'FK-BE-0002', product: 'Hair Oil Ayurvedic 200ml', category: 'Beauty', price: 349 },
  { sku: 'FK-BE-0003', product: 'Sunscreen SPF 50 PA+++', category: 'Beauty', price: 499 },
  { sku: 'FK-EL-0001', product: 'Wireless Earbuds Bluetooth 5.3', category: 'Electronics', price: 1799 },
  { sku: 'FK-EL-0002', product: 'USB-C Fast Charger 25W', category: 'Electronics', price: 899 },
  { sku: 'FK-EL-0003', product: 'Smart Watch Fitness Tracker', category: 'Electronics', price: 2499 },
  { sku: 'FK-SP-0001', product: 'Yoga Mat Anti-Skid 6mm', category: 'Sports', price: 649 },
  { sku: 'FK-SP-0002', product: 'Stainless Steel Water Bottle 1L', category: 'Sports', price: 399 },
  { sku: 'FK-TO-0001', product: 'Building Blocks Set 120 pcs', category: 'Toys', price: 899 },
  { sku: 'FK-TO-0002', product: 'Remote Control Car', category: 'Toys', price: 1299 },
  { sku: 'FK-BO-0001', product: 'Atomic Habits (Paperback)', category: 'Books', price: 399 },
  { sku: 'FK-GR-0001', product: 'Basmati Rice 5kg', category: 'Grocery', price: 649 },
  { sku: 'FK-GR-0002', product: 'Cold Pressed Groundnut Oil 1L', category: 'Grocery', price: 549 },
];

/** ~45 days of daily SKU rows with realistic cancellations and returns. */
export function generateDemoSalesRows(days = 45, seed = 20260819): RawRow[] {
  const rand = mulberry32(seed);
  const rows: RawRow[] = [];
  const end = new Date();
  end.setHours(0, 0, 0, 0);
  const start = new Date(end);
  start.setDate(start.getDate() - (days - 1));

  // Per-SKU demand profile: a few winners, a long tail, one problem SKU.
  const profiles = PRODUCT_POOL.map((p, i) => {
    const winner = i < 3;
    const problem = p.sku === 'FK-EL-0001'; // high-return electronics SKU
    return {
      ...p,
      baseDemand: winner ? 14 + rand() * 10 : 2 + rand() * 7,
      cancelProb: problem ? 0.09 : 0.03 + rand() * 0.04,
      returnProb: problem ? 0.22 : 0.05 + rand() * 0.08,
      weekendBoost: p.category === 'Fashion' || p.category === 'Beauty' ? 1.35 : 1,
    };
  });

  for (let day = 0; day < days; day++) {
    const date = new Date(start);
    date.setDate(start.getDate() + day);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    const dow = date.getDay();
    const weekend = dow === 0 || dow === 6 ? 1.25 : 1;
    // Gentle upward trend plus noise
    const trend = 1 + (day / days) * 0.18;

    for (const p of profiles) {
      const expected = p.baseDemand * weekend * p.weekendBoost * trend * (0.7 + rand() * 0.6);
      const grossUnits = Math.max(0, Math.round(expected));
      if (grossUnits === 0) continue;
      const gmv = Math.round(grossUnits * p.price * (0.97 + rand() * 0.06));
      const cancelUnits = Math.round(grossUnits * p.cancelProb * (0.5 + rand()));
      const returnUnits = Math.round(grossUnits * p.returnProb * (0.5 + rand()));
      const cu = Math.min(cancelUnits, grossUnits);
      const ru = Math.min(returnUnits, grossUnits - cu);
      const avgPrice = gmv / grossUnits;
      const ca = Math.round(cu * avgPrice);
      const ra = Math.round(ru * avgPrice);
      const fu = grossUnits - cu - ru;
      const fa = Math.max(0, gmv - ca - ra);
      rows.push({
        'SKU ID': p.sku,
        Category: p.category,
        'Order Date': key,
        'Gross Units': String(grossUnits),
        GMV: String(gmv),
        'Cancellation Units': String(cu),
        'Cancellation Amount': String(ca),
        'Return Units': String(ru),
        'Return Amount': String(ra),
        'Final Sale Units': String(fu),
        'Final Sale Amount': String(fa),
      });
    }
  }
  return rows;
}

const RETURN_REASONS = [
  { reason: 'Quality issue', sub: 'Defective on arrival' },
  { reason: 'Quality issue', sub: 'Poor build quality' },
  { reason: 'Wrong item sent', sub: 'Different variant delivered' },
  { reason: 'Not as described', sub: 'Colour differs from listing' },
  { reason: 'Size or fit issue', sub: 'Too small' },
  { reason: 'Size or fit issue', sub: 'Too large' },
  { reason: 'Damaged in transit', sub: 'Packaging torn' },
  { reason: 'Changed mind', sub: 'No longer needed' },
  { reason: 'Late delivery', sub: 'Arrived after expected date' },
];

/** ~120 return records across RTO and customer returns. */
export function generateDemoReturnRecords(seed = 77123): ReturnRecord[] {
  const rand = mulberry32(seed);
  const rows: Record<string, string>[] = [];
  const end = new Date();
  end.setHours(0, 0, 0, 0);

  const count = 118;
  for (let i = 0; i < count; i++) {
    const p = PRODUCT_POOL[Math.floor(rand() * PRODUCT_POOL.length)];
    // The earbuds SKU is the return problem child
    const sku = p.sku === 'FK-EL-0001' && rand() < 0.55 ? 'FK-EL-0001' : p.sku;
    const prod = PRODUCT_POOL.find(x => x.sku === sku) ?? p;
    const isRTO = rand() < (sku === 'FK-EL-0001' ? 0.62 : 0.38);
    const qty = rand() < 0.88 ? 1 : 2;
    const price = prod.price;
    const daysAgo = Math.floor(rand() * 44);
    const d = new Date(end);
    d.setDate(end.getDate() - daysAgo);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const r = isRTO
      ? { reason: 'Customer refused delivery', sub: 'Not available at address' }
      : RETURN_REASONS[Math.floor(rand() * RETURN_REASONS.length)];
    rows.push({
      'SKU': sku,
      'Product': prod.product,
      'Total Price': String(price),
      'Quantity': String(qty),
      'Return Requested Date': key,
      'Return Type': isRTO ? 'Courier Return' : 'Customer Return',
      'Return Reason': r.reason,
      'Return Sub-reason': r.sub,
      'Return Status': rand() < 0.75 ? 'Completed' : rand() < 0.5 ? 'In Progress' : 'Return Approved',
    });
  }
  return normalizeReturnData(rows);
}

export interface DemoDataset {
  salesRows: RawRow[];
  sales: ProcessedData;
  returnRecords: ReturnRecord[];
}

/** Build the complete demo dataset through the real engines. */
export function buildDemoDataset(): DemoDataset {
  const salesRows = generateDemoSalesRows();
  const sales = processData(salesRows);
  const returnRecords = generateDemoReturnRecords();
  return { salesRows, sales, returnRecords };
}

export { toStringRows };
