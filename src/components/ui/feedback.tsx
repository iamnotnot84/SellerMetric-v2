import * as React from 'react';
import { AlertTriangle, Info, CheckCircle2, XCircle } from 'lucide-react';
import { cn } from './utils';

type AlertTone = 'info' | 'success' | 'warning' | 'danger';

const alertStyles: Record<AlertTone, { wrap: string; icon: React.ElementType; iconColor: string }> = {
  info: { wrap: 'border-info-line bg-info-soft', icon: Info, iconColor: 'text-info' },
  success: { wrap: 'border-positive-line bg-positive-soft', icon: CheckCircle2, iconColor: 'text-positive' },
  warning: { wrap: 'border-warning-line bg-warning-soft', icon: AlertTriangle, iconColor: 'text-warning' },
  danger: { wrap: 'border-negative-line bg-negative-soft', icon: XCircle, iconColor: 'text-negative' },
};

export function Alert({
  tone = 'info',
  title,
  children,
  className,
}: {
  tone?: AlertTone;
  title?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  const s = alertStyles[tone];
  const Icon = s.icon;
  return (
    <div role={tone === 'danger' ? 'alert' : 'status'} className={cn('flex items-start gap-3 rounded-card border p-3.5', s.wrap, className)}>
      <Icon className={cn('mt-0.5 h-4 w-4 shrink-0', s.iconColor)} aria-hidden="true" />
      <div className="min-w-0 flex-1 text-sm leading-relaxed text-ink">
        {title && <p className="font-medium">{title}</p>}
        {children && <div className={cn('text-ink-muted', title && 'mt-0.5')}>{children}</div>}
      </div>
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: React.ElementType;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col items-center justify-center rounded-card border border-dashed border-line-strong bg-surface px-6 py-12 text-center', className)}>
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-card bg-brand-soft">
        <Icon className="h-6 w-6 text-brand-500" aria-hidden="true" />
      </div>
      <h3 className="text-sm font-semibold text-ink">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-ink-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
