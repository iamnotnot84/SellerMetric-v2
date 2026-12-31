import * as React from 'react';
import { cn } from './utils';

type Tone = 'neutral' | 'brand' | 'positive' | 'negative' | 'warning' | 'info';

const tones: Record<Tone, string> = {
  neutral: 'bg-canvas-deep text-ink-muted border-line',
  brand: 'bg-brand-soft text-brand-600 dark:text-brand-300 border-brand-line',
  positive: 'bg-positive-soft text-positive border-positive-line',
  negative: 'bg-negative-soft text-negative border-negative-line',
  warning: 'bg-warning-soft text-warning border-warning-line',
  info: 'bg-info-soft text-info border-info-line',
};

export function Badge({
  className,
  tone = 'neutral',
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium leading-4',
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
