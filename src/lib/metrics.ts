/**
 * Metric glossary — plain-language definitions, formulas and source fields.
 * Used by KPI tooltips, the searchable glossary and export documentation.
 */
export interface MetricDefinition {
  key: string;
  name: string;
  short: string;
  formula: string;
  source: string;
  example: string;
  group: 'Sales' | 'Returns' | 'Concentration';
}

export const METRIC_GLOSSARY: MetricDefinition[] = [
  {
    key: 'gmv', name: 'Total GMV', group: 'Sales',
    short: 'Gross Merchandise Value — the total value of all ordered units before any cancellations or returns.',
    formula: 'Σ GMV across all report rows',
    source: 'Sales Report · GMV',
    example: '₹1,20,000',
  },
  {
    key: 'final-amount', name: 'Final Sale Amount', group: 'Sales',
    short: 'The realized revenue reported by Flipkart after cancellations and returns. SellerMetric uses this value directly, exactly as reported.',
    formula: 'Σ Final Sale Amount across all report rows',
    source: 'Sales Report · Final Sale Amount',
    example: '₹1,02,000',
  },
  {
    key: 'gross-units', name: 'Total Gross Units', group: 'Sales',
    short: 'All units ordered in the reporting period, before cancellations and returns.',
    formula: 'Σ Gross Units',
    source: 'Sales Report · Gross Units',
    example: '240 units',
  },
  {
    key: 'final-units', name: 'Final Sale Units', group: 'Sales',
    short: 'Units that became final sales after cancellations and returns.',
    formula: 'Σ Final Sale Units',
    source: 'Sales Report · Final Sale Units',
    example: '204 units',
  },
  {
    key: 'net-realization', name: 'Net Realization', group: 'Sales',
    short: 'The percentage of GMV that was realized as final sales. This is a rate — never a rupee amount.',
    formula: 'Final Sale Amount ÷ GMV × 100',
    source: 'Sales Report · Final Sale Amount, GMV',
    example: '₹1,02,000 ÷ ₹1,20,000 = 85%',
  },
  {
    key: 'cancel-rate', name: 'Cancellation Rate', group: 'Sales',
    short: 'The share of gross units that were cancelled before delivery.',
    formula: 'Cancellation Units ÷ Gross Units × 100',
    source: 'Sales Report · Cancellation Units, Gross Units',
    example: '12 ÷ 240 = 5%',
  },
  {
    key: 'return-rate', name: 'Return Rate', group: 'Sales',
    short: 'The share of gross units reported as returns in the Sales Report. This is separate from RTO share in the Return Report.',
    formula: 'Return Units ÷ Gross Units × 100',
    source: 'Sales Report · Return Units, Gross Units',
    example: '24 ÷ 240 = 10%',
  },
  {
    key: 'revenue-leakage', name: 'Revenue Leakage', group: 'Sales',
    short: 'The part of reported GMV removed by cancellations and returns before final sales. A focused sales-report view — not profit or settlement reconciliation.',
    formula: 'GMV − Final Sale Amount (reported Cancellation Amount + Return Amount shown separately)',
    source: 'Sales Report · GMV, Cancellation Amount, Return Amount, Final Sale Amount',
    example: '₹1,20,000 − ₹1,02,000 = ₹18,000',
  },
  {
    key: 'revenue-contribution', name: 'Revenue Contribution', group: 'Concentration',
    short: 'How much of total realized revenue a SKU or category produces.',
    formula: 'SKU Final Sale Amount ÷ Total Final Sale Amount × 100',
    source: 'Sales Report · Final Sale Amount',
    example: '₹12,000 ÷ ₹1,02,000 = 11.8%',
  },
  {
    key: 'top20', name: 'Top 20% SKU Contribution', group: 'Concentration',
    short: 'The share of realized revenue produced by the top 20% of SKUs (rounded up), ranked by final sale amount. High values mean revenue is concentrated in few products.',
    formula: 'Σ Final Sale Amount of top ⌈20% × SKU count⌉ SKUs ÷ Total Final Sale Amount × 100',
    source: 'Sales Report · SKU ID, Final Sale Amount',
    example: '82.4% from 8 of 40 SKUs',
  },
  {
    key: 'top3', name: 'Top 3 SKU Dependency', group: 'Concentration',
    short: 'The share of realized revenue from your three largest SKUs. High dependency increases exposure to stockouts and listing issues.',
    formula: 'Σ Final Sale Amount of top 3 SKUs ÷ Total Final Sale Amount × 100',
    source: 'Sales Report · SKU ID, Final Sale Amount',
    example: '54.1% from top 3 SKUs',
  },
  {
    key: 'total-returns', name: 'Total Return Records', group: 'Returns',
    short: 'The number of return records loaded from the Return Report. This counts records, not units — one record can contain multiple units.',
    formula: 'Count of normalized return records',
    source: 'Return Report · rows',
    example: '2 records',
  },
  {
    key: 'refund-leakage', name: 'Total Refund Leakage', group: 'Returns',
    short: 'Estimated refund exposure from return records, calculated from the price and quantity fields in the report. Not a settlement reconciliation.',
    formula: 'Σ (price × quantity) per return record',
    source: 'Return Report · Total Price, Quantity',
    example: '₹500×2 + ₹300×1 = ₹1,300',
  },
  {
    key: 'avg-refund', name: 'Average Refund', group: 'Returns',
    short: 'Mean refund exposure per return record.',
    formula: 'Total Refund Leakage ÷ Total Return Records',
    source: 'Return Report · Total Price, Quantity',
    example: '₹1,300 ÷ 2 = ₹650',
  },
  {
    key: 'rto-share', name: 'RTO Share', group: 'Returns',
    short: 'The share of loaded return records classified as courier returns (RTO — failed delivery). This is RTO ÷ returns, not RTO ÷ orders.',
    formula: 'RTO records ÷ all return records × 100',
    source: 'Return Report · Return Type (contains "courier")',
    example: '1 ÷ 2 = 50%',
  },
  {
    key: 'customer-return-share', name: 'Customer Return Share', group: 'Returns',
    short: 'The share of loaded return records that are post-delivery customer returns (non-courier).',
    formula: 'Customer return records ÷ all return records × 100',
    source: 'Return Report · Return Type',
    example: '1 ÷ 2 = 50%',
  },
];

export function findMetric(key: string): MetricDefinition | undefined {
  return METRIC_GLOSSARY.find(m => m.key === key);
}
