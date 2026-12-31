import * as React from 'react';
import {
 BarChart3, FileCheck2, Download, Upload, Search, Filter, FileSpreadsheet,
  TableProperties, Database, Sparkles, ShieldCheck, Check, ExternalLink,
} from 'lucide-react';
import { PublicHeader, PublicFooter, PublicHero, BottomCta } from './PublicLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Link } from '@/components/ui/Link';

const TOC = [
  ['prepare', 'Prepare your report'],
  ['upload', 'Upload & detection'],
  ['processing', 'Private processing'],
  ['dashboard', 'Read your dashboard'],
  ['requirements', 'Report requirements'],
  ['troubleshooting', 'Troubleshooting'],
];

export function HowItWorksPage({ onUpload }: { onUpload: () => void }) {
  React.useEffect(() => {
    document.title = 'How SellerMetric Works | Flipkart Seller Report Analyzer';
    const frame = requestAnimationFrame(() => {
      if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
    });
    return () => { cancelAnimationFrame(frame); document.title = 'SellerMetric | Free Flipkart Seller Analytics'; };
  }, []);

  return (
    <div className="min-h-screen bg-canvas">
      <PublicHeader active="/how-it-works" onUpload={onUpload} />
      <PublicHero
        eyebrow="Complete workflow"
        title={<>From Flipkart export <span className="text-brand-500">to decisions in seconds.</span></>}
        description="A detailed look at how SellerMetric reads your report, identifies its type, calculates performance, and presents the right dashboard—without sending the file to a server."
      />
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="lg:grid lg:grid-cols-[220px_1fr] lg:gap-8">
          <aside className="mb-6 lg:mb-0">
            <nav className="scroll-slim flex gap-1 overflow-x-auto lg:sticky lg:top-20 lg:flex-col lg:gap-0.5" aria-label="On this page">
              <p className="hidden px-2.5 py-2 text-[10px] font-semibold uppercase tracking-wider text-ink-faint lg:block">How it works</p>
              {TOC.map(([id, label], i) => (
                <a key={id} href={`#${id}`} className="flex shrink-0 items-center gap-2 rounded-control px-2.5 py-1.5 text-xs text-ink-muted hover:bg-canvas-deep hover:text-ink">
                  <i className="tnum not-italic text-[10px] font-semibold text-ink-faint">{String(i + 1).padStart(2, '0')}</i>
                  {label}
                </a>
              ))}
              <button type="button" onClick={onUpload} className="mt-2 hidden items-center gap-1.5 rounded-control bg-brand-500 px-2.5 py-2 text-xs font-medium text-white hover:bg-brand-600 lg:flex">
                <Upload className="h-3.5 w-3.5" /> Try it with a report
              </button>
            </nav>
          </aside>

          <div className="min-w-0 space-y-10">
            <section id="prepare" className="scroll-mt-20">
              <StepHead n="01" small="Before you begin" title="Prepare the right Flipkart report" />
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                SellerMetric works with standard report exports from Flipkart Seller Hub. You do not need to rearrange columns,
                build formulas, or save a special template.
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <Card>
                  <CardContent className="p-5">
                    <BarChart3 className="h-5 w-5 text-brand-500" aria-hidden="true" />
                    <h3 className="mt-2.5 text-sm font-semibold text-ink">Sales Report</h3>
                    <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                      Used for GMV, gross units, cancellations, returns, final sales, SKU contribution, category performance, and daily trends.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {['GMV', 'SKU ID', 'Order Date'].map(p => <span key={p} className="rounded-full bg-brand-soft px-2 py-0.5 text-[10px] font-medium text-brand-600 dark:text-brand-300">{p}</span>)}
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-5">
                    <FileCheck2 className="h-5 w-5 text-warning" aria-hidden="true" />
                    <h3 className="mt-2.5 text-sm font-semibold text-ink">Return Report</h3>
                    <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                      Used for RTO analysis, customer returns, refund leakage, return reasons, status, dates, and product-level investigation.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {['Return Type', 'Reason', 'SKU'].map(p => <span key={p} className="rounded-full bg-warning-soft px-2 py-0.5 text-[10px] font-medium text-warning">{p}</span>)}
                    </div>
                  </CardContent>
                </Card>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-3 rounded-card border border-line bg-surface p-4">
                <Download className="h-4.5 w-4.5 shrink-0 text-brand-500" aria-hidden="true" />
                <p className="min-w-0 flex-1 text-xs leading-relaxed text-ink-muted">
                  <strong className="font-medium text-ink">Download from Seller Hub:</strong> open Flipkart Seller Hub → Reports,
                  select Sales or Returns, choose your date range, and download CSV or Excel.
                </p>
                <a href="https://seller.flipkart.com/" target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-brand-600 hover:underline dark:text-brand-300">
                  Open Seller Hub <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </section>

            <section id="upload" className="scroll-mt-20">
              <StepHead n="02" small="One upload" title="Upload and automatic report detection" />
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                Choose a file from any Analyze My Reports button or drag it into the upload area. SellerMetric checks the extension
                and then inspects column headers.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {[
                  { icon: Upload, t: 'File selected', s: 'CSV, XLSX, XLS, or TSV' },
                  { icon: Search, t: 'Headers inspected', s: 'Known report signatures' },
                  { icon: Filter, t: 'Type detected', s: 'Sales or Return report' },
                  { icon: BarChart3, t: 'Dashboard chosen', s: 'The correct analysis opens' },
                ].map((f, i) => (
                  <React.Fragment key={f.t}>
                    {i > 0 && <span className="text-ink-faint" aria-hidden="true">→</span>}
                    <div className="flex items-center gap-2.5 rounded-card border border-line bg-surface px-3.5 py-2.5">
                      <f.icon className="h-4 w-4 shrink-0 text-brand-500" aria-hidden="true" />
                      <div>
                        <p className="text-xs font-medium text-ink">{f.t}</p>
                        <p className="text-[10px] text-ink-faint">{f.s}</p>
                      </div>
                    </div>
                  </React.Fragment>
                ))}
              </div>
              <div className="mt-3 overflow-hidden rounded-card border border-line bg-navy-900">
                <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-2">
                  <span className="h-2 w-2 rounded-full bg-white/20" aria-hidden="true" />
                  <span className="h-2 w-2 rounded-full bg-white/20" aria-hidden="true" />
                  <span className="h-2 w-2 rounded-full bg-white/20" aria-hidden="true" />
                  <span className="ml-2 text-[10px] text-white/50">Example detection logic</span>
                </div>
                <pre className="scroll-slim overflow-x-auto px-4 py-3 text-[11px] leading-relaxed text-white/80">
{`GMV + Gross Units + Final Sale Amount        →  Sales Analysis
Return Reason + Return Type + Return Status  →  Return Analysis`}
                </pre>
              </div>
            </section>

            <section id="processing" className="scroll-mt-20">
              <StepHead n="03" small="Local calculation" title="Your browser parses and calculates" />
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                The selected file is read by JavaScript running in your browser tab. Rows are normalized, numeric fields are
                calculated, and related records are grouped by SKU, category, date, or return reason.
              </p>
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {[
                  { icon: FileSpreadsheet, t: '1. Parse', d: 'Convert the spreadsheet into rows and columns.' },
                  { icon: TableProperties, t: '2. Normalize', d: 'Map report headers and convert usable values.' },
                  { icon: Database, t: '3. Aggregate', d: 'Group totals by SKU, category, date, and reason.' },
                  { icon: Sparkles, t: '4. Generate insights', d: 'Apply rules to flag risks and unusual patterns.' },
                ].map(x => (
                  <div key={x.t} className="flex items-center gap-3 rounded-card border border-line bg-surface p-3.5">
                    <x.icon className="h-4.5 w-4.5 shrink-0 text-brand-500" aria-hidden="true" />
                    <div>
                      <p className="text-[13px] font-semibold text-ink">{x.t}</p>
                      <p className="text-xs text-ink-muted">{x.d}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex items-start gap-3 rounded-card border border-positive-line bg-positive-soft p-4">
                <ShieldCheck className="mt-0.5 h-4.5 w-4.5 shrink-0 text-positive" aria-hidden="true" />
                <div>
                  <p className="text-[13px] font-semibold text-ink">No upload to an application server</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">The processing path stays inside the current browser session.</p>
                </div>
              </div>
            </section>

            <section id="dashboard" className="scroll-mt-20">
              <StepHead n="04" small="Your results" title="Read the dashboard from summary to detail" />
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                The dashboard is intentionally layered. Start with business-wide KPIs, then use charts and tables to identify the
                products or return reasons behind the totals.
              </p>
              <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
                {[
                  { t: 'Executive KPIs', d: 'GMV · Units · Realization · Returns', wide: true },
                  { t: 'Visual trends', d: 'Revenue and leakage charts' },
                  { t: 'SKU tables', d: 'Product-level rates' },
                  { t: 'Category analysis', d: 'Contribution and risk' },
                  { t: 'Automated insights', d: 'Flags needing attention' },
                ].map(x => (
                  <div key={x.t} className={`rounded-card border border-line bg-surface p-3.5 ${x.wide ? 'sm:col-span-3' : ''}`}>
                    <p className="text-[13px] font-semibold text-ink">{x.t}</p>
                    <p className="mt-0.5 text-xs text-ink-muted">{x.d}</p>
                  </div>
                ))}
              </div>
              <ol className="mt-4 space-y-3">
                {[
                  { t: 'Confirm the portfolio totals', d: 'Check that the report period and totals match the export you intended to analyze.' },
                  { t: 'Look for leakage and concentration', d: 'Compare gross demand against returns, cancellations, and realized revenue.' },
                  { t: 'Investigate individual products', d: 'Use SKU tables, filters, and return drill-downs to find the cause.' },
                ].map((x, i) => (
                  <li key={x.t} className="flex gap-3">
                    <span className="tnum flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-soft text-xs font-semibold text-brand-600 dark:text-brand-300">{i + 1}</span>
                    <div>
                      <p className="text-[13px] font-semibold text-ink">{x.t}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">{x.d}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            <section id="requirements" className="scroll-mt-20">
              <StepHead n="05" small="Compatibility" title="Required report fields" />
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <Card>
                  <CardContent className="p-5">
                    <h3 className="text-sm font-semibold text-ink">Sales report headers</h3>
                    <ul className="mt-2.5 space-y-1.5">
                      {['SKU ID', 'Category', 'Order Date', 'Gross Units', 'GMV', 'Cancellation Units & Amount', 'Return Units & Amount', 'Final Sale Units & Amount'].map(x => (
                        <li key={x} className="flex items-start gap-2 text-xs text-ink-muted">
                          <Check className="mt-0.5 h-3 w-3 shrink-0 text-positive" aria-hidden="true" /> {x}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-5">
                    <h3 className="text-sm font-semibold text-ink">Return report headers</h3>
                    <ul className="mt-2.5 space-y-1.5">
                      {['SKU', 'Product / Item Name', 'Total Price / Price', 'Quantity', 'Return Requested Date', 'Return Type', 'Return Reason', 'Return Sub-reason', 'Return Status'].map(x => (
                        <li key={x} className="flex items-start gap-2 text-xs text-ink-muted">
                          <Check className="mt-0.5 h-3 w-3 shrink-0 text-positive" aria-hidden="true" /> {x}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </section>

            <section id="troubleshooting" className="scroll-mt-20">
              <StepHead n="06" small="Help" title="Troubleshooting" />
              <div className="mt-4 space-y-2.5">
                {[
                  { q: 'Why was my report rejected?', a: 'Check that the extension is CSV, XLSX, XLS, or TSV. Also confirm the file is not password-protected and contains a standard header row.' },
                  { q: 'Why are some values zero or missing?', a: 'The exported report may contain blank values, modified headers, text in numeric columns, or a structure that differs from the standard Flipkart format. The upload summary lists any data-quality warnings.' },
                  { q: 'Does it work on a phone?', a: 'Yes — navigation, summary cards, charts and tables are responsive. Complex filters open as bottom sheets on mobile.' },
                ].map(x => (
                  <Card key={x.q}>
                    <CardContent className="p-4">
                      <p className="text-[13px] font-semibold text-ink">{x.q}</p>
                      <p className="mt-1 text-xs leading-relaxed text-ink-muted">{x.a}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <p className="mt-4 text-xs text-ink-faint">
                Still stuck? See the <Link href="/faq" className="font-medium text-brand-600 hover:underline dark:text-brand-300">full FAQ</Link>.
              </p>
            </section>
          </div>
        </div>
      </main>
      <BottomCta onUpload={onUpload} />
      <PublicFooter />
    </div>
  );
}

function StepHead({ n, small, title }: { n: string; small: string; title: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="tnum flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-brand-soft text-sm font-bold text-brand-600 dark:text-brand-300">{n}</span>
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-faint">{small}</p>
        <h2 className="text-lg font-semibold text-ink">{title}</h2>
      </div>
    </div>
  );
}
