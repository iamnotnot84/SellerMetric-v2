import * as React from 'react';
import {
  ArrowRight, Upload, BarChart3, RotateCcw, PackageSearch, TrendingDown, Brain,
  ShieldCheck, WifiOff, FileSpreadsheet, ChevronDown, Menu, X, ExternalLink,
  CalendarDays, Layers, Target, Zap, Lock, EyeOff, Database, Check,
} from 'lucide-react';
import { cn } from '@/components/ui/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { HeroPreview } from './HeroPreview';
import { BrandMark, BrandWordmark } from '@/components/dashboard/Sidebar';
import { Link } from '@/components/ui/Link';
import { ARTICLES } from '@/components/info/articles';

export function LandingPage({ onUpload, onStartDemo }: { onUpload: () => void; onStartDemo: () => void }) {
  return (
    <div className="min-h-screen bg-canvas">
      <LandingNav onUpload={onUpload} />
      <main>
        <Hero onUpload={onUpload} onStartDemo={onStartDemo} />
        <SupportedReports />
        <Features />
        <HowItWorks onUpload={onUpload} />
        <PrivacySection />
        <Guides />
        <FaqSection />
        <FinalCta onUpload={onUpload} />
      </main>
      <LandingFooter />
    </div>
  );
}

// ============================================================================
// Navigation
// ============================================================================

const NAV_LINKS = [
  { href: '/features', label: 'Features' },
  { href: '/how-it-works', label: 'How It Works' },
  { href: '/blog', label: 'Seller Guides' },
  { href: '/privacy', label: 'Privacy' },
  { href: '/faq', label: 'FAQ' },
];

function LandingNav({ onUpload }: { onUpload: () => void }) {
  const [open, setOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={cn('sticky top-0 z-40 border-b transition-colors duration-200', scrolled ? 'border-line bg-surface/90 backdrop-blur-sm' : 'border-transparent bg-transparent')}>
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <BrandMark size={26} />
          <BrandWordmark />
        </Link>
        <nav className="ml-4 hidden items-center gap-1 md:flex" aria-label="Primary navigation">
          {NAV_LINKS.map(l => (
            <Link key={l.href} href={l.href} className="rounded-control px-3 py-1.5 text-[13px] font-medium text-ink-muted transition-colors hover:bg-canvas-deep hover:text-ink">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="primary" size="sm" onClick={onUpload} className="hidden gap-1.5 sm:inline-flex">
            <Upload className="h-3.5 w-3.5" />
            Analyze My Reports
          </Button>
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setOpen(o => !o)} aria-expanded={open} aria-label="Toggle menu">
            {open ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
          </Button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-line bg-surface px-4 py-3 md:hidden" aria-label="Mobile navigation">
          <ul className="space-y-1">
            {NAV_LINKS.map(l => (
              <li key={l.href}>
                <Link href={l.href} className="flex items-center justify-between rounded-control px-3 py-2.5 text-sm font-medium text-ink-muted hover:bg-canvas-deep hover:text-ink" onClick={() => setOpen(false)}>
                  {l.label} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
          <Button variant="primary" className="mt-2 w-full gap-1.5" onClick={() => { setOpen(false); onUpload(); }}>
            <Upload className="h-4 w-4" /> Analyze My Reports
          </Button>
        </nav>
      )}
    </header>
  );
}

// ============================================================================
// Hero
// ============================================================================

function Hero({ onUpload, onStartDemo }: { onUpload: () => void; onStartDemo: () => void }) {
  return (
    <section className="relative overflow-hidden">
      {/* Subtle grid backdrop */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35] dark:opacity-[0.15]"
        aria-hidden="true"
        style={{
          backgroundImage: 'linear-gradient(to right, var(--line) 1px, transparent 1px), linear-gradient(to bottom, var(--line) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          maskImage: 'radial-gradient(ellipse 70% 60% at 50% 0%, black 30%, transparent 75%)',
          WebkitMaskImage: 'radial-gradient(ellipse 70% 60% at 50% 0%, black 30%, transparent 75%)',
        }}
      />
      <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 sm:pt-20">
        <div className="mx-auto max-w-3xl text-center">
          <Badge tone="brand" className="mb-5 gap-1.5 px-3 py-1 text-xs">
            <Zap className="h-3 w-3" aria-hidden="true" />
            Free Flipkart seller analytics — no login, no upload
          </Badge>
          <h1 className="text-balance text-4xl font-bold leading-[1.08] tracking-tight text-ink sm:text-5xl">
            Understand where your{' '}
            <span className="text-brand-500">Flipkart revenue</span> goes.
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-pretty text-base leading-relaxed text-ink-muted sm:text-lg">
            Turn your sales and return reports into clear insights about revenue, product performance, cancellations and customer
            returns — in seconds, entirely in your browser.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button size="lg" onClick={onUpload} className="gap-2 shadow-raised">
              <Upload className="h-4 w-4" />
              Analyze My Reports
            </Button>
            <Button size="lg" variant="secondary" onClick={onStartDemo} className="gap-2">
              Explore Live Demo
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
          <ul className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-ink-muted">
            {[
              { icon: Check, label: 'Free to use' },
              { icon: Lock, label: 'No login required' },
              { icon: WifiOff, label: 'Private browser processing' },
              { icon: FileSpreadsheet, label: 'CSV & Excel support' },
            ].map(b => (
              <li key={b.label} className="inline-flex items-center gap-1.5">
                <b.icon className="h-3.5 w-3.5 text-positive" aria-hidden="true" />
                {b.label}
              </li>
            ))}
          </ul>
        </div>
        <div className="mx-auto mt-12 max-w-4xl">
          <HeroPreview />
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// Supported reports
// ============================================================================

function SupportedReports() {
  const items = [
    { title: 'Flipkart Seller Hub', sub: 'Your report source', href: 'https://seller.flipkart.com/', icon: ExternalLink, external: true },
    { title: 'Sales Reports', sub: 'Revenue, orders, and SKUs', icon: BarChart3 },
    { title: 'Return Reports', sub: 'RTO, refunds, and reasons', icon: RotateCcw },
    { title: 'CSV & Excel Files', sub: 'XLSX, XLS, and TSV supported', icon: FileSpreadsheet },
  ];
  return (
    <section className="border-y border-line bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-500">Built for Flipkart sellers</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Works with the reports you already use.
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-muted">
              No new workflow to learn. Download from Seller Hub, upload to SellerMetric, and start analyzing.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {items.map(it => {
              const Icon = it.icon;
              const inner = (
                <div className="flex items-center gap-3 rounded-card border border-line bg-canvas px-4 py-3.5 transition-colors hover:border-brand-line">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-brand-soft">
                    <Icon className="h-4.5 w-4.5 text-brand-500" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-semibold text-ink">{it.title}</span>
                    <span className="block truncate text-xs text-ink-muted">{it.sub}</span>
                  </span>
                  {it.external
                    ? <ExternalLink className="h-3.5 w-3.5 shrink-0 text-ink-faint" aria-hidden="true" />
                    : <Check className="h-4 w-4 shrink-0 text-positive" aria-hidden="true" />}
                </div>
              );
              return it.external
                ? <a key={it.title} href={it.href} target="_blank" rel="noopener noreferrer">{inner}</a>
                : <div key={it.title}>{inner}</div>;
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// Features
// ============================================================================

const FEATURES = [
  {
    tag: 'Sales report', title: 'Executive summary', icon: BarChart3,
    desc: 'GMV, units, returns, cancellations and net realization — every essential KPI at a glance, with the exact formulas documented.',
    points: ['Net realization as a rate, never a rupee amount', 'SKU-level revenue, return % and cancel %'],
  },
  {
    tag: 'Return report', title: 'RTO vs customer returns', icon: RotateCcw,
    desc: 'Compare failed deliveries against post-delivery complaints and see exactly where orders are being lost.',
    points: ['RTO share with the correct denominator', 'Top reasons and sub-reasons ranked'],
  },
  {
    tag: 'Smart insights', title: 'Automated analysis', icon: Brain,
    desc: 'Deterministic, rule-based flags — high RTO share, dominant reasons, concentrated return volume, revenue dependency.',
    points: ['Same data always produces the same flags', 'Each insight links to its supporting data'],
  },
  {
    tag: 'Revenue control', title: 'See where your money goes', icon: TrendingDown,
    desc: 'A revenue waterfall from GMV through cancellations and returns to final sales — with reconciliation differences surfaced, never hidden.',
    points: ['Return and cancellation leakage split', 'Largest leakage contributors by SKU and category'],
  },
  {
    tag: 'SKU analysis', title: 'Best and worst products', icon: PackageSearch,
    desc: 'Rank SKUs by realized revenue, then compare return and cancellation rates against your portfolio average.',
    points: ['Priority matrix: high revenue + high leakage first', 'Concentration risk: top 20% and top 3 dependency'],
  },
  {
    tag: 'Daily trends', title: 'Peak and low days', icon: CalendarDays,
    desc: 'Group the report by order date to find revenue peaks, weak days and return spikes — with day-by-day tables.',
    points: ['Highest, lowest and highest-return days', 'Gross vs final sales, daily'],
  },
  {
    tag: 'Categories', title: 'Category performance', icon: Layers,
    desc: 'See how each category contributes revenue and leakage, and which categories carry the highest rates.',
    points: ['Contribution share per category', 'Returns vs cancellations by category'],
  },
  {
    tag: 'Comparison', title: 'Period over period', icon: Target,
    desc: 'Split your report range into two equal periods and compare revenue, units, realization, cancellations and returns.',
    points: ['Absolute and percentage-point changes', 'Never fabricates missing history'],
  },
];

function Features() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-500">Dashboard features</p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">Every metric. Calculated automatically.</h2>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
          Everything Flipkart sellers need, transformed from raw reports into clear, actionable insights.
        </p>
      </div>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map(f => {
          const Icon = f.icon;
          return (
            <Card key={f.title} className="flex flex-col p-5 transition-shadow hover:shadow-raised">
              <div className="flex items-center justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-control bg-brand-soft">
                  <Icon className="h-4.5 w-4.5 text-brand-500" aria-hidden="true" />
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-faint">{f.tag}</span>
              </div>
              <h3 className="mt-3.5 text-[15px] font-semibold text-ink">{f.title}</h3>
              <p className="mt-1.5 flex-1 text-xs leading-relaxed text-ink-muted">{f.desc}</p>
              <ul className="mt-3.5 space-y-1.5 border-t border-line pt-3">
                {f.points.map(p => (
                  <li key={p} className="flex items-start gap-1.5 text-[11px] leading-relaxed text-ink-muted">
                    <Check className="mt-0.5 h-3 w-3 shrink-0 text-positive" aria-hidden="true" />
                    {p}
                  </li>
                ))}
              </ul>
            </Card>
          );
        })}
      </div>
    </section>
  );
}

// ============================================================================
// How it works
// ============================================================================

const STEPS = [
  {
    n: '01', title: 'Download your report',
    desc: 'Open the Reports area in Flipkart Seller Hub and export the data you want to understand.',
    points: ['Sales or Return report', 'CSV and Excel files supported'],
    href: 'https://seller.flipkart.com/', linkLabel: 'Open Flipkart Seller Hub',
  },
  {
    n: '02', title: 'Upload to SellerMetric',
    desc: 'Drop your downloaded report into the analyzer. There is no setup, signup, or account required.',
    points: ['Drag and drop in seconds', 'Processed privately in your browser'],
  },
  {
    n: '03', title: 'Get instant insights',
    desc: 'Move from raw spreadsheet rows to clear KPIs, charts, and product-level opportunities.',
    points: ['Interactive charts and tables', 'Actionable seller performance KPIs'],
  },
];

function HowItWorks({ onUpload }: { onUpload: () => void }) {
  return (
    <section className="border-y border-line bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-500">How it works</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">Three steps to clarity.</h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
            No account, setup, or spreadsheet expertise. Go from a downloaded report to useful decisions in moments.
          </p>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <Card key={s.n} className="relative p-5">
              <span className="tnum text-3xl font-bold text-brand-200 dark:text-brand-800">{s.n}</span>
              {i < STEPS.length - 1 && (
                <ArrowRight className="absolute -right-3.5 top-1/2 z-10 hidden h-4 w-4 -translate-y-1/2 rounded-full bg-surface p-0.5 text-ink-faint md:block" aria-hidden="true" />
              )}
              <h3 className="mt-2 text-[15px] font-semibold text-ink">{s.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">{s.desc}</p>
              <ul className="mt-3 space-y-1">
                {s.points.map(p => (
                  <li key={p} className="flex items-start gap-1.5 text-[11px] text-ink-muted">
                    <Check className="mt-0.5 h-3 w-3 shrink-0 text-positive" aria-hidden="true" />
                    {p}
                  </li>
                ))}
              </ul>
              {s.href && (
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:underline dark:text-brand-300">
                  {s.linkLabel} <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              )}
            </Card>
          ))}
        </div>
        <div className="mt-8 text-center">
          <Button onClick={onUpload} className="gap-2">
            <Upload className="h-4 w-4" /> Analyze My Reports
          </Button>
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// Privacy
// ============================================================================

function PrivacySection() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-500">Privacy & data protection</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">Your data never leaves your device.</h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
            SellerMetric runs entirely in your browser. We don&rsquo;t store, upload, or transmit your Flipkart data to any server.
            Everything is processed locally using JavaScript — complete privacy, zero risk.
          </p>
          <div className="mt-6 space-y-3">
            {[
              { icon: WifiOff, t: 'No report upload', d: 'Files are read inside the active browser tab. There is no application server receiving them.' },
              { icon: Lock, t: 'No account or login', d: 'No name, email, or Flipkart credentials are ever needed. Never enter your Seller Hub password anywhere.' },
              { icon: Database, t: 'No report database', d: 'Results live in memory for the session. Close or reset and the analysis is gone.' },
              { icon: EyeOff, t: 'No tracking of your data', d: 'Only harmless interface preferences (theme, density) are stored locally.' },
            ].map(x => (
              <div key={x.t} className="flex items-start gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-positive-soft">
                  <x.icon className="h-4 w-4 text-positive" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[13px] font-semibold text-ink">{x.t}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">{x.d}</p>
                </div>
              </div>
            ))}
          </div>
          <Link href="/privacy" className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:underline dark:text-brand-300">
            Read the full privacy guide <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
        <Card className="p-6">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-positive" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-ink">The processing boundary</h3>
          </div>
          <div className="mt-5 space-y-2.5">
            <FlowStep icon={FileSpreadsheet} title="Your device" sub="You select a local report file" tone="default" />
            <div className="flex justify-center"><ArrowRight className="h-3.5 w-3.5 rotate-90 text-ink-faint" aria-hidden="true" /></div>
            <FlowStep icon={ShieldCheck} title="Your browser tab" sub="Parsing and calculations run here" tone="active" />
            <div className="flex justify-center"><ArrowRight className="h-3.5 w-3.5 rotate-90 text-ink-faint" aria-hidden="true" /></div>
            <FlowStep icon={X} title="No application server" sub="Report contents are never transmitted" tone="blocked" />
          </div>
          <p className="mt-5 rounded-control bg-canvas-deep px-3 py-2.5 text-[11px] leading-relaxed text-ink-muted">
            Once the application assets are loaded, an internet connection is not used for report processing.
          </p>
        </Card>
      </div>
    </section>
  );
}

function FlowStep({ icon: Icon, title, sub, tone }: { icon: React.ElementType; title: string; sub: string; tone: 'default' | 'active' | 'blocked' }) {
  return (
    <div className={cn(
      'flex items-center gap-3 rounded-card border px-4 py-3',
      tone === 'active' ? 'border-brand-line bg-brand-soft' : tone === 'blocked' ? 'border-negative-line bg-negative-soft' : 'border-line bg-canvas',
    )}>
      <span className={cn(
        'flex h-9 w-9 shrink-0 items-center justify-center rounded-control',
        tone === 'active' ? 'bg-brand-500 text-white' : tone === 'blocked' ? 'bg-negative text-white' : 'bg-surface text-ink-muted',
      )}>
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-[13px] font-semibold text-ink">{title}</p>
        <p className="text-xs text-ink-muted">{sub}</p>
      </div>
    </div>
  );
}

// ============================================================================
// Guides
// ============================================================================

function Guides() {
  const guides = ARTICLES.slice(0, 3);
  return (
    <section className="border-y border-line bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-500">Seller guides</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">Understand the metrics behind better decisions.</h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-muted">
              Practical, methodology-first guides for analyzing Flipkart seller reports without spreadsheet guesswork.
            </p>
          </div>
          <Link href="/blog" className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:underline dark:text-brand-300">
            Explore all guides <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {guides.map(g => (
            <Link key={g.slug} href={`/blog/${g.slug}`} className="group">
              <Card className="flex h-full flex-col p-5 transition-colors hover:border-brand-line">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-faint">{g.category}</span>
                <h3 className="mt-1.5 text-[15px] font-semibold leading-snug text-ink group-hover:text-brand-600 dark:group-hover:text-brand-300">{g.title}</h3>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-ink-muted">{g.description}</p>
                <span className="mt-3.5 inline-flex items-center gap-1 text-xs font-medium text-brand-600 dark:text-brand-300">
                  Read the guide <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// FAQ
// ============================================================================

const FAQ = [
  { q: 'Is SellerMetric free?', a: 'Yes, 100% free. No signup or email is required.' },
  { q: 'Which reports are supported?', a: 'Standard Flipkart Sales Reports and Return Reports. The report type is detected from its column headers.' },
  { q: 'Is my report uploaded to a server?', a: 'No. Everything is processed locally using logic that runs inside your browser.' },
  { q: 'Do I need an account?', a: 'No account is required. Just open the tool and upload your report.' },
  { q: 'Which file formats can I upload?', a: 'SellerMetric supports .csv, .xlsx, .xls, and .tsv files natively.' },
  { q: 'Can I analyze both Sales and Return data?', a: 'Yes. Upload a Sales or Return report and SellerMetric auto-detects it. You can add the other report from inside the dashboard.' },
];

function FaqSection() {
  const [open, setOpen] = React.useState<number | null>(0);
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-500">FAQ</p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">Frequently asked questions.</h2>
        <p className="mt-3 text-sm text-ink-muted">Everything you need to know before analyzing your first report.</p>
      </div>
      <div className="mt-8 space-y-2">
        {FAQ.map((f, i) => (
          <Card key={f.q} className="overflow-hidden">
            <button
              type="button"
              onClick={() => setOpen(open === i ? null : i)}
              aria-expanded={open === i}
              className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
            >
              <span className="text-[13px] font-medium text-ink">{f.q}</span>
              <ChevronDown className={cn('h-4 w-4 shrink-0 text-ink-faint transition-transform duration-200', open === i && 'rotate-180')} aria-hidden="true" />
            </button>
            {open === i && (
              <div className="border-t border-line px-4 py-3">
                <p className="text-xs leading-relaxed text-ink-muted">{f.a}</p>
              </div>
            )}
          </Card>
        ))}
      </div>
      <div className="mt-6 text-center">
        <Link href="/faq" className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:underline dark:text-brand-300">
          See all questions <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

// ============================================================================
// Final CTA + Footer
// ============================================================================

function FinalCta({ onUpload }: { onUpload: () => void }) {
  return (
    <section className="border-t border-line bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="relative overflow-hidden rounded-card border border-brand-line bg-brand-soft px-6 py-12 text-center sm:px-12">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-300">Free · Private · Instant</p>
          <h2 className="mx-auto mt-2 max-w-xl text-balance text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Your next smart move starts with data.
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-muted">
            Upload a report and turn raw rows into decisions — without creating an account.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button size="lg" onClick={onUpload} className="gap-2 shadow-raised">
              <Upload className="h-4 w-4" /> Analyze My Reports
            </Button>
            <Button size="lg" variant="secondary" onClick={() => { window.location.href = '/how-it-works'; }} className="gap-2">
              See how it works <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

function LandingFooter() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-xs">
            <div className="flex items-center gap-2">
              <BrandMark size={24} />
              <BrandWordmark />
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-ink-muted">
              Free, private Flipkart seller analytics. Sales reports, return reports, SKU performance, RTO and revenue leakage —
              processed entirely in your browser.
            </p>
            <p className="mt-3 text-[11px] text-ink-faint">
              Built by{' '}
              <a href="https://www.instagram.com/oyee.nitishh/" target="_blank" rel="noopener noreferrer" className="font-medium text-brand-600 hover:underline dark:text-brand-300">
                Nitish Kumar
              </a>
              , an independent Flipkart seller.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-x-12 gap-y-6 sm:grid-cols-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-faint">Product</p>
              <ul className="mt-2.5 space-y-1.5">
                {NAV_LINKS.map(l => (
                  <li key={l.href}><Link href={l.href} className="text-xs text-ink-muted hover:text-ink">{l.label}</Link></li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-faint">Seller guides</p>
              <ul className="mt-2.5 space-y-1.5">
                {ARTICLES.map(a => (
                  <li key={a.slug}><Link href={`/blog/${a.slug}`} className="text-xs text-ink-muted hover:text-ink">{a.title}</Link></li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-faint">Trust</p>
              <ul className="mt-2.5 space-y-1.5">
                <li><Link href="/privacy" className="text-xs text-ink-muted hover:text-ink">Privacy guide</Link></li>
                <li><Link href="/how-it-works" className="text-xs text-ink-muted hover:text-ink">How it works</Link></li>
                <li>
                  <a href="https://seller.flipkart.com/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-ink-muted hover:text-ink">
                    Flipkart Seller Hub <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a href="https://www.instagram.com/oyee.nitishh/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-ink-muted hover:text-ink">
                    @oyee.nitishh <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
        <div className="mt-10 flex flex-col gap-2 border-t border-line pt-5 text-[11px] text-ink-faint sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 SellerMetric · Free · Private · Instant</p>
          <p>Not affiliated with Flipkart. Flipkart is a trademark of Flipkart Private Limited.</p>
        </div>
      </div>
    </footer>
  );
}
