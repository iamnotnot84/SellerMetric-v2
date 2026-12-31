import * as React from 'react';
import { PAGE_DESCRIPTIONS, pageTitle, type PageId } from './nav';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { UploadDialog } from './UploadDialog';
import { CommandPalette, buildPaletteItems } from './CommandPalette';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { OverviewPage } from './pages/OverviewPage';
import { SalesPage } from './pages/SalesPage';
import { ReturnsPage } from './pages/ReturnsPage';
import { SkuPage } from './pages/SkuPage';
import { CategoryPage } from './pages/CategoryPage';
import { TrendsPage } from './pages/TrendsPage';
import { LeakagePage } from './pages/LeakagePage';
import { RtoPage } from './pages/RtoPage';
import { ReasonsPage } from './pages/ReasonsPage';
import { InsightsPage } from './pages/InsightsPage';
import { ComparePage } from './pages/ComparePage';
import { ManageReportsPage } from './pages/ManageReportsPage';
import { HelpPage } from './pages/HelpPage';
import { PreferencesPage } from './pages/PreferencesPage';
import { useReports } from '@/context/ReportContext';

export function DashboardApp() {
  const { hasData, sales, returnRecords, demo, startDemo, exitDemo } = useReports();
  const [page, setPage] = React.useState<PageId>('overview');
  const [uploadOpen, setUploadOpen] = React.useState(false);
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);
  const [paletteOpen, setPaletteOpen] = React.useState(false);
  const mainRef = React.useRef<HTMLElement>(null);

  // If the current page needs a report that gets cleared, fall back to overview.
  React.useEffect(() => {
    const needsSales = ['sales', 'sku', 'category', 'trends', 'leakage', 'compare'];
    const needsReturns = ['returns', 'rto', 'reasons'];
    if (needsSales.includes(page) && !sales) setPage('overview');
    else if (needsReturns.includes(page) && returnRecords.length === 0) setPage('overview');
  }, [page, sales, returnRecords]);

  const navigate = React.useCallback((p: string) => {
    setPage(p as PageId);
    mainRef.current?.scrollTo({ top: 0 });
    window.scrollTo({ top: 0 });
  }, []);

  // Global keyboard shortcuts
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === 'k') { e.preventDefault(); setPaletteOpen(o => !o); }
      else if (mod && e.key.toLowerCase() === 'u') { e.preventDefault(); setUploadOpen(true); }
      else if (e.key === '?' && !mod && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLTextAreaElement)) {
        navigate('help');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navigate]);

  const paletteItems = React.useMemo(() => buildPaletteItems(navigate, {
    upload: () => setUploadOpen(true),
    export: () => setPage('manage'), // export lives in the top bar; manage is the closest tool page
    toggleTheme: () => {
      // cycle light → dark → system via document class
      const root = document.documentElement;
      const isDark = root.classList.contains('dark');
      root.classList.toggle('dark', !isDark);
    },
    openGlossary: () => navigate('help'),
    startDemo: () => { startDemo(); setPage('overview'); },
    exitDemo: () => { exitDemo(); },
    isDemo: demo,
  }), [navigate, demo, startDemo, exitDemo]);

  if (!hasData) {
    // No reports at all — the dashboard shows a welcome screen with demo option.
    return (
      <TooltipProvider>
        <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 text-center">
          <div className="max-w-md space-y-4">
            <h1 className="text-xl font-semibold text-ink">No reports loaded</h1>
            <p className="text-sm leading-relaxed text-ink-muted">
              Upload a Flipkart Sales or Return report to start, or explore the dashboard with clearly labelled sample data.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <button type="button" onClick={() => setUploadOpen(true)} className="inline-flex h-9 items-center gap-2 rounded-control bg-brand-500 px-4 text-sm font-medium text-white hover:bg-brand-600">
                Upload report
              </button>
              <button type="button" onClick={() => { startDemo(); setPage('overview'); }} className="inline-flex h-9 items-center gap-2 rounded-control border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-canvas-deep">
                Explore live demo
              </button>
            </div>
          </div>
          <UploadDialog open={uploadOpen} onClose={() => setUploadOpen(false)} />
          <Toaster />
        </div>
      </TooltipProvider>
    );
  }

  const pageNode = (() => {
    switch (page) {
      case 'overview': return <OverviewPage onUpload={() => setUploadOpen(true)} onNavigate={navigate} />;
      case 'sales': return <SalesPage onUpload={() => setUploadOpen(true)} />;
      case 'returns': return <ReturnsPage onUpload={() => setUploadOpen(true)} />;
      case 'sku': return <SkuPage onUpload={() => setUploadOpen(true)} />;
      case 'category': return <CategoryPage onUpload={() => setUploadOpen(true)} />;
      case 'trends': return <TrendsPage onUpload={() => setUploadOpen(true)} />;
      case 'leakage': return <LeakagePage onUpload={() => setUploadOpen(true)} />;
      case 'rto': return <RtoPage onUpload={() => setUploadOpen(true)} />;
      case 'reasons': return <ReasonsPage onUpload={() => setUploadOpen(true)} />;
      case 'insights': return <InsightsPage onUpload={() => setUploadOpen(true)} onNavigate={navigate} />;
      case 'compare': return <ComparePage onUpload={() => setUploadOpen(true)} />;
      case 'manage': return <ManageReportsPage onUpload={() => setUploadOpen(true)} />;
      case 'help': return <HelpPage />;
      case 'preferences': return <PreferencesPage />;
      default: return <OverviewPage onUpload={() => setUploadOpen(true)} onNavigate={navigate} />;
    }
  })();

  return (
    <TooltipProvider>
      <div className="flex h-screen overflow-hidden bg-canvas">
        <Sidebar
          page={page}
          onNavigate={navigate}
          onUpload={() => setUploadOpen(true)}
          mobileOpen={mobileNavOpen}
          onMobileClose={() => setMobileNavOpen(false)}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar
            page={page}
            onUpload={() => setUploadOpen(true)}
            onMobileMenu={() => setMobileNavOpen(true)}
            onHelp={() => navigate('help')}
            onManage={() => navigate('manage')}
          />
          <main ref={mainRef} className="scroll-slim flex-1 overflow-y-auto" tabIndex={-1}>
            <div className="mx-auto max-w-[1400px] px-3 py-4 sm:px-5 sm:py-5">
              {PAGE_DESCRIPTIONS[page] && (
                <p className="mb-4 hidden text-xs text-ink-muted lg:block">{PAGE_DESCRIPTIONS[page]}</p>
              )}
              <ErrorBoundary label={pageTitle(page)}>{pageNode}</ErrorBoundary>
              <footer className="no-print mt-8 border-t border-line pt-4 pb-2 text-center">
                <p className="text-[11px] text-ink-faint">
                  SellerMetric · Processed privately in your browser · Not affiliated with Flipkart
                </p>
              </footer>
            </div>
          </main>
        </div>
      </div>

      <UploadDialog open={uploadOpen} onClose={() => setUploadOpen(false)} />
      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} items={paletteItems} />
      <Toaster />
    </TooltipProvider>
  );
}
