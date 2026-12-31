import * as React from 'react';
import { ReportProvider, useReports } from '@/context/ReportContext';
import { FilterProvider } from '@/context/FilterContext';
import { ThemeProvider } from '@/context/ThemeProvider';
import { UIPrefsProvider } from '@/context/UIPrefsContext';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Toaster } from '@/components/ui/toaster';
import { UploadDialog } from '@/components/dashboard/UploadDialog';

/**
 * SellerMetric 2.0 — application root.
 *
 * State machine:
 * - Public pages (landing, features, guides…) render for their routes.
 * - On `/`, the landing page shows until a report is loaded (or demo mode
 *   starts), then the analytics dashboard takes over in the same session.
 * - When the dashboard is active, the robots meta flips to noindex (private
 *   seller data is never indexed).
 */
const DashboardApp = React.lazy(() => import('@/components/dashboard/DashboardApp').then(m => ({ default: m.DashboardApp })));
const LandingPage = React.lazy(() => import('@/components/landing/LandingPage').then(m => ({ default: m.LandingPage })));
const FeaturesPage = React.lazy(() => import('@/components/info/FeaturesPage').then(m => ({ default: m.FeaturesPage })));
const HowItWorksPage = React.lazy(() => import('@/components/info/HowItWorksPage').then(m => ({ default: m.HowItWorksPage })));
const PrivacyPage = React.lazy(() => import('@/components/info/PrivacyPage').then(m => ({ default: m.PrivacyPage })));
const FaqPage = React.lazy(() => import('@/components/info/FaqPage').then(m => ({ default: m.FaqPage })));
const BlogIndexPage = React.lazy(() => import('@/components/info/BlogPages').then(m => ({ default: m.BlogIndexPage })));
const BlogArticlePage = React.lazy(() => import('@/components/info/BlogPages').then(m => ({ default: m.BlogArticlePage })));

function PageLoading({ label }: { label?: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas" role="status" aria-label={label ?? 'Loading'}>
      <div className="space-y-3 text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-line border-t-brand-500" />
        {label && <p className="text-xs text-ink-muted">{label}</p>}
      </div>
    </div>
  );
}

function AppInner() {
  const { hasData, startDemo } = useReports();
  const path = React.useMemo(() => window.location.pathname.replace(/\/$/, '') || '/', []);
  const [uploadOpen, setUploadOpen] = React.useState(false);

  React.useEffect(() => {
    const robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!robots) return;
    robots.content = hasData
      ? 'noindex, nofollow'
      : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
  }, [hasData]);

  const openUpload = React.useCallback(() => setUploadOpen(true), []);
  const closeUpload = React.useCallback(() => setUploadOpen(false), []);

  let node: React.ReactNode;
  if (path === '/') {
    if (hasData) {
      node = <DashboardApp />;
    } else {
      node = (
        <>
          <LandingPage onUpload={openUpload} onStartDemo={() => startDemo()} />
          <UploadDialog open={uploadOpen} onClose={closeUpload} />
        </>
      );
    }
  } else if (path === '/features') {
    node = <FeaturesPage onUpload={openUpload} />;
  } else if (path === '/how-it-works') {
    node = <HowItWorksPage onUpload={openUpload} />;
  } else if (path === '/privacy') {
    node = <PrivacyPage onUpload={openUpload} />;
  } else if (path === '/faq') {
    node = <FaqPage onUpload={openUpload} />;
  } else if (path === '/blog') {
    node = <BlogIndexPage />;
  } else if (path.startsWith('/blog/')) {
    node = <BlogArticlePage slug={path.slice('/blog/'.length)} />;
  } else {
    node = <LandingPage onUpload={openUpload} onStartDemo={() => startDemo()} />;
  }

  return (
    <React.Suspense fallback={<PageLoading label="Loading SellerMetric…" />}>
      {node}
    </React.Suspense>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <ReportProvider>
        <FilterProvider>
          <UIPrefsProvider>
            <TooltipProvider>
              <AppInner />
              <Toaster />
            </TooltipProvider>
          </UIPrefsProvider>
        </FilterProvider>
      </ReportProvider>
    </ThemeProvider>
  );
}
