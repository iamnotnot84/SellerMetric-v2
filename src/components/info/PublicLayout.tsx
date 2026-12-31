import * as React from 'react';
import { ArrowRight, Upload, Menu, X, ExternalLink } from 'lucide-react';
import { cn } from '@/components/ui/utils';
import { Button } from '@/components/ui/button';
import { Link } from '@/components/ui/Link';
import { BrandMark, BrandWordmark } from '@/components/dashboard/Sidebar';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/features', label: 'Features' },
  { href: '/how-it-works', label: 'How It Works' },
  { href: '/blog', label: 'Seller Guides' },
  { href: '/privacy', label: 'Privacy' },
  { href: '/faq', label: 'FAQ' },
];

export function PublicHeader({ active, onUpload }: { active?: string; onUpload: () => void }) {
  const [open, setOpen] = React.useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-5xl items-center gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <BrandMark size={26} />
          <BrandWordmark />
        </Link>
        <nav className="ml-4 hidden items-center gap-1 md:flex" aria-label="Primary navigation">
          {NAV_LINKS.map(l => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={active === l.href ? 'page' : undefined}
              className={cn(
                'rounded-control px-3 py-1.5 text-[13px] font-medium transition-colors hover:bg-canvas-deep hover:text-ink',
                active === l.href ? 'text-brand-600 dark:text-brand-300' : 'text-ink-muted',
              )}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="primary" size="sm" onClick={onUpload} className="hidden gap-1.5 sm:inline-flex">
            <Upload className="h-3.5 w-3.5" /> Analyze My Reports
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

export function PublicFooter() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2">
          <BrandMark size={22} />
          <BrandWordmark className="text-sm" />
          <span className="text-[11px] text-ink-faint">· © 2026 SellerMetric</span>
        </div>
        <nav className="flex flex-wrap items-center gap-x-4 gap-y-2" aria-label="Footer navigation">
          {NAV_LINKS.map(l => (
            <Link key={l.href} href={l.href} className="text-xs text-ink-muted hover:text-ink">{l.label}</Link>
          ))}
          <a href="https://www.instagram.com/oyee.nitishh/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-ink-muted hover:text-ink">
            @oyee.nitishh <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
          </a>
        </nav>
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-5xl px-4 py-3 text-[11px] text-ink-faint sm:px-6">
          Not affiliated with Flipkart. Flipkart is a trademark of Flipkart Private Limited.
        </p>
      </div>
    </footer>
  );
}

/** Page hero used by the info pages. */
export function PublicHero({ eyebrow, title, description, back = true }: { eyebrow: string; title: React.ReactNode; description: string; back?: boolean }) {
  return (
    <section className="border-b border-line bg-surface">
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
        {back && (
          <Link href="/" className="mb-5 inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink">
            <ArrowRight className="h-3 w-3 rotate-180" aria-hidden="true" /> Back to SellerMetric
          </Link>
        )}
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-500">{eyebrow}</p>
        <h1 className="mt-2 max-w-2xl text-balance text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">{title}</h1>
        <p className="mt-3 max-w-2xl text-pretty text-sm leading-relaxed text-ink-muted sm:text-base">{description}</p>
      </div>
    </section>
  );
}

/** Bottom upload CTA used across info pages. */
export function BottomCta({ onUpload }: { onUpload: () => void }) {
  return (
    <section className="border-t border-line bg-surface">
      <div className="mx-auto max-w-5xl px-4 py-12 text-center sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-500">Free · Private · Instant</p>
        <h2 className="mx-auto mt-2 max-w-lg text-balance text-2xl font-bold tracking-tight text-ink">
          Ready to see it with your own report?
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm text-ink-muted">
          Upload a standard Flipkart Sales or Return report and let SellerMetric build the right dashboard.
        </p>
        <Button size="lg" onClick={onUpload} className="mt-6 gap-2">
          <Upload className="h-4 w-4" /> Analyze My Reports
        </Button>
      </div>
    </section>
  );
}
