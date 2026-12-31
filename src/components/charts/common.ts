import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  type ChartOptions,
} from 'chart.js';
import type { ChartPalette } from '@/context/ThemeProvider';
import { formatINR, formatNumber, formatDateShort } from '@/lib/format';

// Register Chart.js components once. Every chart module imports from this
// file, so registration is guaranteed before the first chart renders.
ChartJS.register(
  CategoryScale, LinearScale, BarElement, LineElement,
  PointElement, ArcElement, Title, Tooltip, Legend, Filler,
);

/** Shared tooltip styling for all charts. */
export function tooltipConfig(p: ChartPalette) {
  return {
    backgroundColor: p.tooltipBg,
    titleColor: p.ink,
    bodyColor: p.inkMuted,
    borderColor: p.tooltipBorder,
    borderWidth: 1,
    titleFont: { size: 12, weight: 'bold' as const },
    bodyFont: { size: 11 },
    padding: 10,
    cornerRadius: 8,
    displayColors: true,
    boxPadding: 4,
  };
}

export function baseScaleOptions(p: ChartPalette, opts: { yBeginZero?: boolean; yFormat?: (v: number) => string } = {}) {
  return {
    x: {
      grid: { display: false },
      ticks: { color: p.axis, font: { size: 10 }, maxRotation: 0, autoSkip: true, maxTicksLimit: 8 },
    },
    y: {
      beginAtZero: opts.yBeginZero ?? true,
      grid: { color: p.grid },
      ticks: {
        color: p.axis,
        font: { size: 10 },
        callback: (v: string | number) => (opts.yFormat ? opts.yFormat(Number(v)) : formatNumber(Number(v))),
        maxTicksLimit: 6,
      },
    },
  };
}

/** Common line-chart options with INR-formatted tooltips. */
export function lineChartOptions(p: ChartPalette, opts: { label?: string; yFormat?: (v: number) => string } = {}): ChartOptions<'line'> {
  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { intersect: false, mode: 'index' },
    plugins: {
      legend: { display: false },
      tooltip: {
        ...tooltipConfig(p),
        callbacks: {
          label: (ctx) => {
            const v = Number(ctx.parsed.y ?? 0);
            return ` ${opts.label ?? 'Value'}: ${opts.yFormat ? opts.yFormat(v) : formatNumber(v)}`;
          },
        },
      },
    },
    scales: baseScaleOptions(p, { yFormat: opts.yFormat }),
  };
}

/** Common bar-chart options. */
export function barChartOptions(p: ChartPalette, opts: { indexAxis?: 'x' | 'y'; yFormat?: (v: number) => string; legend?: boolean } = {}): ChartOptions<'bar'> {
  return {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: opts.indexAxis ?? 'x',
    plugins: {
      legend: opts.legend
        ? { labels: { color: p.inkMuted, boxWidth: 10, boxHeight: 10, padding: 14, font: { size: 11 } } }
        : { display: false },
      tooltip: {
        ...tooltipConfig(p),
        callbacks: {
          label: (ctx) => {
            const v = Number(opts.indexAxis === 'y' ? ctx.parsed.x ?? 0 : ctx.parsed.y ?? 0);
            return ` ${ctx.dataset.label ?? 'Value'}: ${opts.yFormat ? opts.yFormat(v) : formatNumber(v)}`;
          },
        },
      },
    },
    scales: opts.indexAxis === 'y'
      ? {
          x: { beginAtZero: true, grid: { color: p.grid }, ticks: { color: p.axis, font: { size: 10 }, callback: (v: string | number) => (opts.yFormat ? opts.yFormat(Number(v)) : formatNumber(Number(v))), maxTicksLimit: 5 } },
          y: { grid: { display: false }, ticks: { color: p.axis, font: { size: 10 } } },
        }
      : baseScaleOptions(p, { yFormat: opts.yFormat }),
  };
}

/** Common doughnut/pie options. */
export function doughnutOptions(p: ChartPalette): ChartOptions<'doughnut'> {
  return {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '62%',
    plugins: {
      legend: { position: 'bottom', labels: { color: p.inkMuted, boxWidth: 10, boxHeight: 10, padding: 12, font: { size: 11 } } },
      tooltip: {
        ...tooltipConfig(p),
        callbacks: {
          label: (ctx) => ` ${ctx.label}: ${formatINR(Number(ctx.parsed))}`,
        },
      },
    },
  };
}

export { formatINR, formatNumber, formatDateShort };
