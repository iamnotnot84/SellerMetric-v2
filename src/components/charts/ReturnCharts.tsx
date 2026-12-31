import * as React from 'react';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import type { Chart as ChartJS } from 'chart.js';
import type { ReturnMetrics } from '@/lib/types';
import { useChartPalette } from '@/context/ThemeProvider';
import { formatINR } from '@/lib/format';
import { lineChartOptions, barChartOptions, doughnutOptions, tooltipConfig } from './common';

type ChartRef = React.RefObject<ChartJS<'line' | 'bar' | 'doughnut'> | null>;

// ============================================================================
// Daily return trend
// ============================================================================

export function ReturnTrendChart({ metrics, chartRef }: { metrics: ReturnMetrics; chartRef?: ChartRef }) {
  const p = useChartPalette();
  return (
    <Line
      ref={chartRef as never}
      data={{
        labels: metrics.trendData.labels,
        datasets: [{
          label: 'Return records',
          data: metrics.trendData.values,
          borderColor: p.warning,
          backgroundColor: p.warningSoft,
          fill: true,
          tension: 0.35,
          pointRadius: metrics.trendData.labels.length > 60 ? 0 : 2.5,
          pointBackgroundColor: p.warning,
          pointBorderColor: p.surface,
          pointBorderWidth: 1.5,
          pointHoverRadius: 5,
          borderWidth: 2,
        }],
      }}
      options={lineChartOptions(p, { label: 'Returns' })}
    />
  );
}

// ============================================================================
// RTO vs customer returns
// ============================================================================

export function ReturnTypeChart({ metrics, chartRef }: { metrics: ReturnMetrics; chartRef?: ChartRef }) {
  const p = useChartPalette();
  return (
    <Doughnut
      ref={chartRef as never}
      data={{
        labels: ['RTO (courier)', 'Customer returns'],
        datasets: [{
          data: [metrics.global.rtoCount, metrics.global.customerReturnCount],
          backgroundColor: [p.negative, p.brand],
          borderColor: p.surface,
          borderWidth: 2,
          hoverOffset: 4,
        }],
      }}
      options={{
        ...doughnutOptions(p),
        plugins: {
          ...doughnutOptions(p).plugins,
          tooltip: {
            ...tooltipConfig(p),
            callbacks: {
              label: (ctx) => {
                const total = metrics.global.totalReturns || 1;
                const v = Number(ctx.parsed ?? 0);
                return ` ${ctx.label}: ${v} records (${((v / total) * 100).toFixed(1)}%)`;
              },
            },
          },
        },
      }}
    />
  );
}

// ============================================================================
// Return reasons (horizontal bars)
// ============================================================================

export function ReasonChart({ metrics, count = 8, chartRef }: { metrics: ReturnMetrics; count?: number; chartRef?: ChartRef }) {
  const p = useChartPalette();
  const reasons = metrics.topReasons.slice(0, count);
  return (
    <Bar
      ref={chartRef as never}
      data={{
        labels: reasons.map(r => r.reason),
        datasets: [{
          label: 'Return records',
          data: reasons.map(r => r.count),
          backgroundColor: p.warning,
          hoverBackgroundColor: p.warning,
          borderRadius: 4,
          borderSkipped: false,
          barPercentage: 0.7,
        }],
      }}
      options={barChartOptions(p, { indexAxis: 'y' })}
    />
  );
}

// ============================================================================
// Most returned SKUs
// ============================================================================

export function TopReturnSkusChart({ metrics, count = 10, chartRef }: { metrics: ReturnMetrics; count?: number; chartRef?: ChartRef }) {
  const p = useChartPalette();
  const skus = metrics.topSkus.slice(0, count);
  return (
    <Bar
      ref={chartRef as never}
      data={{
        labels: skus.map(s => s.sku),
        datasets: [{
          label: 'Return records',
          data: skus.map(s => s.returns),
          backgroundColor: p.negative,
          hoverBackgroundColor: p.negative,
          borderRadius: 4,
          borderSkipped: false,
          barPercentage: 0.7,
        }],
      }}
      options={barChartOptions(p, { indexAxis: 'y' })}
    />
  );
}

// ============================================================================
// Refund impact by SKU
// ============================================================================

export function RefundBySkuChart({ metrics, count = 10, chartRef }: { metrics: ReturnMetrics; count?: number; chartRef?: ChartRef }) {
  const p = useChartPalette();
  const skus = [...metrics.topSkus].sort((a, b) => b.refund - a.refund).slice(0, count);
  return (
    <Bar
      ref={chartRef as never}
      data={{
        labels: skus.map(s => s.sku),
        datasets: [{
          label: 'Refund amount',
          data: skus.map(s => s.refund),
          backgroundColor: p.info,
          hoverBackgroundColor: p.info,
          borderRadius: 4,
          borderSkipped: false,
          barPercentage: 0.7,
        }],
      }}
      options={barChartOptions(p, { indexAxis: 'y', yFormat: formatINR })}
    />
  );
}
