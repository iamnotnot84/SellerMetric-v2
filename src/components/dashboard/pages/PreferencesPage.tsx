import * as React from 'react';
import { Sun, Moon, Monitor, Rows3, PanelLeft, RotateCcw } from 'lucide-react';
import { cn } from '@/components/ui/utils';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Switch } from '@/components/ui/forms';
import { Button } from '@/components/ui/button';
import { useTheme, type Theme } from '@/context/ThemeProvider';
import { useUIPrefs, type Density } from '@/context/UIPrefsContext';
import { SectionTitle } from './shared';

const THEMES: { key: Theme; label: string; icon: React.ElementType; desc: string }[] = [
  { key: 'light', label: 'Light', icon: Sun, desc: 'Always light' },
  { key: 'dark', label: 'Dark', icon: Moon, desc: 'Always dark' },
  { key: 'system', label: 'System', icon: Monitor, desc: 'Follows your OS' },
];

export function PreferencesPage() {
  const { theme, setTheme } = useTheme();
  const { prefs, setPrefs, resetPrefs } = useUIPrefs();

  return (
    <div className="max-w-2xl space-y-5">
      <section aria-label="Appearance">
        <SectionTitle title="Appearance" description="Saved on this device only — no account, no sync" />
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Theme</CardTitle>
            <CardDescription>Choose how the dashboard looks. System follows your operating-system preference.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Theme">
              {THEMES.map(t => {
                const Icon = t.icon;
                const active = theme === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setTheme(t.key)}
                    className={cn(
                      'flex flex-col items-center gap-1.5 rounded-card border p-3.5 text-center transition-colors',
                      active ? 'border-brand-500 bg-brand-soft' : 'border-line bg-surface hover:border-line-strong',
                    )}
                  >
                    <Icon className={cn('h-4.5 w-4.5', active ? 'text-brand-500' : 'text-ink-muted')} aria-hidden="true" />
                    <span className={cn('text-xs font-medium', active ? 'text-brand-600 dark:text-brand-300' : 'text-ink')}>{t.label}</span>
                    <span className="text-[10px] text-ink-faint">{t.desc}</span>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </section>

      <section aria-label="Tables and layout">
        <SectionTitle title="Tables and layout" />
        <Card>
          <CardContent className="divide-y divide-line p-0">
            <div className="flex items-center justify-between gap-4 px-4 py-3.5">
              <div className="min-w-0">
                <p className="flex items-center gap-2 text-[13px] font-medium text-ink">
                  <Rows3 className="h-3.5 w-3.5 text-ink-faint" aria-hidden="true" />
                  Compact table density
                </p>
                <p className="mt-0.5 text-xs text-ink-muted">Tighter rows show more records per screen. Default is comfortable.</p>
              </div>
              <Switch
                checked={prefs.density === 'compact'}
                onCheckedChange={v => setPrefs({ density: (v ? 'compact' : 'comfortable') as Density })}
                aria-label="Compact table density"
              />
            </div>
            <div className="flex items-center justify-between gap-4 px-4 py-3.5">
              <div className="min-w-0">
                <p className="flex items-center gap-2 text-[13px] font-medium text-ink">
                  <PanelLeft className="h-3.5 w-3.5 text-ink-faint" aria-hidden="true" />
                  Collapsed sidebar
                </p>
                <p className="mt-0.5 text-xs text-ink-muted">Show icon-only navigation on desktop. More room for charts and tables.</p>
              </div>
              <Switch
                checked={prefs.sidebarCollapsed}
                onCheckedChange={v => setPrefs({ sidebarCollapsed: v })}
                aria-label="Collapsed sidebar"
              />
            </div>
          </CardContent>
        </Card>
      </section>

      <section aria-label="Reset">
        <Card>
          <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="text-[13px] font-medium text-ink">Reset interface preferences</p>
              <p className="mt-0.5 text-xs text-ink-muted">Restore default theme, density and sidebar state. Report data is not affected.</p>
            </div>
            <Button variant="outline" size="sm" className="gap-1.5" onClick={() => { resetPrefs(); setTheme('system'); }}>
              <RotateCcw className="h-3.5 w-3.5" /> Reset preferences
            </Button>
          </CardContent>
        </Card>
      </section>

      <p className="px-1 text-[11px] leading-relaxed text-ink-faint">
        Preferences are stored in your browser&rsquo;s local storage under the key <code className="rounded bg-canvas-deep px-1 font-mono">sellermetric.prefs</code>.
        They contain interface settings only — never report data. Clearing site data resets them.
      </p>
    </div>
  );
}
