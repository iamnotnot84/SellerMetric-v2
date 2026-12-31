import * as React from 'react';
import { Command, CornerDownLeft, Search, ArrowUp, ArrowDown } from 'lucide-react';
import { cn } from '@/components/ui/utils';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { METRIC_GLOSSARY } from '@/lib/metrics';

export interface CommandItem {
  id: string;
  label: string;
  hint?: string;
  group: string;
  keywords?: string;
  run: () => void;
  icon?: React.ElementType;
}

export function CommandPalette({
  open,
  onOpenChange,
  items,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  items: CommandItem[];
}) {
  const [query, setQuery] = React.useState('');
  const [active, setActive] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (open) { setQuery(''); setActive(0); }
  }, [open]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(i =>
      i.label.toLowerCase().includes(q) ||
      i.group.toLowerCase().includes(q) ||
      (i.keywords ?? '').toLowerCase().includes(q),
    );
  }, [items, query]);

  const groups = React.useMemo(() => {
    const map = new Map<string, CommandItem[]>();
    for (const item of filtered) {
      const arr = map.get(item.group) ?? [];
      arr.push(item);
      map.set(item.group, arr);
    }
    return [...map.entries()];
  }, [filtered]);

  const flat = React.useMemo(() => groups.flatMap(([, arr]) => arr), [groups]);

  React.useEffect(() => { setActive(0); }, [query]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(a => Math.min(a + 1, flat.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(a => Math.max(a - 1, 0)); }
    else if (e.key === 'Enter') {
      e.preventDefault();
      const item = flat[active];
      if (item) { onOpenChange(false); item.run(); }
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showClose={false} className="top-[18%] max-w-xl -translate-y-0 p-0" aria-label="Command palette">
        <DialogTitle className="sr-only">Command palette</DialogTitle>
        <div className="flex items-center gap-2 border-b border-line px-3.5">
          <Search className="h-4 w-4 shrink-0 text-ink-faint" aria-hidden="true" />
          <input
            ref={inputRef}
            autoFocus
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Search pages, metrics, actions…"
            aria-label="Search commands"
            className="h-12 flex-1 bg-transparent text-sm text-ink placeholder:text-ink-faint focus:outline-none"
          />
          <kbd className="rounded border border-line bg-canvas-deep px-1.5 py-0.5 text-[10px] font-medium text-ink-faint">Esc</kbd>
        </div>
        <div className="scroll-slim max-h-[min(24rem,60vh)] overflow-y-auto p-1.5" role="listbox" aria-label="Commands">
          {flat.length === 0 && (
            <p className="px-3 py-8 text-center text-sm text-ink-faint">
              No results for “{query}”. Try a page name, metric, or action.
            </p>
          )}
          {groups.map(([group, arr]) => (
            <div key={group}>
              <p className="px-2.5 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wider text-ink-faint">{group}</p>
              {arr.map(item => {
                const idx = flat.indexOf(item);
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="option"
                    aria-selected={idx === active}
                    onMouseEnter={() => setActive(idx)}
                    onClick={() => { onOpenChange(false); item.run(); }}
                    className={cn(
                      'flex w-full items-center gap-2.5 rounded-control px-2.5 py-2 text-left text-sm',
                      idx === active ? 'bg-brand-soft text-ink' : 'text-ink-muted hover:bg-canvas-deep',
                    )}
                  >
                    {Icon && <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                    <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    {item.hint && <span className="shrink-0 text-[11px] text-ink-faint">{item.hint}</span>}
                    {idx === active && <CornerDownLeft className="h-3 w-3 shrink-0 text-ink-faint" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
        <div className="flex items-center gap-3 border-t border-line px-3.5 py-2 text-[10px] text-ink-faint">
          <span className="inline-flex items-center gap-1"><ArrowUp className="h-2.5 w-2.5" /><ArrowDown className="h-2.5 w-2.5" /> navigate</span>
          <span className="inline-flex items-center gap-1"><CornerDownLeft className="h-2.5 w-2.5" /> select</span>
          <span className="ml-auto inline-flex items-center gap-1"><Command className="h-2.5 w-2.5" />K to open anywhere</span>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** Build palette items from navigation + actions + glossary. */
export function buildPaletteItems(
  navigate: (page: string) => void,
  actions: { upload: () => void; export: () => void; toggleTheme: () => void; openGlossary: () => void; startDemo: () => void; exitDemo: () => void; isDemo: boolean },
): CommandItem[] {
  const pages: { id: string; label: string; group: string }[] = [
    { id: 'overview', label: 'Overview', group: 'Workspace' },
    { id: 'sales', label: 'Sales Analytics', group: 'Workspace' },
    { id: 'returns', label: 'Return Analytics', group: 'Workspace' },
    { id: 'sku', label: 'SKU Analysis', group: 'Performance' },
    { id: 'category', label: 'Category Analysis', group: 'Performance' },
    { id: 'trends', label: 'Daily Trends', group: 'Performance' },
    { id: 'leakage', label: 'Revenue Leakage', group: 'Performance' },
    { id: 'rto', label: 'RTO Analysis', group: 'Intelligence' },
    { id: 'reasons', label: 'Return Reasons', group: 'Intelligence' },
    { id: 'insights', label: 'Advanced Insights', group: 'Intelligence' },
    { id: 'compare', label: 'Compare Performance', group: 'Intelligence' },
    { id: 'manage', label: 'Manage Reports', group: 'Tools' },
    { id: 'help', label: 'Help and Guides', group: 'Tools' },
    { id: 'preferences', label: 'Preferences', group: 'Tools' },
  ];
  const items: CommandItem[] = pages.map(p => ({
    id: `nav-${p.id}`, label: `Go to ${p.label}`, group: 'Navigate', keywords: p.group, run: () => navigate(p.id),
  }));
  items.push(
    { id: 'act-upload', label: 'Upload a report', group: 'Actions', keywords: 'import file csv xlsx', run: actions.upload },
    { id: 'act-export', label: 'Export reports', group: 'Actions', keywords: 'download csv excel pdf print', run: actions.export },
    { id: 'act-theme', label: 'Toggle dark / light theme', group: 'Actions', keywords: 'appearance', run: actions.toggleTheme },
    { id: 'act-glossary', label: 'Open metric glossary', group: 'Actions', keywords: 'definitions formulas', run: actions.openGlossary },
    actions.isDemo
      ? { id: 'act-exit-demo', label: 'Exit demo mode', group: 'Actions', keywords: 'sample data', run: actions.exitDemo }
      : { id: 'act-demo', label: 'Explore live demo', group: 'Actions', keywords: 'sample data preview', run: actions.startDemo },
  );
  for (const m of METRIC_GLOSSARY.slice(0, 8)) {
    items.push({
      id: `metric-${m.key}`, label: m.name, hint: 'Metric', group: 'Metrics', keywords: m.short, run: actions.openGlossary,
    });
  }
  return items;
}
