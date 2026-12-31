import * as React from 'react';
import { BookOpen, ShieldCheck, ExternalLink, Search, CircleHelp } from 'lucide-react';
import { SectionTitle } from './shared';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { METRIC_GLOSSARY } from '@/lib/metrics';
import { formatDateDisplay } from '@/lib/format';

const SHORTCUTS: { keys: string[]; label: string }[] = [
  { keys: ['⌘', 'K'], label: 'Open command palette' },
  { keys: ['⌘', 'U'], label: 'Upload a report' },
  { keys: ['⌘', 'E'], label: 'Open export menu' },
  { keys: ['?'], label: 'Open this help page' },
  { keys: ['Esc'], label: 'Close dialog or drawer' },
];

export function HelpPage() {
  const [query, setQuery] = React.useState('');
  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return METRIC_GLOSSARY;
    return METRIC_GLOSSARY.filter(m =>
      m.name.toLowerCase().includes(q) || m.short.toLowerCase().includes(q) || m.formula.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <div className="space-y-5">
      <section aria-label="Keyboard shortcuts">
        <SectionTitle title="Keyboard shortcuts" description="Move through the dashboard without the mouse" />
        <Card>
          <CardContent className="p-0">
            <ul className="divide-y divide-line">
              {SHORTCUTS.map(s => (
                <li key={s.label} className="flex items-center justify-between gap-4 px-4 py-2.5">
                  <span className="text-[13px] text-ink">{s.label}</span>
                  <span className="flex shrink-0 gap-1">
                    {s.keys.map(k => (
                      <kbd key={k} className="rounded border border-line bg-canvas-deep px-1.5 py-0.5 text-[11px] font-medium text-ink-muted">
                        {k}
                      </kbd>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </section>

      <section aria-label="Metric glossary">
        <SectionTitle title="Metric glossary" description="Every metric, its formula and source field — in plain language" />
        <div className="relative mb-3 max-w-sm">
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint" aria-hidden="true" />
          <Input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search metrics…" className="h-8 pl-8 text-xs" aria-label="Search metric glossary" />
        </div>
        <div className="grid gap-3 lg:grid-cols-2">
          {filtered.map(m => (
            <Card key={m.key}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-sm">{m.name}</CardTitle>
                  <span className="rounded-full bg-canvas-deep px-2 py-0.5 text-[10px] font-medium text-ink-faint">{m.group}</span>
                </div>
                <CardDescription>{m.short}</CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="tnum rounded-md bg-canvas-deep px-2.5 py-1.5 font-mono text-[11px] text-ink">{m.formula}</p>
                <p className="mt-2 text-[11px] text-ink-faint">Source: {m.source}</p>
                <p className="tnum mt-0.5 text-[11px] text-ink-faint">Example: {m.example}</p>
              </CardContent>
            </Card>
          ))}
        </div>
        {filtered.length === 0 && (
          <p className="rounded-card border border-line bg-surface px-4 py-8 text-center text-sm text-ink-faint">
            No metrics match &ldquo;{query}&rdquo;.
          </p>
        )}
      </section>

      <section aria-label="Seller guides">
        <SectionTitle title="Seller guides" description="Methodology-first guides on the public site" />
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            { href: '/blog/flipkart-sales-report-analysis', title: 'Analyze a Flipkart Sales Report', desc: 'Revenue waterfall, realization, SKU and date drill-downs.' },
            { href: '/blog/flipkart-return-report-analysis', title: 'Analyze a Flipkart Return Report', desc: 'RTO vs customer returns, refund exposure, reasons.' },
            { href: '/blog/flipkart-sku-analysis', title: 'Find your best and worst SKUs', desc: 'Contribution, rates and concentration risk.' },
            { href: '/blog/flipkart-rto-analysis', title: 'RTO analysis guide', desc: 'The right denominator for failed-delivery analysis.' },
          ].map(g => (
            <a
              key={g.href}
              href={g.href}
              className="group flex items-start gap-3 rounded-card border border-line bg-surface p-4 shadow-card transition-colors hover:border-brand-line"
            >
              <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-semibold text-ink group-hover:text-brand-600 dark:group-hover:text-brand-300">{g.title}</span>
                <span className="mt-0.5 block text-xs text-ink-muted">{g.desc}</span>
              </span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-ink-faint" aria-hidden="true" />
            </a>
          ))}
        </div>
      </section>

      <section aria-label="Privacy and about">
        <div className="grid gap-3 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <ShieldCheck className="h-4 w-4 text-positive" aria-hidden="true" />
                Privacy
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-xs leading-relaxed text-ink-muted">
                Reports are parsed and calculated entirely inside this browser tab. Nothing is uploaded, stored on a server, or
                kept after you close the tab. Only interface preferences (theme, table density) are saved locally.
              </p>
              <a href="/privacy" className="mt-2.5 inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:underline dark:text-brand-300">
                Read the privacy guide <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <CircleHelp className="h-4 w-4 text-brand-500" aria-hidden="true" />
                About SellerMetric
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-xs leading-relaxed text-ink-muted">
                Free, private analytics for Flipkart sellers. Built by an independent Flipkart seller. Not affiliated with Flipkart —
                Flipkart is a trademark of Flipkart Private Limited.
              </p>
              <p className="mt-2.5 text-[11px] text-ink-faint">
                Dashboard version 2.0 · {formatDateDisplay(new Date())}
              </p>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
