import * as React from 'react';
import { Download, Maximize2, Minimize2, Info } from 'lucide-react';
import { cn } from '@/components/ui/utils';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { downloadChartPng } from '@/lib/export';

export interface ChartCardProps {
  title: string;
  description?: string;
  /** Chart.js instance ref for PNG export. */
  chartRef?: React.RefObject<unknown>;
  children: React.ReactNode;
  className?: string;
  height?: number;
  actions?: React.ReactNode;
}

export function ChartCard({ title, description, chartRef, children, className, height = 260, actions }: ChartCardProps) {
  const [full, setFull] = React.useState(false);

  React.useEffect(() => {
    if (!full) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setFull(false); };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [full]);

  const download = () => {
    const chart = (chartRef as React.RefObject<{ toBase64Image?: () => string }> | undefined)?.current;
    if (chart && typeof chart.toBase64Image === 'function') {
      downloadChartPng(chart as { toBase64Image: () => string }, title.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
    }
  };

  return (
    <div
      className={cn(
        'print-surface flex flex-col rounded-card border border-line bg-surface shadow-card',
        full && 'fixed inset-4 z-50 shadow-overlay',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3 border-b border-line px-4 py-3">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold text-ink">{title}</h3>
          {description && <p className="mt-0.5 truncate text-xs text-ink-faint">{description}</p>}
        </div>
        <div className="no-print flex shrink-0 items-center gap-0.5">
          {description && (
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" aria-label={`About ${title}`} className="h-7 w-7">
                  <Info className="h-3.5 w-3.5" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-72">
                <p className="text-xs leading-relaxed text-ink-muted">{description}</p>
              </PopoverContent>
            </Popover>
          )}
          {chartRef && (
            <Button variant="ghost" size="icon" aria-label={`Download ${title} as PNG`} className="h-7 w-7" onClick={download}>
              <Download className="h-3.5 w-3.5" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            aria-label={full ? 'Exit full screen' : 'View full screen'}
            className="h-7 w-7"
            onClick={() => setFull(f => !f)}
          >
            {full ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </Button>
          {actions}
        </div>
      </div>
      <div className="flex-1 p-4" style={full ? undefined : { minHeight: height }}>
        <div className={cn('relative w-full', full ? 'h-[calc(100%-0px)]' : '')} style={full ? { height: 'calc(100vh - 12rem)' } : { height }}>
          {children}
        </div>
      </div>
    </div>
  );
}
