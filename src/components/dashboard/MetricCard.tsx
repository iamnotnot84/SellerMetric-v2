import * as React from 'react';
import { ArrowDownRight, ArrowUpRight, Info, Minus } from 'lucide-react';
import { cn } from '@/components/ui/utils';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { findMetric } from '@/lib/metrics';
import { formatDeltaPct } from '@/lib/format';

export interface Delta {
  /** Relative % change, or percentage-point change when isPoints is true. */
  value: number;
  isPoints?: boolean;
  /** When true, a positive change is bad (e.g. return rate). */
  invert?: boolean;
}

export function MetricCard({
  label,
  value,
  sub,
  icon: Icon,
  delta,
  metricKey,
  tone = 'default',
  className,
}: {
  label: string;
  value: React.ReactNode;
  sub?: string;
  icon?: React.ElementType;
  delta?: Delta | null;
  metricKey?: string;
  tone?: 'default' | 'positive' | 'negative' | 'warning';
  className?: string;
}) {
  const toneRing = {
    default: '',
    positive: 'border-l-2 border-l-positive',
    negative: 'border-l-2 border-l-negative',
    warning: 'border-l-2 border-l-warning',
  }[tone];

  return (
    <div className={cn('print-surface group rounded-card border border-line bg-surface p-4 shadow-card', toneRing, className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-xs font-medium text-ink-muted">{label}</span>
        <span className="flex items-center gap-1">
          {metricKey && <MetricInfo metricKey={metricKey} />}
          {Icon && <Icon className="h-4 w-4 shrink-0 text-ink-faint" aria-hidden="true" />}
        </span>
      </div>
      <div className="tnum mt-2 text-[22px] font-semibold leading-tight tracking-tight text-ink">{value}</div>
      <div className="mt-1.5 flex items-center gap-2">
        {delta && <DeltaBadge delta={delta} />}
        {sub && <span className="truncate text-xs text-ink-faint">{sub}</span>}
      </div>
    </div>
  );
}

function DeltaBadge({ delta }: { delta: Delta }) {
  const good = delta.invert ? delta.value < 0 : delta.value > 0;
  const flat = Math.abs(delta.value) < 0.0001;
  const Icon = flat ? Minus : delta.value > 0 ? ArrowUpRight : ArrowDownRight;
  const label = delta.isPoints
    ? `${delta.value > 0 ? '+' : delta.value < 0 ? '-' : ''}${Math.abs(delta.value).toFixed(2)} pp`
    : formatDeltaPct(delta.value);
  return (
    <span
      className={cn(
        'tnum inline-flex items-center gap-0.5 text-xs font-semibold',
        flat ? 'text-ink-faint' : good ? 'text-positive' : 'text-negative',
      )}
    >
      <Icon className="h-3 w-3" aria-hidden="true" />
      {label}
    </span>
  );
}

/** Info button that opens a popover with the metric definition. */
export function MetricInfo({ metricKey, className }: { metricKey: string; className?: string }) {
  const metric = findMetric(metricKey);
  if (!metric) return null;
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`What is ${metric.name}?`}
          className={cn(
            'rounded-full p-0.5 text-ink-faint opacity-0 transition-opacity hover:text-ink-muted group-hover:opacity-100 focus-visible:opacity-100',
            className,
          )}
        >
          <Info className="h-3.5 w-3.5" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <p className="mb-2 text-sm font-semibold text-ink">{metric.name}</p>
        <div className="space-y-2 text-xs leading-relaxed">
          <p className="text-ink-muted">{metric.short}</p>
          <div>
            <span className="font-semibold text-ink-faint">Formula</span>
            <p className="tnum mt-0.5 rounded-md bg-canvas-deep px-2 py-1 font-mono text-[11px] text-ink">{metric.formula}</p>
          </div>
          <div>
            <span className="font-semibold text-ink-faint">Source field</span>
            <p className="mt-0.5 text-ink-muted">{metric.source}</p>
          </div>
          <div>
            <span className="font-semibold text-ink-faint">Example</span>
            <p className="tnum mt-0.5 text-ink-muted">{metric.example}</p>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
