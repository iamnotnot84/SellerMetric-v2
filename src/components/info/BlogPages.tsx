import * as React from 'react';
import {
  ArrowLeft, ArrowRight, BarChart3, CalendarDays, Check, Clock3,
  FileSpreadsheet, RotateCcw, ShieldCheck, TrendingDown, ExternalLink,
} from 'lucide-react';
import { PublicHeader, PublicFooter, PublicHero, BottomCta } from './PublicLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Link } from '@/components/ui/Link';
import { ARTICLES, articleBySlug, type Article } from './articles';


const ICONS = [BarChart3, RotateCcw, TrendingDown, BarChart3, TrendingDown];

export function BlogIndexPage() {
  React.useEffect(() => {
    document.title = 'Flipkart Seller Analytics Guides | SellerMetric';
    return () => { document.title = 'SellerMetric | Free Flipkart Seller Analytics'; };
  }, []);

  return (
    <div className="min-h-screen bg-canvas">
      <PublicHeader active="/blog" onUpload={() => { window.location.href = '/'; }} />
      <PublicHero
        eyebrow="SellerMetric resource center"
        title={<>Practical guides for <span className="text-brand-500">Flipkart seller analytics.</span></>}
        description="Learn how to read sales and return reports, evaluate SKUs, investigate RTO, and understand the gap between gross demand and realized sales."
        back={false}
      />
      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ARTICLES.map((a, i) => {
            const Icon = ICONS[i % ICONS.length];
            return (
              <Link key={a.slug} href={`/blog/${a.slug}`} className="group">
                <Card className="flex h-full flex-col p-5 transition-colors hover:border-brand-line">
                  <span className="flex h-9 w-9 items-center justify-center rounded-control bg-brand-soft">
                    <Icon className="h-4.5 w-4.5 text-brand-500" aria-hidden="true" />
                  </span>
                  <span className="mt-3 text-[10px] font-semibold uppercase tracking-wider text-ink-faint">{a.category} · {a.readTime}</span>
                  <h2 className="mt-1 text-[15px] font-semibold leading-snug text-ink group-hover:text-brand-600 dark:group-hover:text-brand-300">{a.title}</h2>
                  <p className="mt-2 flex-1 text-xs leading-relaxed text-ink-muted">{a.description}</p>
                  <span className="mt-3.5 inline-flex items-center gap-1 text-xs font-medium text-brand-600 dark:text-brand-300">
                    Read guide <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </Card>
              </Link>
            );
          })}
        </div>

        <Card className="mt-8">
          <CardContent className="flex flex-col items-start gap-4 p-5 sm:flex-row sm:items-center">
            <ShieldCheck className="h-6 w-6 shrink-0 text-positive" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-semibold text-ink">Methodology before marketing</h2>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                SellerMetric guides distinguish what the supported reports can show from what requires settlement, cost, shipment,
                advertising, or location data. Examples are clearly labelled and limitations are stated.
              </p>
            </div>
            <Link href="/features" className="shrink-0 text-xs font-medium text-brand-600 hover:underline dark:text-brand-300">Review supported analytics</Link>
          </CardContent>
        </Card>
      </main>
      <BottomCta onUpload={() => { window.location.href = '/'; }} />
      <PublicFooter />
    </div>
  );
}

export function BlogArticlePage({ slug }: { slug: string }) {
  const article = articleBySlug[slug] as Article | undefined;

  React.useEffect(() => {
    if (article) document.title = `${article.title} | SellerMetric`;
    return () => { document.title = 'SellerMetric | Free Flipkart Seller Analytics'; };
  }, [article]);

  if (!article) {
    return (
      <div className="flex min-h-screen flex-col bg-canvas">
        <PublicHeader onUpload={() => { window.location.href = '/'; }} />
        <div className="flex flex-1 items-center justify-center px-4">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-ink">Guide not found</h1>
            <p className="mt-2 text-sm text-ink-muted">This guide may have moved. Browse all seller guides instead.</p>
            <Link href="/blog" className="mt-5 inline-flex items-center gap-1.5 rounded-control bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
              <ArrowLeft className="h-4 w-4" /> All seller guides
            </Link>
          </div>
        </div>
        <PublicFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas">
      <PublicHeader active="/blog" onUpload={() => { window.location.href = '/'; }} />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <article>
          <Link href="/blog" className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink">
            <ArrowLeft className="h-3 w-3" aria-hidden="true" /> All seller guides
          </Link>
          <header className="mt-5 max-w-3xl">
            <span className="inline-flex rounded-full bg-brand-soft px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-300">{article.category}</span>
            <h1 className="mt-3 text-balance text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">{article.title}</h1>
            <p className="mt-3 text-pretty text-base leading-relaxed text-ink-muted">{article.intro}</p>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-ink-faint">
              <span className="inline-flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" aria-hidden="true" /> Updated 19 August 2026</span>
              <span className="inline-flex items-center gap-1"><Clock3 className="h-3.5 w-3.5" aria-hidden="true" /> {article.readTime}</span>
              <span>By Nitish Kumar</span>
            </div>
          </header>

          <div className="mt-8 lg:grid lg:grid-cols-[220px_1fr] lg:gap-10">
            <aside className="mb-8 lg:mb-0">
              <nav className="scroll-slim flex gap-1 overflow-x-auto lg:sticky lg:top-20 lg:flex-col lg:gap-0.5" aria-label="In this guide">
                <p className="hidden px-2.5 py-2 text-[10px] font-semibold uppercase tracking-wider text-ink-faint lg:block">In this guide</p>
                {article.sections.map((s, i) => (
                  <a key={s.heading} href={`#section-${i + 1}`} className="flex shrink-0 items-center gap-2 rounded-control px-2.5 py-1.5 text-xs text-ink-muted hover:bg-canvas-deep hover:text-ink">
                    <i className="tnum not-italic text-[10px] font-semibold text-ink-faint">{i + 1}.</i>
                    <span className="truncate">{s.heading}</span>
                  </a>
                ))}
                <div className="mt-3 hidden rounded-card border border-positive-line bg-positive-soft p-3 lg:block">
                  <ShieldCheck className="h-4 w-4 text-positive" aria-hidden="true" />
                  <p className="mt-1.5 text-xs font-semibold text-ink">Privacy-first tool</p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">Reports are processed in your browser.</p>
                </div>
              </nav>
            </aside>

            <div className="min-w-0">
              <Card className="mb-6">
                <CardContent className="p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-brand-500">What you will learn</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{article.description}</p>
                </CardContent>
              </Card>

              <div className="space-y-8">
                {article.sections.map((section, i) => (
                  <section key={section.heading} id={`section-${i + 1}`} className="scroll-mt-20">
                    <h2 className="text-xl font-semibold text-ink">{section.heading}</h2>
                    {section.paragraphs?.map((p, j) => (
                      <p key={j} className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-[15px]">{p}</p>
                    ))}
                    {section.formula && (
                      <div className="mt-3 flex items-start gap-2.5 rounded-card border border-brand-line bg-brand-soft px-3.5 py-3">
                        <FileSpreadsheet className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" aria-hidden="true" />
                        <code className="tnum text-[13px] font-medium text-brand-700 dark:text-brand-300">{section.formula}</code>
                      </div>
                    )}
                    {section.bullets && (
                      <ul className="mt-3 space-y-2">
                        {section.bullets.map(b => (
                          <li key={b} className="flex items-start gap-2.5 text-sm leading-relaxed text-ink-muted">
                            <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-positive" aria-hidden="true" />
                            {b}
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4 rounded-card border border-brand-line bg-brand-soft px-5 py-4">
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-semibold text-ink">Apply the method to your own report</p>
                  <p className="mt-0.5 text-xs text-ink-muted">SellerMetric calculates supported sales and return metrics locally in your browser.</p>
                </div>
                <Link href="/" className="inline-flex items-center gap-1.5 rounded-control bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
                  Analyze My Reports <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              <section className="mt-10">
                <h2 className="text-lg font-semibold text-ink">Related SellerMetric guides</h2>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {article.related.map(slug2 => {
                    const rel = articleBySlug[slug2];
                    if (!rel) return null;
                    return (
                      <Link key={slug2} href={`/blog/${slug2}`} className="group flex items-start gap-3 rounded-card border border-line bg-surface p-4 hover:border-brand-line">
                        <span className="min-w-0 flex-1">
                          <span className="block text-[10px] font-semibold uppercase tracking-wider text-ink-faint">{rel.category}</span>
                          <span className="mt-0.5 block text-[13px] font-semibold text-ink group-hover:text-brand-600 dark:group-hover:text-brand-300">{rel.title}</span>
                        </span>
                        <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-ink-faint transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </Link>
                    );
                  })}
                </div>
              </section>

              <div className="mt-8 rounded-card border border-line bg-canvas-deep px-4 py-3.5">
                <p className="text-xs font-semibold text-ink">Scope and independence</p>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                  SellerMetric is an independent analytics tool and is not affiliated with Flipkart. Examples on this page are
                  illustrative. Confirm marketplace definitions and current account data before making business decisions.
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between text-xs">
                <Link href="/blog" className="inline-flex items-center gap-1 font-medium text-ink-muted hover:text-ink">
                  <ArrowLeft className="h-3 w-3" aria-hidden="true" /> All guides
                </Link>
                <a href="https://www.instagram.com/oyee.nitishh/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-ink-muted hover:text-ink">
                  Follow the creator <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </article>
      </main>
      <PublicFooter />
    </div>
  );
}
