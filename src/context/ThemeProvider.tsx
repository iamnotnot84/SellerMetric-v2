import * as React from 'react';

export type Theme = 'light' | 'dark' | 'system';

const THEME_KEY = 'sellermetric.theme';

interface ThemeContextValue {
  theme: Theme;
  resolved: 'light' | 'dark';
  setTheme: (t: Theme) => void;
}

const ThemeContext = React.createContext<ThemeContextValue | null>(null);

function readStored(): Theme {
  try {
    const v = localStorage.getItem(THEME_KEY);
    if (v === 'light' || v === 'dark' || v === 'system') return v;
  } catch { /* storage unavailable */ }
  return 'system';
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = React.useState<Theme>(readStored);
  const [systemDark, setSystemDark] = React.useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches,
  );

  React.useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const resolved: 'light' | 'dark' = theme === 'system' ? (systemDark ? 'dark' : 'light') : theme;

  React.useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', resolved === 'dark');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', resolved === 'dark' ? '#0B1220' : '#F7F9FC');
  }, [resolved]);

  const setTheme = React.useCallback((t: Theme) => {
    setThemeState(t);
    try { localStorage.setItem(THEME_KEY, t); } catch { /* ignore */ }
  }, []);

  const value = React.useMemo(() => ({ theme, resolved, setTheme }), [theme, resolved, setTheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = React.useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}

/** Theme-aware palette for Chart.js (charts can't read CSS vars directly). */
export interface ChartPalette {
  grid: string;
  axis: string;
  tooltipBg: string;
  tooltipBorder: string;
  brand: string;
  brandSoft: string;
  positive: string;
  positiveSoft: string;
  negative: string;
  negativeSoft: string;
  warning: string;
  warningSoft: string;
  info: string;
  infoSoft: string;
  surface: string;
  ink: string;
  inkMuted: string;
  series: string[];
}

export function useChartPalette(): ChartPalette {
  const { resolved } = useTheme();
  return React.useMemo<ChartPalette>(() => {
    if (resolved === 'dark') {
      return {
        grid: 'rgba(241,245,249,0.07)',
        axis: '#94a3b8',
        tooltipBg: 'rgba(17,24,39,0.95)',
        tooltipBorder: 'rgba(148,163,184,0.25)',
        brand: '#60a5fa',
        brandSoft: 'rgba(96,165,250,0.14)',
        positive: '#34d399',
        positiveSoft: 'rgba(52,211,153,0.14)',
        negative: '#f87171',
        negativeSoft: 'rgba(248,113,113,0.14)',
        warning: '#fbbf24',
        warningSoft: 'rgba(251,191,36,0.14)',
        info: '#38bdf8',
        infoSoft: 'rgba(56,189,248,0.14)',
        surface: '#111827',
        ink: '#f1f5f9',
        inkMuted: '#94a3b8',
        series: ['#60a5fa', '#34d399', '#fbbf24', '#f87171', '#a78bfa', '#f472b6', '#22d3ee', '#a3e635', '#fb923c', '#94a3b8'],
      };
    }
    return {
      grid: 'rgba(15,23,42,0.06)',
      axis: '#64748b',
      tooltipBg: 'rgba(15,23,42,0.92)',
      tooltipBorder: 'rgba(148,163,184,0.3)',
      brand: '#2563eb',
      brandSoft: 'rgba(37,99,235,0.10)',
      positive: '#059669',
      positiveSoft: 'rgba(5,150,105,0.10)',
      negative: '#dc2626',
      negativeSoft: 'rgba(220,38,38,0.10)',
      warning: '#d97706',
      warningSoft: 'rgba(217,119,6,0.10)',
      info: '#0284c7',
      infoSoft: 'rgba(2,132,199,0.10)',
      surface: '#ffffff',
      ink: '#0f172a',
      inkMuted: '#64748b',
      series: ['#2563eb', '#059669', '#d97706', '#dc2626', '#7c3aed', '#db2777', '#0891b2', '#65a30d', '#ea580c', '#64748b'],
    };
  }, [resolved]);
}
