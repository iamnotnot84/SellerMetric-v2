import * as React from 'react';

/**
 * Interface preferences only — theme, density, sidebar state.
 * No seller data is ever written to storage.
 */
export type Density = 'comfortable' | 'compact';

export interface UIPrefs {
  density: Density;
  sidebarCollapsed: boolean;
  showMetricInfo: boolean;
}

const PREFS_KEY = 'sellermetric.prefs';

const DEFAULTS: UIPrefs = {
  density: 'comfortable',
  sidebarCollapsed: false,
  showMetricInfo: true,
};

interface UIPrefsContextValue {
  prefs: UIPrefs;
  setPrefs: (patch: Partial<UIPrefs>) => void;
  resetPrefs: () => void;
}

const UIPrefsContext = React.createContext<UIPrefsContextValue | null>(null);

function read(): UIPrefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULTS;
    const parsed = JSON.parse(raw) as Partial<UIPrefs>;
    return {
      density: parsed.density === 'compact' ? 'compact' : 'comfortable',
      sidebarCollapsed: !!parsed.sidebarCollapsed,
      showMetricInfo: parsed.showMetricInfo !== false,
    };
  } catch {
    return DEFAULTS;
  }
}

export function UIPrefsProvider({ children }: { children: React.ReactNode }) {
  const [prefs, setPrefsState] = React.useState<UIPrefs>(read);

  const setPrefs = React.useCallback((patch: Partial<UIPrefs>) => {
    setPrefsState(prev => {
      const next = { ...prev, ...patch };
      try { localStorage.setItem(PREFS_KEY, JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
  }, []);

  const resetPrefs = React.useCallback(() => {
    setPrefsState(DEFAULTS);
    try { localStorage.removeItem(PREFS_KEY); } catch { /* ignore */ }
  }, []);

  const value = React.useMemo(() => ({ prefs, setPrefs, resetPrefs }), [prefs, setPrefs, resetPrefs]);
  return <UIPrefsContext.Provider value={value}>{children}</UIPrefsContext.Provider>;
}

export function useUIPrefs(): UIPrefsContextValue {
  const ctx = React.useContext(UIPrefsContext);
  if (!ctx) throw new Error('useUIPrefs must be used within UIPrefsProvider');
  return ctx;
}
