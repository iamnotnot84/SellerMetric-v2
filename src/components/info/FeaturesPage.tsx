import * as React from 'react';
import {
  BarChart3, RotateCcw, Package, Brain, ShieldCheck, FileSpreadsheet,
  Layers, CalendarDays, Target, Check, WifiOff, Lock, Download,
} from 'lucide-react';
import { PublicHeader, PublicFooter, PublicHero, BottomCta } from './PublicLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Link } from '@/components/ui/Link';

const SECTIONS = [
  {
    id: 'sales-intelligence', icon: BarChart3, title: 'Sales intelligence',
    desc: 'Every sales metric calculated from your report — totals, rates, concentration and daily performance.',
    items: [
      'Total GMV, gross units, final sale units and final sale amount',
      'Cancellation rate and return rate with zero-denominator handling',
      'Net realization as a percentage — never presented as a rupee amount',
      'Revenue leakage: GMV minus final sales, split into returns and cancellations',
      'Highest, lowest and highest-return days',
    ],
  },
  {
    id: 'sku-performance', icon: Package, title: 'SKU & category analysis',
    desc: 'Product-level and category-level tables with contribution, return and cancellation rates.',
    items: [
      'All SKUs ranked by final sale amount with per-SKU rates',
      'Revenue contribution per SKU and per category',
      'Top 20% SKU contribution and top 3 dependency (concentration risk)',
      'Above-average return and cancellation flags with a minimum-volume guard',
      'SKU detail drawer with evidence-based next steps',
    ],
  },
  {
    id: 'trend-analysis', icon: CalendarDays, title: 'Trends & visualization',
    desc: 'Charts that answer specific business questions — trends, rankings, composition and waterfalls.',
    items: [
      'Daily revenue trend and gross vs final sales',
      'Revenue waterfall from GMV to final sales',
      'Leakage composition and category breakdowns',
      'Revenue concentration curve',
      'Interactive tooltips, full-screen expansion and PNG downloads',
    ],
  },
  {
    id: 'return-intelligence', icon: RotateCcw, title: 'Return intelligence',
    desc: 'RTO, customer returns, refund exposure, reasons and product-level return performance.',
    items: [
      'RTO share of return records (courier returns), kept separate from sales return rate',
      'Refund leakage from price × quantity, with average refund',
      'Return reasons and sub-reasons ranked by count and share',
      'Daily return trends and most-returned SKUs',
      'Automated insights: RTO above 40%, leading reason above 30%, leading SKU above 15%',
    ],
  },
  {
    id: 'automated-insights', icon: Brain, title: 'Automated insights',
    desc: 'Deterministic, rule-based analysis — the same data always produces the same flags.',
    items: [
      'What happened, why it matters, which products are affected',
      'Measured financial impact when the data supports it',
      'A direct link to the supporting data for every insight',
      'No invented root causes, no guaranteed recoverable revenue',
    ],
  },
  {
    id: 'privacy-formats', icon: ShieldCheck, title: 'Privacy & file support',
    desc: 'Browser-only processing with broad format support and no account anywhere.',
    items: [
      'CSV, XLSX, XLS and TSV reports',
      'Automatic Sales vs Return report detection from column signatures',
      'Upload either report independently, then add the other later',
      'No login, no account, no server-side copy of your report',
      'Export CSV, Excel, PDF and print views — all generated locally',
    ],
  },
];

export function FeaturesPage({ onUpload }: { onUpload: () => void }) {
  React.useEffect(() => {
    document.title = 'Flipkart Seller Analytics Features | SellerMetric';
    const frame = requestAnimationFrame(() => {
      if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
    });
    return () => { cancelAnimationFrame(frame); document.title = 'SellerMetric | Free Flipkart Seller Analytics'; };
  }, []);

  return (
    <div className="min-h-screen bg-canvas">
      <PublicHeader active="/features" onUpload={onUpload} />
      <PublicHero
        eyebrow="Features"
        title={<>SellerMetric features for <span className="text-brand-500">Flipkart seller analytics</span></>}
        description="Explore sales intelligence, return analysis, SKU and category performance, daily trends, automated insights and private browser-based reporting."
      />
      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="space-y-4">
          {SECTIONS.map((s, i) => (
            <Card key={s.id} id={s.id} className="scroll-mt-20">
              <CardContent className="p-5 sm:p-6">
                <div className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-brand-soft">
                    <s.icon className="h-5 w-5 text-brand-500" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-2">
                      <span className="tnum text-xs font-semibold text-ink-faint">{String(i + 1).padStart(2, '0')}</span>
                      <h2 className="text-lg font-semibold text-ink">{s.title}</h2>
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-ink-muted">{s.desc}</p>
                    <ul className="mt-3.5 grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
                      {s.items.map(item => (
                        <li key={item} className="flex items-start gap-2 text-[13px] leading-relaxed text-ink-muted">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-positive" aria-hidden="true" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <section className="mt-10" aria-label="Compatibility">
          <h2 className="text-lg font-semibold text-ink">Supported reports and formats</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Card>
              <CardContent className="p-5">
                <div className="flex items-center gap-2.5">
                  <FileSpreadsheet className="h-4.5 w-4.5 text-brand-500" aria-hidden="true" />
                  <h3 className="text-sm font-semibold text-ink">Sales Report columns</h3>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                  SKU ID · Category · Order Date · Gross Units · GMV · Cancellation Units · Cancellation Amount · Return Units ·
                  Return Amount · Final Sale Units · Final Sale Amount
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5">
                <div className="flex items-center gap-2.5">
                  <RotateCcw className="h-4.5 w-4.5 text-warning" aria-hidden="true" />
                  <h3 className="text-sm font-semibold text-ink">Return Report columns</h3>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                  SKU · Product · Total Price · Quantity · Return Requested Date · Return Type · Return Reason · Return Sub-reason ·
                  Return Status
                </p>
              </CardContent>
            </Card>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {[
              { icon: WifiOff, t: 'Private by design', d: 'Parsing and calculation run in your browser tab.' },
              { icon: Lock, t: 'No account needed', d: 'No signup, email, or Flipkart credentials.' },
              { icon: Download, t: 'Local exports', d: 'CSV, Excel, PDF and print — generated on your device.' },
            ].map(x => (
              <Card key={x.t}>
                <CardContent className="flex items-start gap-3 p-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-positive-soft">
                    <x.icon className="h-4 w-4 text-positive" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[13px] font-semibold text-ink">{x.t}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">{x.d}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/how-it-works" className="inline-flex items-center gap-1.5 rounded-control border border-line bg-surface px-4 py-2.5 text-sm font-medium text-ink hover:border-line-strong">
            <Layers className="h-4 w-4 text-brand-500" aria-hidden="true" /> See the full workflow
          </Link>
          <Link href="/blog" className="inline-flex items-center gap-1.5 rounded-control border border-line bg-surface px-4 py-2.5 text-sm font-medium text-ink hover:border-line-strong">
            <Brain className="h-4 w-4 text-brand-500" aria-hidden="true" /> Read the seller guides
          </Link>
          <Link href="/faq" className="inline-flex items-center gap-1.5 rounded-control border border-line bg-surface px-4 py-2.5 text-sm font-medium text-ink hover:border-line-strong">
            <Target className="h-4 w-4 text-brand-500" aria-hidden="true" /> FAQ
          </Link>
        </div>
      </main>
      <BottomCta onUpload={onUpload} />
      <PublicFooter />
    </div>
  );
}
