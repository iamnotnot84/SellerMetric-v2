# Feature Parity — SellerMetric 1.0 → 2.0

Every feature from the original SellerMetric is preserved, and the calculation engine is byte-for-byte identical. This checklist maps each original capability to its 2.0 implementation.

## Business logic (non-negotiable — preserved exactly)

| v1.0 capability | v1.0 source | 2.0 status | Notes |
| --- | --- | --- | --- |
| Sales aggregation (totals, SKUs, categories, dates) | `processData.ts` | ✅ Identical | File copied verbatim into `src/lib/processData.ts` |
| Cancellation rate = CU/GU×100 (0 if GU=0) | `processData.ts` | ✅ Identical | Locked by regression test |
| Return rate = RU/GU×100 (0 if GU=0) | `processData.ts` | ✅ Identical | Locked by regression test |
| Net realization = FA/GMV×100 (0 if GMV=0) | `processData.ts` | ✅ Identical | Never shown as a rupee amount |
| Revenue contribution = SKU FA / total FA ×100 | `processData.ts` | ✅ Identical | |
| Top 20% SKU contribution (⌈20%×n⌉ SKUs by FA) | `processData.ts` | ✅ Identical | |
| Top 3 SKU dependency | `processData.ts` | ✅ Identical | |
| Global return/cancel averages (above-avg flags) | `processData.ts` | ✅ Identical | 2.0 adds a min-5-unit guard for flags only |
| Highest / lowest revenue day, highest return day | `processData.ts` | ✅ Identical | |
| Date sorting (chronological), SKU sorting (FA desc) | `processData.ts` | ✅ Identical | |
| `exactStr` formatting (en-US, ≤4 decimals) | `processData.ts` | ✅ Identical | |
| Return normalization (column aliases, filtering) | `returnProcessor.ts` | ✅ Identical | |
| Refund = price × qty (qty default 1, price default 0) | `returnProcessor.ts` | ✅ Identical | |
| RTO = Return Type contains "courier" | `returnProcessor.ts` | ✅ Identical | |
| RTO/customer split, avg refund, reasons, trend | `returnProcessor.ts` | ✅ Identical | |
| Insight thresholds (RTO>40%, reason>30%, SKU>15%) | `returnProcessor.ts` | ✅ Identical | Boundary tests included |
| topSkus capped at 50 | `returnProcessor.ts` | ✅ Identical | |
| CSV/TSV parsing (PapaParse, header row) | `fileParser.ts` | ✅ Identical | |
| XLSX/XLS parsing (SheetJS, first sheet, strings) | `fileParser.ts` | ✅ Identical | SheetJS now lazy-loaded |
| Sales/Return auto-detection (signature scoring) | `fileParser.ts` | ✅ Identical | All tie-breakers preserved |
| Format support (.csv/.xlsx/.xls/.tsv) | `fileSupport.ts` | ✅ Identical | |
| Missing SKU/Category/Date → "Unknown" | `processData.ts` | ✅ Identical | |
| Non-numeric → 0; negative values preserved | `processData.ts` | ✅ Identical | |

## Public website

| v1.0 route / feature | 2.0 status | Notes |
| --- | --- | --- |
| `/` landing (hero, features, how-it-works, guides, FAQ, footer) | ✅ Rebuilt in React | Shadow-DOM raw HTML replaced with maintainable components |
| `/features` | ✅ Preserved | Same sections, new design system |
| `/how-it-works` | ✅ Preserved | 6-section workflow with TOC |
| `/privacy` | ✅ Preserved | 6-section privacy guide |
| `/faq` | ✅ Preserved | 18 questions, searchable, categorized |
| `/blog` index | ✅ Preserved | 5 guides |
| 5 blog articles | ✅ Preserved | Full content ported verbatim (sections, formulas, bullets, related links) |
| SEO: titles, descriptions, canonical, OG, structured data | ✅ Preserved | Regenerated per-route; SoftwareApplication schema added to home |
| Sitemap, robots.txt, Google verification file | ✅ Preserved | |
| Vercel clean-URL rewrites | ✅ Preserved | `vercel.json` |
| Dashboard noindex when active | ✅ Preserved | Robots meta flips on data load |
| Author attribution (@oyee.nitishh), branding assets | ✅ Preserved | |

## Dashboard features

| v1.0 capability | 2.0 status | Notes |
| --- | --- | --- |
| Upload Sales report → sales dashboard | ✅ | Plus polished upload dialog with stages |
| Upload Return report → return dashboard | ✅ | |
| Auto-detect report type on upload | ✅ | |
| Add the other report from inside dashboard | ✅ | Top-bar Upload / Manage Reports |
| Replace / clear reports | ✅ | Manage Reports page with confirm dialogs |
| Sales: 8 core KPIs | ✅ | Overview + Sales Analytics |
| Sales: executive summary table | ✅ | Sales Analytics KPI grid |
| Sales: daily revenue trend chart | ✅ | |
| Sales: revenue by category (pie) | ✅ | Now horizontal bars (more readable) |
| Sales: revenue leakage (doughnut) | ✅ | |
| Sales: top 5 SKUs bar chart | ✅ | Top 10, horizontal |
| Sales: returns vs cancellations by category | ✅ | |
| Sales: SKU table (all metrics, rates, contribution) | ✅ | TanStack Table: sort/search/paginate/columns/copy |
| Sales: category table | ✅ | |
| Sales: daily table | ✅ | |
| Sales: revenue concentration callout | ✅ | Dedicated page + concentration curve chart |
| Sales: top-3 dependency callout | ✅ | |
| Sales: high-return / high-cancel flagged SKU lists | ✅ | SKU Analysis → Flagged tab |
| Returns: total returns, refund, avg refund | ✅ | |
| Returns: RTO vs customer split + percentages | ✅ | |
| Returns: top reasons | ✅ | Ranked list + chart + sub-reasons |
| Returns: daily return trend | ✅ | |
| Returns: most returned SKUs (top 50) | ✅ | |
| Returns: search by SKU/product | ✅ | Debounced, filters metrics consistently |
| Returns: return-type filter | ✅ | |
| Returns: SKU detail drawer | ✅ | Reasons, RTO%, refund, evidence-based next steps |
| Returns: automated insights (3 rules) | ✅ | Thresholds unchanged |
| Loading screen | ✅ | Stage-based, no fake progress |
| Error handling | ✅ | Inline error states + toasts (replaces `alert()`) |

## New in 2.0 (clearly separated, documented, tested)

| Feature | Where |
| --- | --- |
| Interactive demo mode (synthetic data, labeled) | Landing "Explore Live Demo" |
| Date-range presets (today/yesterday/7/30/90/this/prev month/custom) | Top-bar date picker |
| Period comparison (equal halves, pp + relative deltas) | Compare Performance |
| Advanced sales filters (category, SKU, revenue/return/cancel ranges) | Filter bar on sales pages |
| Return reason/status filters | Returns pages |
| Actionable insights engine (what/why/impact/action/link) | Advanced Insights + Overview |
| Exports: CSV (5 views), Excel workbook, executive PDF, print, chart PNG | Export menu |
| Metric glossary + per-KPI formula tooltips | Help page + KPI cards |
| SKU comparison prep (multi-select tables) | Tables support row selection |
| Light / dark / system themes | Top-bar + Preferences |
| Command palette (⌘K) | Global |
| Keyboard shortcuts (⌘K, ⌘U, ?) | Help page |
| Copy-SKU actions | Tables + drawers |
| Column visibility, density, pagination | All tables |
| Full-screen charts + PNG download | Chart cards |
| Saved interface preferences | Preferences (localStorage) |
| Collapsible sidebar, mobile bottom-sheet nav | App shell |
| Data-quality summary on upload | Upload dialog |
| Example report downloads | Upload dialog |
| Searchable metric glossary | Help page |

## Known v1.0 issues fixed in 2.0

- Landing page "CONNECTED STORE / Data synced" fake indicator and "Net Realization ₹3,96,440" (rupee amount for a rate) — removed; preview now uses real components with labeled sample data.
- `window.alert()` error handling — replaced with inline states + toasts.
- Raw-HTML shadow-DOM landing — refactored to React components.
- No dark mode, no filtering, no export, no demo — all added.
