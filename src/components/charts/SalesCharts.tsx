import * as React from 'react';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import type { Chart as ChartJS } from 'chart.js';
import type { ProcessedData } from '@/lib/types';
import { useChartPalette } from '@/context/ThemeProvider';
import { pct } from '@/lib/processData';
import { formatINR, formatPct } from '@/lib/format';
import { lineChartOptions, barChartOptions, doughnutOptions, tooltipConfig } from './common';

type ChartRef = React.RefObject<ChartJS<'line' | 'bar' | 'doughnut'> | null>;

// ============================================================================
// Daily revenue trend
// ============================================================================

export function RevenueTrendChart({ data, chartRef }: { data: ProcessedData; chartRef?: ChartRef }) {
  const p = useChartPalette();
  const labels = data.sortedDates;
  return (
    <Line
      ref={chartRef as never}
      data={{
        labels,
        datasets: [{
          label: 'Final Sale Amount',
          data: labels.map(d => data.dates[d].fa),
          borderColor: p.brand,
          backgroundColor: p.brandSoft,
          fill: true,
          tension: 0.35,
          pointRadius: labels.length > 60 ? 0 : 2.5,
          pointBackgroundColor: p.brand,
          pointBorderColor: p.surface,
          pointBorderWidth: 1.5,
          pointHoverRadius: 5,
          borderWidth: 2,
        }],
      }}
      options={lineChartOptions(p, { label: 'Final sale', yFormat: formatINR })}
    />
  );
}

// ============================================================================
// Gross vs final daily
// ============================================================================

export function GrossVsFinalChart({ data, chartRef }: { data: ProcessedData; chartRef?: ChartRef }) {
  const p = useChartPalette();
  const labels = data.sortedDates;
  return (
    <Line
      ref={chartRef as never}
      data={{
        labels,
        datasets: [
          {
            label: 'GMV (gross)',
            data: labels.map(d => data.dates[d].gmv),
            borderColor: p.inkMuted,
            backgroundColor: 'transparent',
            borderDash: [4, 4],
            tension: 0.3,
            pointRadius: 0,
            borderWidth: 1.5,
          },
          {
            label: 'Final sale',
            data: labels.map(d => data.dates[d].fa),
            borderColor: p.brand,
            backgroundColor: p.brandSoft,
            fill: true,
            tension: 0.35,
            pointRadius: labels.length > 60 ? 0 : 2.5,
            pointBackgroundColor: p.brand,
            pointBorderColor: p.surface,
            pointBorderWidth: 1.5,
            borderWidth: 2,
          },
        ],
      }}
      options={{
        ...lineChartOptions(p, { label: 'Amount', yFormat: formatINR }),
        plugins: {
          ...lineChartOptions(p).plugins,
          legend: { display: true, labels: { color: p.inkMuted, boxWidth: 12, padding: 14, font: { size: 11 } } },
        },
      }}
    />
  );
}

// ============================================================================
// Revenue by category (horizontal bars)
// ============================================================================

export function CategoryRevenueChart({ data, chartRef }: { data: ProcessedData; chartRef?: ChartRef }) {
  const p = useChartPalette();
  const entries = Object.entries(data.categories).sort((a, b) => b[1].fa - a[1].fa);
  return (
    <Bar
      ref={chartRef as never}
      data={{
        labels: entries.map(([c]) => c),
        datasets: [{
          label: 'Final Sale Amount',
          data: entries.map(([, v]) => v.fa),
          backgroundColor: p.brand,
          hoverBackgroundColor: p.brand,
          borderRadius: 4,
          borderSkipped: false,
          barPercentage: 0.72,
        }],
      }}
      options={barChartOptions(p, { indexAxis: 'y', yFormat: formatINR })}
    />
  );
}

// ============================================================================
// Revenue leakage doughnut
// ============================================================================

export function LeakageChart({ data, chartRef }: { data: ProcessedData; chartRef?: ChartRef }) {
  const p = useChartPalette();
  return (
    <Doughnut
      ref={chartRef as never}
      data={{
        labels: ['Final realized', 'Lost to returns', 'Lost to cancellations'],
        datasets: [{
          data: [data.totalFinalAmt, data.totalReturnAmt, data.totalCancelAmt],
          backgroundColor: [p.positive, p.warning, p.negative],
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
                const total = data.totalGMV || 1;
                const v = Number(ctx.parsed ?? 0);
                return ` ${ctx.label}: ${formatINR(v)} (${pct(v, total).toFixed(1)}% of GMV)`;
              },
            },
          },
        },
      }}
    />
  );
}

// ============================================================================
// Top SKUs by revenue (horizontal bars)
// ============================================================================

export function TopSkusChart({ data, count = 10, chartRef }: { data: ProcessedData; count?: number; chartRef?: ChartRef }) {
  const p = useChartPalette();
  const keys = data.sortedSkuKeys.slice(0, count);
  return (
    <Bar
      ref={chartRef as never}
      data={{
        labels: keys,
        datasets: [{
          label: 'Final Sale Amount',
          data: keys.map(s => data.skus[s].fa),
          backgroundColor: p.brand,
          hoverBackgroundColor: p.brand,
          borderRadius: 4,
          borderSkipped: false,
          barPercentage: 0.7,
        }],
      }}
      options={barChartOptions(p, { indexAxis: 'y', yFormat: formatINR })}
    />
  );
}

// ============================================================================
// Returns vs cancellations by category (grouped bars)
// ============================================================================

export function ReturnsVsCancellationsChart({ data, chartRef }: { data: ProcessedData; chartRef?: ChartRef }) {
  const p = useChartPalette();
  const cats = Object.keys(data.categories).sort((a, b) => data.categories[b].ru + data.categories[b].cu - (data.categories[a].ru + data.categories[a].cu));
  return (
    <Bar
      ref={chartRef as never}
      data={{
        labels: cats,
        datasets: [
          {
            label: 'Return units',
            data: cats.map(c => data.categories[c].ru),
            backgroundColor: p.warning,
            borderRadius: 3,
            borderSkipped: false,
          },
          {
            label: 'Cancellation units',
            data: cats.map(c => data.categories[c].cu),
            backgroundColor: p.negative,
            borderRadius: 3,
            borderSkipped: false,
          },
        ],
      }}
      options={barChartOptions(p, { legend: true })}
    />
  );
}

// ============================================================================
// Revenue waterfall: GMV → −cancellations → −returns → final
// ============================================================================

export function RevenueWaterfallChart({ data, chartRef }: { data: ProcessedData; chartRef?: ChartRef }) {
  const p = useChartPalette();
  // Floating bars: [start, end] pairs
  const gmv = data.totalGMV;
  const afterCancel = gmv - data.totalCancelAmt;
  const final = data.totalFinalAmt;
  const bars = [
    { label: 'GMV', range: [0, gmv], color: p.brand },
    { label: 'Cancellations', range: [afterCancel, gmv], color: p.negative },
    { label: 'Returns', range: [final, afterCancel], color: p.warning },
    { label: 'Final sale', range: [0, final], color: p.positive },
  ];
  return (
    <Bar
      ref={chartRef as never}
      data={{
        labels: bars.map(b => b.label),
        datasets: [{
          label: 'Revenue (INR)',
          data: bars.map(b => b.range),
          backgroundColor: bars.map(b => b.color),
          borderRadius: 4,
          borderSkipped: false,
          barPercentage: 0.55,
        }],
      }}
      options={{
        ...barChartOptions(p, { yFormat: formatINR }),
        plugins: {
          ...barChartOptions(p).plugins,
          tooltip: {
            ...tooltipConfig(p),
            callbacks: {
              label: (ctx) => {
                const range = ctx.parsed.y as unknown as [number, number];
                const a = Number(range?.[0] ?? 0);
                const b = Number(range?.[1] ?? 0);
                return ` ${formatINR(Math.abs(b - a))}`;
              },
            },
          },
        },
      }}
    />
  );
}

// ============================================================================
// Revenue concentration (cumulative share by ranked SKU)
// ============================================================================

export function RevenueConcentrationChart({ data, chartRef }: { data: ProcessedData; chartRef?: ChartRef }) {
  const p = useChartPalette();
  const keys = data.sortedSkuKeys;
  const total = data.totalFinalAmt || 1;
  const points = 40;
  const step = Math.max(1, Math.floor(keys.length / points));
  const labels: string[] = [];
  const cumulative: number[] = [];
  let sum = 0;
  for (let i = 0; i < keys.length; i += step) {
    sum += data.skus[keys[i]].fa;
    labels.push(`${i + 1}`);
    cumulative.push((sum / total) * 100);
  }
  if (keys.length > 0 && labels[labels.length - 1] !== String(keys.length)) {
    labels.push(String(keys.length));
    cumulative.push(100);
  }
  return (
    <Line
      ref={chartRef as never}
      data={{
        labels,
        datasets: [{
          label: 'Cumulative revenue share',
          data: cumulative,
          borderColor: p.info,
          backgroundColor: p.infoSoft,
          fill: true,
          tension: 0.2,
          pointRadius: 0,
          borderWidth: 2,
        }],
      }}
      options={{
        ...lineChartOptions(p, { label: 'Share', yFormat: (v: number) => formatPct(v, 0) }),
        scales: {
          x: { grid: { display: false }, ticks: { color: p.axis, font: { size: 10 }, maxTicksLimit: 8 }, title: { display: true, text: 'SKUs (ranked by revenue)', color: p.axis, font: { size: 10 } } },
          y: { beginAtZero: true, max: 100, grid: { color: p.grid }, ticks: { color: p.axis, font: { size: 10 }, callback: (v: string | number) => `${v}%`, maxTicksLimit: 6 } },
        },
      }}
    />
  );
}
