import * as React from 'react';
import { DayPicker, type DateRange as DayPickerRange } from 'react-day-picker';
import 'react-day-picker/style.css';
import { CalendarDays, ChevronDown } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/components/ui/utils';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { resolveDateRangePreset, type DateRange, type DateRangePreset } from '@/lib/filtering';

const PRESETS: { key: DateRangePreset; label: string }[] = [
  { key: 'entire', label: 'Entire report' },
  { key: 'today', label: 'Today' },
  { key: 'yesterday', label: 'Yesterday' },
  { key: 'last7', label: 'Last 7 days' },
  { key: 'last30', label: 'Last 30 days' },
  { key: 'last90', label: 'Last 90 days' },
  { key: 'thisMonth', label: 'This month' },
  { key: 'prevMonth', label: 'Previous month' },
];

function toDate(key: string | null): Date | undefined {
  if (!key) return undefined;
  const d = new Date(`${key}T00:00:00`);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

function toKey(d: Date | undefined): string | null {
  if (!d) return null;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function DateRangePicker({
  value,
  onChange,
  label = 'Date range',
  disabledDatesNote,
}: {
  value: DateRange;
  onChange: (r: DateRange) => void;
  label?: string;
  /** e.g. "Uses order dates" / "Uses return request dates" */
  disabledDatesNote?: string;
}) {
  const [open, setOpen] = React.useState(false);
  const [month, setMonth] = React.useState<Date>(() => toDate(value.from) ?? new Date());

  const dpRange: DayPickerRange | undefined = value.preset === 'custom'
    ? { from: toDate(value.from), to: toDate(value.to) }
    : (value.from || value.to)
      ? { from: toDate(value.from), to: toDate(value.to) }
      : undefined;

  const display = React.useMemo(() => {
    if (value.preset !== 'custom') {
      const preset = PRESETS.find(p => p.key === value.preset);
      return preset?.label ?? 'Entire report';
    }
    if (value.from && value.to) {
      const a = toDate(value.from); const b = toDate(value.to);
      if (a && b) return `${format(a, 'dd MMM')} – ${format(b, 'dd MMM yyyy')}`;
    }
    return 'Custom range';
  }, [value]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="secondary" size="sm" aria-label={`${label}: ${display}`} className="gap-1.5">
          <CalendarDays className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
          <span className="max-w-[160px] truncate">{display}</span>
          <ChevronDown className="h-3 w-3 text-ink-faint" aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="end">
        <div className="flex flex-col sm:flex-row">
          <div className="flex shrink-0 flex-row gap-1 border-b border-line p-2 sm:w-40 sm:flex-col sm:border-b-0 sm:border-r" role="group" aria-label="Date presets">
            {PRESETS.map(p => (
              <button
                key={p.key}
                type="button"
                onClick={() => {
                  const r = resolveDateRangePreset(p.key);
                  onChange({ preset: p.key, from: r.from, to: r.to });
                  if (p.key !== 'custom') setOpen(false);
                }}
                className={cn(
                  'rounded-control px-2.5 py-1.5 text-left text-xs font-medium transition-colors',
                  value.preset === p.key ? 'bg-brand-soft text-brand-600 dark:text-brand-300' : 'text-ink-muted hover:bg-canvas-deep hover:text-ink',
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
          <div className="p-3">
            <DayPicker
              mode="range"
              selected={dpRange}
              month={month}
              onMonthChange={setMonth}
              numberOfMonths={1}
              onSelect={(r) => {
                if (r?.from && r?.to) {
                  onChange({ preset: 'custom', from: toKey(r.from), to: toKey(r.to) });
                  setOpen(false);
                } else if (r?.from) {
                  onChange({ preset: 'custom', from: toKey(r.from), to: null });
                }
              }}
              classNames={{
                root: 'm-0 text-xs',
                month_caption: 'mb-2 flex items-center justify-center text-sm font-semibold text-ink',
                weekdays: 'mb-1',
                weekday: 'w-8 py-1 text-center text-[10px] font-semibold uppercase text-ink-faint',
                day: 'p-0',
                day_button: 'h-8 w-8 rounded-md text-xs text-ink hover:bg-brand-soft hover:text-brand-600',
                selected: 'bg-brand-500 text-white hover:bg-brand-600',
                range_start: 'rounded-l-md',
                range_end: 'rounded-r-md',
                range_middle: 'bg-brand-soft text-brand-600 dark:text-brand-300',
                outside: 'text-ink-faint',
                disabled: 'text-ink-faint opacity-40',
                nav: 'absolute inset-x-3 top-3 flex justify-between',
                button_previous: 'rounded p-1 text-ink-muted hover:bg-canvas-deep',
                button_next: 'rounded p-1 text-ink-muted hover:bg-canvas-deep',
              }}
            />
            {disabledDatesNote && (
              <p className="mt-2 border-t border-line pt-2 text-[11px] text-ink-faint">{disabledDatesNote}</p>
            )}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
