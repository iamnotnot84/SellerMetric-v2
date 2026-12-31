import * as React from 'react';
import { AlertTriangle, AlertOctagon, Info, CheckCircle2, ArrowRight } from 'lucide-react';
import { cn } from '@/components/ui/utils';
import { Button } from '@/components/ui/button';
import type { SalesInsight, InsightSeverity } from '@/lib/insights';

const severityStyles: Record<InsightSeverity, { border: string; icon: React.ElementType; iconWrap: string }> = {
  critical: { border: 'border-l-negative', icon: AlertOctagon, iconWrap: 'bg-negative-soft text-negative' },
  warning: { border: 'border-l-warning', icon: AlertTriangle, iconWrap: 'bg-warning-soft text-warning' },
  notice: { border: 'border-l-info', icon: Info, iconWrap: 'bg-info-soft text-info' },
  positive: { border: 'border-l-positive', icon: CheckCircle2, iconWrap: 'bg-positive-soft text-positive' },
};

export function InsightCard({
  insight,
  onNavigate,
  compact = false,
}: {
  insight: SalesInsight;
  onNavigate?: (target: SalesInsight['target']) => void;
  compact?: boolean;
}) {
  const s = severityStyles[insight.severity];
  const Icon = s.icon;
  return (
    <div className={cn('print-surface rounded-card border border-line border-l-[3px] bg-surface p-4 shadow-card', s.border)}>
      <div className="flex items-start gap-3">
        <span className={cn('mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-control', s.iconWrap)}>
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h4 className="text-sm font-semibold leading-snug text-ink">{insight.title}</h4>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted">{insight.detail}</p>
          {!compact && (
            <p className="mt-2 text-xs leading-relaxed text-ink">
              <span className="font-medium">What to investigate: </span>
              {insight.action}
            </p>
          )}
          <div className="mt-2.5 flex items-center gap-3">
            {insight.impact && (
              <span className="tnum rounded-md bg-canvas-deep px-2 py-0.5 text-[11px] font-semibold text-ink">
                Measured impact: {insight.impact}
              </span>
            )}
            {onNavigate && (
              <Button variant="ghost" size="sm" className="h-6 gap-1 px-2 text-[11px]" onClick={() => onNavigate(insight.target)}>
                View supporting data <ArrowRight className="h-3 w-3" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Return-report insight (from the existing returnProcessor engine). */
export function ReturnInsightCard({ insight }: { insight: { type: 'danger' | 'warning' | 'info'; text: string } }) {
  const map = {
    danger: { border: 'border-l-negative', icon: AlertOctagon, iconWrap: 'bg-negative-soft text-negative' },
    warning: { border: 'border-l-warning', icon: AlertTriangle, iconWrap: 'bg-warning-soft text-warning' },
    info: { border: 'border-l-info', icon: Info, iconWrap: 'bg-info-soft text-info' },
  }[insight.type];
  const Icon = map.icon;
  return (
    <div className={cn('print-surface rounded-card border border-line border-l-[3px] bg-surface p-3.5 shadow-card', map.border)}>
      <div className="flex items-start gap-2.5">
        <span className={cn('flex h-6 w-6 shrink-0 items-center justify-center rounded-control', map.iconWrap)}>
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
        <p className="text-xs leading-relaxed text-ink">{insight.text}</p>
      </div>
    </div>
  );
}
