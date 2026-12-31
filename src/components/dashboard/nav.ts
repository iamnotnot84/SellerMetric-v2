import {
  LayoutDashboard, BarChart3, RotateCcw, Package, Layers, CalendarDays, TrendingDown,
  Truck, MessageSquareWarning, Brain, GitCompareArrows, FolderCog, CircleHelp, Settings2,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export type PageId =
  | 'overview' | 'sales' | 'returns'
  | 'sku' | 'category' | 'trends' | 'leakage'
  | 'rto' | 'reasons' | 'insights' | 'compare'
  | 'manage' | 'help' | 'preferences';

export interface NavItem {
  id: PageId;
  label: string;
  icon: LucideIcon;
  /** Which report data this page needs. Empty = always available. */
  requires?: ('sales' | 'returns')[];
}

export const NAV_GROUPS: { group: string; items: NavItem[] }[] = [
  {
    group: 'Workspace',
    items: [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard },
      { id: 'sales', label: 'Sales Analytics', icon: BarChart3, requires: ['sales'] },
      { id: 'returns', label: 'Return Analytics', icon: RotateCcw, requires: ['returns'] },
    ],
  },
  {
    group: 'Performance',
    items: [
      { id: 'sku', label: 'SKU Analysis', icon: Package, requires: ['sales'] },
      { id: 'category', label: 'Category Analysis', icon: Layers, requires: ['sales'] },
      { id: 'trends', label: 'Daily Trends', icon: CalendarDays, requires: ['sales'] },
      { id: 'leakage', label: 'Revenue Leakage', icon: TrendingDown, requires: ['sales'] },
    ],
  },
  {
    group: 'Intelligence',
    items: [
      { id: 'rto', label: 'RTO Analysis', icon: Truck, requires: ['returns'] },
      { id: 'reasons', label: 'Return Reasons', icon: MessageSquareWarning, requires: ['returns'] },
      { id: 'insights', label: 'Advanced Insights', icon: Brain },
      { id: 'compare', label: 'Compare Performance', icon: GitCompareArrows, requires: ['sales'] },
    ],
  },
  {
    group: 'Tools',
    items: [
      { id: 'manage', label: 'Manage Reports', icon: FolderCog },
      { id: 'help', label: 'Help and Guides', icon: CircleHelp },
      { id: 'preferences', label: 'Preferences', icon: Settings2 },
    ],
  },
];

export const ALL_NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap(g => g.items);

export function pageTitle(id: PageId): string {
  return ALL_NAV_ITEMS.find(i => i.id === id)?.label ?? 'Overview';
}

export const PAGE_DESCRIPTIONS: Partial<Record<PageId, string>> = {
  overview: 'Your business at a glance — revenue, leakage, and what needs attention.',
  sales: 'Complete sales performance from your Flipkart Sales Report.',
  returns: 'Return intelligence — RTO, customer returns, refunds and reasons.',
  sku: 'Product-level revenue, return and cancellation analysis.',
  category: 'How each category contributes revenue and leakage.',
  trends: 'Day-by-day revenue, returns and cancellations.',
  leakage: 'How reported GMV relates to returns, cancellations and final sales.',
  rto: 'Failed-delivery analysis from courier return records.',
  reasons: 'Why customers send products back.',
  insights: 'Deterministic, rule-based analysis of your loaded reports.',
  compare: 'Compare two equal periods of your report.',
  manage: 'View, replace or clear the reports loaded in this session.',
  help: 'Shortcuts, metric definitions and seller guides.',
  preferences: 'Theme, table density and interface options.',
};
