import * as React from 'react';
import { Menu, Moon, Sun, Monitor, CircleHelp, Upload, FileBarChart2, RotateCcw } from 'lucide-react';
import { cn } from '@/components/ui/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { DateRangePicker } from './DateRangePicker';
import { ExportMenu } from './ExportMenu';
import { pageTitle, type PageId } from './nav';
import { useReports } from '@/context/ReportContext';
import { useFilters } from '@/context/FilterContext';
import { useTheme } from '@/context/ThemeProvider';
import { formatDateDisplay } from '@/lib/format';

export function Topbar({
  page,
  onUpload,
  onMobileMenu,
  onHelp,
  onManage,
}: {
  page: PageId;
  onUpload: () => void;
  onMobileMenu: () => void;
  onHelp: () => void;
  onManage: () => void;
}) {
  const { theme, resolved, setTheme } = useTheme();
  const { salesMeta, returnMeta, sales, returnRecords, demo } = useReports();
  const { salesFilters, setSalesFilters, returnFilters, setReturnFilters } = useFilters();

  const isReturnsPage = page === 'returns' || page === 'rto' || page === 'reasons';
  const activeRange = isReturnsPage ? returnFilters.range : salesFilters.range;
  const setActiveRange = (r: typeof salesFilters.range) => {
    if (isReturnsPage) setReturnFilters(f => ({ ...f, range: r }));
    else setSalesFilters(f => ({ ...f, range: r }));
  };

  const dateBounds = React.useMemo(() => {
    const metas = [salesMeta, returnMeta].filter(Boolean) as NonNullable<typeof salesMeta>[];
    if (metas.length === 0) return null;
    const from = metas.map(m => m.dateFrom).filter((x): x is string => !!x).sort()[0];
    const to = metas.map(m => m.dateTo).filter((x): x is string => !!x).sort().at(-1);
    return from && to ? { from, to } : null;
  }, [salesMeta, returnMeta]);

  return (
    <header className="no-print sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur-sm">
      <div className="flex h-14 items-center gap-2 px-3 sm:gap-3 sm:px-5">
        <Button variant="ghost" size="icon" className="sm:hidden" onClick={onMobileMenu} aria-label="Open navigation">
          <Menu className="h-4.5 w-4.5" />
        </Button>

        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[15px] font-semibold leading-tight text-ink">{pageTitle(page)}</h1>
          <p className="truncate text-[11px] text-ink-faint">
            {dateBounds
              ? `${formatDateDisplay(dateBounds.from)} – ${formatDateDisplay(dateBounds.to)}`
              : 'No reports loaded'}
            {demo && <span className="ml-1.5 font-medium text-info">· Demo data</span>}
          </p>
        </div>

        {/* Report chips */}
        <div className="hidden items-center gap-1.5 lg:flex">
          {sales && (
            <button type="button" onClick={onManage} aria-label="Manage sales report">
              <Badge tone="brand" className="gap-1 py-1 hover:opacity-80">
                <FileBarChart2 className="h-3 w-3" aria-hidden="true" />
                Sales · {sales.totalSkuCount.toLocaleString('en-IN')} SKUs
              </Badge>
            </button>
          )}
          {returnRecords.length > 0 && (
            <button type="button" onClick={onManage} aria-label="Manage return report">
              <Badge tone="warning" className="gap-1 py-1 hover:opacity-80">
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                Returns · {returnRecords.length.toLocaleString('en-IN')}
              </Badge>
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <DateRangePicker
            value={activeRange}
            onChange={setActiveRange}
            disabledDatesNote={isReturnsPage ? 'Filters return records by Return Requested Date' : 'Filters sales records by Order Date'}
          />
          <ExportMenu />
          <Button variant="primary" size="sm" onClick={onUpload} className="hidden gap-1.5 sm:inline-flex" aria-label="Upload report">
            <Upload className="h-3.5 w-3.5" />
            Upload
          </Button>
          <Button variant="ghost" size="icon" onClick={onUpload} className="sm:hidden" aria-label="Upload report">
            <Upload className="h-4 w-4" />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Theme">
                {resolved === 'dark' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setTheme('light')} className={cn(theme === 'light' && 'bg-canvas-deep')}>
                <Sun className="h-3.5 w-3.5" /> Light
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTheme('dark')} className={cn(theme === 'dark' && 'bg-canvas-deep')}>
                <Moon className="h-3.5 w-3.5" /> Dark
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTheme('system')} className={cn(theme === 'system' && 'bg-canvas-deep')}>
                <Monitor className="h-3.5 w-3.5" /> System
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button variant="ghost" size="icon" onClick={onHelp} aria-label="Help and keyboard shortcuts">
            <CircleHelp className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  );
}
