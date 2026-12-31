import { PanelLeftClose, PanelLeftOpen, Upload, Sparkles } from 'lucide-react';
import { cn } from '@/components/ui/utils';
import { NAV_GROUPS, type PageId } from './nav';
import { useReports } from '@/context/ReportContext';
import { useUIPrefs } from '@/context/UIPrefsContext';
import { Button } from '@/components/ui/button';

export function BrandMark({ size = 28 }: { size?: number }) {
  return (
    <img
      src="/assets/logo-mark.png"
      alt=""
      width={size}
      height={size}
      className="shrink-0 object-contain"
      style={{ width: size, height: size }}
    />
  );
}

export function BrandWordmark({ className }: { className?: string }) {
  return (
    <span className={cn('text-[15px] font-bold tracking-tight text-ink', className)}>
      Seller<span className="text-brand-500">Metric</span>
    </span>
  );
}

interface SidebarProps {
  page: PageId;
  onNavigate: (p: PageId) => void;
  onUpload: () => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export function Sidebar({ page, onNavigate, onUpload, mobileOpen, onMobileClose }: SidebarProps) {
  const { prefs, setPrefs } = useUIPrefs();
  const { sales, returnRecords, demo } = useReports();
  const collapsed = prefs.sidebarCollapsed;

  const hasSales = !!sales;
  const hasReturns = returnRecords.length > 0;

  const content = (mobile = false) => (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className={cn('flex h-14 items-center gap-2.5 border-b border-line px-4', collapsed && 'justify-center px-2')}>
        <BrandMark size={26} />
        {!collapsed && <BrandWordmark />}
      </div>

      {/* Nav */}
      <nav className="scroll-slim flex-1 overflow-y-auto px-2.5 py-3" aria-label={mobile ? 'Dashboard navigation (mobile)' : 'Dashboard navigation'}>
        {NAV_GROUPS.map(group => {
          const items = group.items.filter(item => {
            if (!item.requires) return true;
            return item.requires.some(r => (r === 'sales' ? hasSales : hasReturns));
          });
          if (items.length === 0) return null;
          return (
            <div key={group.group} className="mb-4 last:mb-0">
              {!collapsed && (
                <p className="mb-1 px-2.5 text-[10px] font-semibold uppercase tracking-wider text-ink-faint">
                  {group.group}
                </p>
              )}
              <ul className="space-y-0.5">
                {items.map(item => {
                  const active = page === item.id;
                  const Icon = item.icon;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => { onNavigate(item.id); onMobileClose(); }}
                        aria-current={active ? 'page' : undefined}
                        title={collapsed ? item.label : undefined}
                        className={cn(
                          'group flex w-full items-center gap-2.5 rounded-control px-2.5 py-2 text-[13px] font-medium transition-colors duration-150',
                          collapsed && 'justify-center px-0',
                          active
                            ? 'bg-brand-soft text-brand-600 dark:text-brand-300'
                            : 'text-ink-muted hover:bg-canvas-deep hover:text-ink',
                        )}
                      >
                        <Icon className={cn('h-4 w-4 shrink-0', active ? 'text-brand-500' : 'text-ink-faint group-hover:text-ink-muted')} aria-hidden="true" />
                        {!collapsed && <span className="truncate">{item.label}</span>}
                        {!collapsed && item.id === 'returns' && hasReturns && (
                          <span className="tnum ml-auto rounded-full bg-canvas-deep px-1.5 py-0.5 text-[10px] font-semibold text-ink-faint">
                            {returnRecords.length > 999 ? '999+' : returnRecords.length}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-line p-2.5">
        {demo && !collapsed && (
          <div className="mb-2 flex items-center gap-1.5 rounded-control border border-info-line bg-info-soft px-2.5 py-1.5 text-[11px] font-medium text-info">
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            Demo data — sample only
          </div>
        )}
        <Button variant="primary" size="sm" onClick={() => { onUpload(); onMobileClose(); }} className={cn('w-full gap-1.5', collapsed && 'px-0')} aria-label="Upload report">
          <Upload className="h-3.5 w-3.5" />
          {!collapsed && 'Upload report'}
        </Button>
        {!collapsed && (
          <p className="mt-2.5 px-1 text-[10px] leading-relaxed text-ink-faint">
            Free · No login · Private browser processing
          </p>
        )}
      </div>

      {/* Collapse toggle (desktop only) */}
      <div className="hidden border-t border-line p-2.5 sm:block">
        <button
          type="button"
          onClick={() => setPrefs({ sidebarCollapsed: !collapsed })}
          className="flex w-full items-center justify-center gap-1.5 rounded-control py-1.5 text-[11px] text-ink-faint transition-colors hover:bg-canvas-deep hover:text-ink"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <PanelLeftOpen className="h-3.5 w-3.5" /> : <PanelLeftClose className="h-3.5 w-3.5" />}
          {!collapsed && 'Collapse'}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={cn(
          'no-print hidden shrink-0 border-r border-line bg-surface transition-[width] duration-200 ease-out sm:block',
          collapsed ? 'w-16' : 'w-60',
        )}
      >
        {content()}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 sm:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <div className="absolute inset-0 bg-navy-900/50" onClick={onMobileClose} aria-hidden="true" />
          <div className="absolute inset-y-0 left-0 w-72 border-r border-line bg-surface shadow-overlay" style={{ animation: 'slideInLeft 180ms ease-out' }}>
            {content(true)}
          </div>
        </div>
      )}
    </>
  );
}
