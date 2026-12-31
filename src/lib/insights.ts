/**
 * Sales insights engine — NEW SellerMetric 2.0 feature.
 *
 * Deterministic, rule-based analysis over the output of the existing
 * `processData()` engine. No calculation logic is reimplemented here; every
 * number shown comes directly from ProcessedData aggregates.
 *
 * Each insight answers: what happened, why it matters, which products are
 * affected, the measured financial impact (when available), and what to
 * investigate next. Recommendations are qualified — no invented root causes,
 * no guaranteed recoverable revenue.
 */
import type { ProcessedData } from './types';
import { pct } from './processData';
import { formatINR } from './format';

export type InsightSeverity = 'critical' | 'warning' | 'notice' | 'positive';

export interface SalesInsight {
  id: string;
  severity: InsightSeverity;
  title: string;
  detail: string;
  impact?: string;
  action: string;
  /** Target page to open the supporting data. */
  target: 'sales' | 'sku' | 'category' | 'trends' | 'leakage';
}

/** Minimum gross units for a SKU to be considered statistically meaningful in rate comparisons. */
const MIN_UNITS_FOR_RATE = 5;

export function generateSalesInsights(data: ProcessedData): SalesInsight[] {
  const insights: SalesInsight[] = [];
  if (data.totalSkuCount === 0 || data.totalGrossUnits === 0) return insights;

  // 1. Net realization / leakage
  const leakageAmt = data.totalGMV - data.totalFinalAmt;
  if (data.totalGMV > 0 && data.netRealization < 85) {
    insights.push({
      id: 'net-realization',
      severity: data.netRealization < 75 ? 'critical' : 'warning',
      title: `Net realization is ${data.netRealization.toFixed(1)}%`,
      detail: `Of ${formatINR(data.totalGMV)} in reported GMV, ${formatINR(leakageAmt)} did not become final sales. Returns account for ${formatINR(data.totalReturnAmt)} and cancellations for ${formatINR(data.totalCancelAmt)}.`,
      impact: formatINR(leakageAmt) + ' gross-to-final gap',
      action: 'Review the revenue leakage breakdown and the SKUs contributing most return and cancellation amount.',
      target: 'leakage',
    });
  }

  // 2. Revenue concentration (top 20% of SKUs)
  if (data.totalSkuCount >= 5 && data.top20Pct > 70) {
    insights.push({
      id: 'concentration',
      severity: data.top20Pct > 85 ? 'warning' : 'notice',
      title: `Top 20% of SKUs drive ${data.top20Pct.toFixed(1)}% of realized revenue`,
      detail: `${data.top20Count} of ${data.totalSkuCount} SKUs generate ${data.top20Pct.toFixed(1)}% of final sale amount. Heavy concentration increases exposure to stockouts and listing issues on a few products.`,
      action: 'Check availability and listing health of the top SKUs; consider whether demand is diversified enough.',
      target: 'sku',
    });
  }

  // 3. Top-3 dependency
  if (data.totalSkuCount >= 5 && data.top3Pct > 50) {
    insights.push({
      id: 'top3-dependency',
      severity: data.top3Pct > 65 ? 'warning' : 'notice',
      title: `Top 3 SKUs contribute ${data.top3Pct.toFixed(1)}% of final revenue`,
      detail: 'More than half of realized revenue comes from three products. A single stockout, price change, or return spike on one of them can move your totals materially.',
      action: 'Protect stock and listing quality for the top three SKUs; review their return and cancellation rates.',
      target: 'sku',
    });
  }

  // 4. High-return SKUs (above portfolio average, meaningful volume)
  const highRet: { sku: string; rate: number; ra: number; ru: number }[] = [];
  for (const sku of data.sortedSkuKeys) {
    const s = data.skus[sku];
    if (s.gu < MIN_UNITS_FOR_RATE) continue;
    const rate = pct(s.ru, s.gu);
    if (rate > data.globalRetAvg && rate > 0) {
      highRet.push({ sku, rate, ra: s.ra, ru: s.ru });
    }
  }
  highRet.sort((a, b) => b.ra - a.ra);
  if (highRet.length > 0 && data.globalRetAvg > 0) {
    const top = highRet[0];
    const shareOfReturns = data.totalReturnAmt > 0 ? pct(top.ra, data.totalReturnAmt) : 0;
    insights.push({
      id: 'high-return-sku',
      severity: top.rate > data.globalRetAvg * 2 ? 'critical' : 'warning',
      title: `${top.sku} has a ${top.rate.toFixed(1)}% return rate vs your ${data.globalRetAvg.toFixed(1)}% average`,
      detail: `${top.sku} accounts for ${formatINR(top.ra)} of your ${formatINR(data.totalReturnAmt)} reported return amount (${shareOfReturns.toFixed(1)}%). ${highRet.length} SKU${highRet.length > 1 ? 's have' : ' has'} an above-average return rate.`,
      impact: formatINR(top.ra) + ' return amount',
      action: `Open ${top.sku} in SKU analysis, then check its return reasons in the return report if loaded.`,
      target: 'sku',
    });
  }

  // 5. High-cancellation SKUs
  const highCan: { sku: string; rate: number; ca: number }[] = [];
  for (const sku of data.sortedSkuKeys) {
    const s = data.skus[sku];
    if (s.gu < MIN_UNITS_FOR_RATE) continue;
    const rate = pct(s.cu, s.gu);
    if (rate > data.globalCanAvg && rate > 0) highCan.push({ sku, rate, ca: s.ca });
  }
  highCan.sort((a, b) => b.ca - a.ca);
  if (highCan.length > 0 && data.globalCanAvg > 0) {
    const top = highCan[0];
    insights.push({
      id: 'high-cancel-sku',
      severity: top.rate > data.globalCanAvg * 2 ? 'warning' : 'notice',
      title: `${top.sku} has a ${top.rate.toFixed(1)}% cancellation rate vs your ${data.globalCanAvg.toFixed(1)}% average`,
      detail: `${top.sku} contributes ${formatINR(top.ca)} of ${formatINR(data.totalCancelAmt)} total cancellation amount. ${highCan.length} SKU${highCan.length > 1 ? 's have' : ' has'} an above-average cancellation rate.`,
      impact: formatINR(top.ca) + ' cancellation amount',
      action: 'Review stock accuracy and order handling for the flagged SKUs.',
      target: 'sku',
    });
  }

  // 6. Return spike day
  if (data.sortedDates.length >= 7 && data.maxRetVal > 0) {
    const totalRet = data.totalReturnUnits;
    const avgRet = totalRet / data.sortedDates.length;
    if (avgRet > 0 && data.maxRetVal > avgRet * 2) {
      insights.push({
        id: 'return-spike-day',
        severity: 'notice',
        title: `Return units spiked on ${data.maxRetDay}`,
        detail: `${data.maxRetVal} return units were reported on ${data.maxRetDay} — ${((data.maxRetVal / avgRet - 1) * 100).toFixed(0)}% above the daily average of ${avgRet.toFixed(1)}.`,
        action: 'Inspect daily trends for that date and check whether promotions or batch issues coincide.',
        target: 'trends',
      });
    }
  }

  // 7. Category concentration
  const cats = Object.entries(data.categories).sort((a, b) => b[1].fa - a[1].fa);
  if (cats.length >= 3 && data.totalFinalAmt > 0) {
    const topShare = pct(cats[0][1].fa, data.totalFinalAmt);
    if (topShare > 60) {
      insights.push({
        id: 'category-concentration',
        severity: 'notice',
        title: `${cats[0][0]} is ${topShare.toFixed(1)}% of realized revenue`,
        detail: `Your top category contributes ${formatINR(cats[0][1].fa)} of ${formatINR(data.totalFinalAmt)} final sale amount across ${cats.length} categories.`,
        action: 'Compare category-level return and cancellation rates before assuming the category itself is healthy.',
        target: 'category',
      });
    }
  }

  // 8. Positive: healthy realization
  if (data.totalGMV > 0 && data.netRealization >= 90 && insights.length === 0) {
    insights.push({
      id: 'healthy-realization',
      severity: 'positive',
      title: `Net realization is ${data.netRealization.toFixed(1)}%`,
      detail: `Only ${formatINR(leakageAmt)} of ${formatINR(data.totalGMV)} GMV was removed by returns and cancellations. No concentration or rate anomalies were flagged.`,
      action: 'Keep monitoring SKU-level rates as volume grows.',
      target: 'sales',
    });
  }

  return insights;
}
