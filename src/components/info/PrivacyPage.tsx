import * as React from 'react';
import {
 ShieldCheck, Check, Laptop, FileSpreadsheet, X, WifiOff, EyeOff, KeyRound,
  Database, FolderOpen, CircleHelp, ExternalLink, ArrowRight,
} from 'lucide-react';
import { PublicHeader, PublicFooter, PublicHero, BottomCta } from './PublicLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Link } from '@/components/ui/Link';
import { cn } from '@/components/ui/utils';

const TOC = [
  ['promise', 'Privacy promise'],
  ['data-flow', 'Data flow'],
  ['processed', 'What is processed'],
  ['not-collected', 'What is not collected'],
  ['storage', 'Storage & retention'],
  ['third-parties', 'Third parties'],
  ['control', 'Your control'],
];

export function PrivacyPage({ onUpload }: { onUpload: () => void }) {
  React.useEffect(() => {
    document.title = 'Privacy Policy | SellerMetric';
    return () => { document.title = 'SellerMetric | Free Flipkart Seller Analytics'; };
  }, []);

  return (
    <div className="min-h-screen bg-canvas">
      <PublicHeader active="/privacy" onUpload={onUpload} />
      <PublicHero
        eyebrow="Privacy architecture"
        title={<>Your business data <span className="text-brand-500">belongs to you.</span></>}
        description="SellerMetric is designed to analyze reports locally in your browser. This page explains exactly what the tool reads, what it does not collect, and what remains under your control."
      />
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="lg:grid lg:grid-cols-[220px_1fr] lg:gap-8">
          <aside className="mb-6 lg:mb-0">
            <nav className="scroll-slim flex gap-1 overflow-x-auto lg:sticky lg:top-20 lg:flex-col lg:gap-0.5" aria-label="On this page">
              <p className="hidden px-2.5 py-2 text-[10px] font-semibold uppercase tracking-wider text-ink-faint lg:block">Privacy guide</p>
              {TOC.map(([id, label], i) => (
                <a key={id} href={`#${id}`} className="flex shrink-0 items-center gap-2 rounded-control px-2.5 py-1.5 text-xs text-ink-muted hover:bg-canvas-deep hover:text-ink">
                  <i className="tnum not-italic text-[10px] font-semibold text-ink-faint">{String(i + 1).padStart(2, '0')}</i>
                  {label}
                </a>
              ))}
              <div className="mt-3 hidden rounded-card border border-positive-line bg-positive-soft p-3 lg:block">
                <WifiOff className="h-4 w-4 text-positive" aria-hidden="true" />
                <p className="mt-1.5 text-xs font-semibold text-ink">No report upload</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">Files remain in the browser session.</p>
              </div>
            </nav>
          </aside>

          <div className="min-w-0 space-y-10">
            <section id="promise" className="scroll-mt-20">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-positive-soft">
                  <ShieldCheck className="h-5 w-5 text-positive" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-faint">The short version</p>
                  <h2 className="text-lg font-semibold text-ink">Private by design, not by promise alone</h2>
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                SellerMetric does not need an account, email address, or cloud file upload to generate analytics. The core parser and
                calculation logic execute on your device.
              </p>
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {[
                  { t: 'Local processing', d: 'Your report is read inside the active browser tab.' },
                  { t: 'No account required', d: 'You can analyze a report without registering.' },
                  { t: 'No report database', d: 'SellerMetric does not create a server-side copy of the report.' },
                  { t: 'Session-based results', d: 'Close or reset the page to clear the current analysis.' },
                ].map(x => (
                  <Card key={x.t}>
                    <CardContent className="flex items-start gap-2.5 p-4">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-positive" aria-hidden="true" />
                      <div>
                        <p className="text-[13px] font-semibold text-ink">{x.t}</p>
                        <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">{x.d}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>

            <section id="data-flow" className="scroll-mt-20">
              <h2 className="text-lg font-semibold text-ink">Where your report goes</h2>
              <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-stretch">
                <FlowBox icon={Laptop} title="Your device" sub="You select a local report" />
                <ArrowRight className="mx-auto my-0.5 h-4 w-4 rotate-90 text-ink-faint sm:my-0 sm:rotate-0 sm:self-center" aria-hidden="true" />
                <FlowBox icon={FileSpreadsheet} title="Your browser tab" sub="Parsing and calculations run here" tone="active" />
                <ArrowRight className="mx-auto my-0.5 h-4 w-4 rotate-90 text-ink-faint sm:my-0 sm:rotate-0 sm:self-center" aria-hidden="true" />
                <FlowBox icon={X} title="No app server" sub="Report contents are not transmitted" tone="blocked" />
              </div>
              <div className="mt-3 flex items-start gap-3 rounded-card border border-info-line bg-info-soft p-4">
                <WifiOff className="mt-0.5 h-4.5 w-4.5 shrink-0 text-info" aria-hidden="true" />
                <div>
                  <p className="text-[13px] font-semibold text-ink">Internet connection is not used for report processing</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                    Once the application assets are loaded, calculations are performed by code running in the browser.
                  </p>
                </div>
              </div>
            </section>

            <section id="processed" className="scroll-mt-20">
              <h2 className="text-lg font-semibold text-ink">What the browser processes</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                To create the dashboard, the application reads the report fields needed for aggregation and display.
              </p>
              <Card className="mt-4 overflow-hidden">
                <div className="divide-y divide-line">
                  <div className="grid grid-cols-3 gap-2 bg-canvas-deep px-4 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-ink-faint">
                    <span>Data category</span><span>Why it is read</span><span>Where it is used</span>
                  </div>
                  {[
                    ['SKU and product fields', 'Group product performance', 'SKU tables and drill-downs'],
                    ['Revenue and unit fields', 'Calculate KPIs and leakage', 'Summary cards and charts'],
                    ['Dates and categories', 'Build trends and breakdowns', 'Daily and category analysis'],
                    ['Return fields', 'Measure RTO, reasons, and refunds', 'Return dashboard'],
                  ].map(([a, b, c]) => (
                    <div key={a} className="grid grid-cols-3 gap-2 px-4 py-3 text-xs">
                      <b className="font-medium text-ink">{a}</b>
                      <span className="text-ink-muted">{b}</span>
                      <em className="not-italic text-ink-muted">{c}</em>
                    </div>
                  ))}
                </div>
              </Card>
            </section>

            <section id="not-collected" className="scroll-mt-20">
              <h2 className="text-lg font-semibold text-ink">What SellerMetric does not ask for</h2>
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {[
                  { icon: EyeOff, t: 'No account profile', d: 'No name, company profile, login, or email is needed.' },
                  { icon: KeyRound, t: 'No Flipkart credentials', d: 'Never enter your Seller Hub password or authentication details.' },
                  { icon: Database, t: 'No uploaded-report archive', d: 'Reports are not kept in an application database for later retrieval.' },
                  { icon: FolderOpen, t: 'No automatic device access', d: 'The browser only reads a file after you explicitly select or drop it.' },
                ].map(x => (
                  <Card key={x.t}>
                    <CardContent className="flex items-start gap-3 p-4">
                      <x.icon className="mt-0.5 h-4.5 w-4.5 shrink-0 text-ink-faint" aria-hidden="true" />
                      <div>
                        <p className="text-[13px] font-semibold text-ink">{x.t}</p>
                        <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">{x.d}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>

            <section id="storage" className="scroll-mt-20">
              <h2 className="text-lg font-semibold text-ink">Storage and session lifecycle</h2>
              <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
                {[
                  { n: '1', t: 'Select', d: 'You choose a report' },
                  { n: '2', t: 'Analyze', d: 'Results live in memory' },
                  { n: '3', t: 'Reset or close', d: 'The active analysis is cleared' },
                ].map((x, i) => (
                  <React.Fragment key={x.n}>
                    {i > 0 && <ArrowRight className="mx-auto h-4 w-4 rotate-90 text-ink-faint sm:mx-0 sm:rotate-0" aria-hidden="true" />}
                    <div className="flex flex-1 items-center gap-3 rounded-card border border-line bg-surface p-3.5">
                      <span className="tnum flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-soft text-xs font-semibold text-brand-600 dark:text-brand-300">{x.n}</span>
                      <div>
                        <p className="text-[13px] font-semibold text-ink">{x.t}</p>
                        <p className="text-xs text-ink-muted">{x.d}</p>
                      </div>
                    </div>
                  </React.Fragment>
                ))}
              </div>
              <p className="mt-3 text-xs leading-relaxed text-ink-faint">
                Downloaded browser files and the original report remain subject to your own device, browser, backup, and
                operating-system settings. SellerMetric cannot manage files outside the webpage. The only locally stored values are
                harmless interface preferences (theme and table density).
              </p>
            </section>

            <section id="third-parties" className="scroll-mt-20">
              <h2 className="text-lg font-semibold text-ink">Links and third-party destinations</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                The site includes optional links to Flipkart Seller Hub and the creator&rsquo;s Instagram profile. Opening an external
                link takes you to a separate service with its own privacy practices.
              </p>
              <div className="mt-4 grid gap-2.5 sm:grid-cols-3 sm:items-center">
                <Card><CardContent className="flex items-center gap-2.5 p-4"><ShieldCheck className="h-4.5 w-4.5 text-positive" aria-hidden="true" /><div><p className="text-xs font-semibold text-ink">Inside SellerMetric</p><p className="text-[11px] text-ink-muted">Local report parsing and analytics</p></div></CardContent></Card>
                <div className="text-center">
                  <span className="text-[10px] font-medium uppercase tracking-wider text-ink-faint">Privacy boundary</span>
                  <div className="mt-1 hidden border-t border-dashed border-line-strong sm:block" />
                </div>
                <Card><CardContent className="flex items-center gap-2.5 p-4"><ArrowRight className="h-4.5 w-4.5 text-ink-faint" aria-hidden="true" /><div><p className="text-xs font-semibold text-ink">External links</p><p className="text-[11px] text-ink-muted">Separate website policies apply</p></div></CardContent></Card>
              </div>
            </section>

            <section id="control" className="scroll-mt-20">
              <h2 className="text-lg font-semibold text-ink">How to stay in control</h2>
              <ul className="mt-4 space-y-2.5">
                {[
                  { t: 'Use reports from a trusted device', d: 'Avoid analyzing sensitive business files on shared or public computers.' },
                  { t: 'Check the browser address', d: 'Confirm you are using the official SellerMetric domain before selecting a report.' },
                  { t: 'Close or reset after analysis', d: 'Use Manage Reports → Clear all, or close the tab when you finish reviewing the dashboard.' },
                  { t: 'Protect the original file', d: 'Store downloaded seller reports according to your own access and backup policy.' },
                ].map(x => (
                  <li key={x.t} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-positive" aria-hidden="true" />
                    <div>
                      <p className="text-[13px] font-semibold text-ink">{x.t}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">{x.d}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap items-center gap-3 rounded-card border border-line bg-surface p-4">
                <CircleHelp className="h-4.5 w-4.5 shrink-0 text-brand-500" aria-hidden="true" />
                <p className="min-w-0 flex-1 text-xs leading-relaxed text-ink-muted">
                  <strong className="font-medium text-ink">Questions about privacy?</strong> Contact the creator directly through the
                  linked Instagram profile.
                </p>
                <a href="https://www.instagram.com/oyee.nitishh/" target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-brand-600 hover:underline dark:text-brand-300">
                  @oyee.nitishh <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
              <p className="mt-4 text-xs text-ink-faint">
                See also: <Link href="/how-it-works" className="font-medium text-brand-600 hover:underline dark:text-brand-300">how processing works</Link> ·{' '}
                <Link href="/faq" className="font-medium text-brand-600 hover:underline dark:text-brand-300">FAQ</Link>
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

function FlowBox({ icon: Icon, title, sub, tone = 'default' }: { icon: React.ElementType; title: string; sub: string; tone?: 'default' | 'active' | 'blocked' }) {
  return (
    <div className={cn(
      'flex flex-1 items-center gap-3 rounded-card border p-3.5',
      tone === 'active' ? 'border-brand-line bg-brand-soft' : tone === 'blocked' ? 'border-negative-line bg-negative-soft' : 'border-line bg-surface',
    )}>
      <span className={cn(
        'flex h-9 w-9 shrink-0 items-center justify-center rounded-control',
        tone === 'active' ? 'bg-brand-500 text-white' : tone === 'blocked' ? 'bg-negative text-white' : 'bg-canvas-deep text-ink-muted',
      )}>
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-[13px] font-semibold text-ink">{title}</p>
        <p className="text-[11px] text-ink-muted">{sub}</p>
      </div>
    </div>
  );
}
