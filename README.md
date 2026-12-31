# SellerMetric 2.0

**Free, private Flipkart seller analytics.** Turn your Sales and Return reports into clear insights about revenue, product performance, cancellations and customer returns — processed entirely in your browser.

No login. No account. No server upload. No spreadsheet skills required.

---

## What it does

SellerMetric reads standard Flipkart Seller Hub report exports and calculates:

**Sales Report** — Total GMV, gross/final units, cancellation & return rates, net realization, revenue leakage, SKU & category contribution, daily trends, revenue concentration (top 20% / top 3 dependency), and above-average return/cancellation flags.

**Return Report** — Return records, refund leakage (price × quantity), RTO share vs customer returns, return reasons & sub-reasons, daily return trends, most-returned SKUs, and rule-based automated insights.

**Both together** — upload either report first, add the other later. Revenue leakage is never double-counted.

## Product promises

- **Free to use** — no subscription, no email.
- **No login required** — no account creation, no Flipkart credentials.
- **Private browser processing** — reports are parsed and calculated in your browser tab. Nothing is uploaded, stored on a server, or kept after you close the tab.
- **Browser-based** — works on desktop, tablet and mobile.

## Technology

| Layer | Choice |
| --- | --- |
| Framework | React 19 + TypeScript (strict) |
| Build | Vite 7 |
| Styling | Tailwind CSS 4 with design tokens (light + dark themes) |
| Charts | Chart.js 4 + react-chartjs-2 |
| Parsing | PapaParse (CSV/TSV) · SheetJS (XLSX/XLS, on-demand) |
| Tables | TanStack Table + TanStack Virtual |
| UI primitives | Radix UI · vaul (drawers) · sonner (toasts) |
| Dates | date-fns · react-day-picker |
| Tests | Vitest (102 calculation regression tests) |

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
```

```bash
npm run build      # production build → dist/
npm run preview    # serve the production build
npm run typecheck  # strict TypeScript check
npm test           # calculation regression tests
```

## Project structure

```
src/
├── lib/                  # Business logic — the calculation engine (preserved from v1.0)
│   ├── types.ts          #   Data types
│   ├── fileSupport.ts    #   Format detection (.csv/.xlsx/.xls/.tsv)
│   ├── fileParser.ts     #   Parsing + Sales/Return auto-detection
│   ├── processData.ts    #   Sales aggregation engine (NON-NEGOTIABLE)
│   ├── returnProcessor.ts#   Return normalization + metrics engine (NON-NEGOTIABLE)
│   ├── filtering.ts      #   NEW: date/advanced filters (reuses the engines)
│   ├── insights.ts       #   NEW: deterministic sales insight rules
│   ├── export.ts         #   NEW: CSV/Excel/PDF exports (formula-injection safe)
│   ├── demoData.ts       #   NEW: synthetic demo datasets
│   ├── format.ts         #   Indian currency / number / date formatting
│   ├── metrics.ts        #   Metric glossary (formulas, sources, examples)
│   └── reportProcessing.ts # Upload pipeline orchestration + data quality
├── components/
│   ├── ui/               # Design system primitives
│   ├── charts/           # Chart.js visualizations
│   ├── dashboard/        # Analytics workspace (shell, pages, tables, drawers)
│   ├── landing/          # Public landing page
│   └── info/             # Features, How It Works, Privacy, FAQ, Blog
├── context/              # Report / Filter / Theme / UI-preference state
└── styles/               # Design tokens (light + dark)

tests/                    # Vitest calculation regression suite
scripts/                  # Static SEO page generation
docs/                     # Feature parity, calculation validation, limitations
```

## Architecture notes

- **Multi-page app.** Each public route (`/features`, `/blog/...`) is a static HTML entry with its own SEO metadata, canonical URL and structured data. The analytics dashboard is a client-side workspace on `/`. Vercel rewrites map clean URLs to the static entries (`vercel.json`).
- **Calculation engine is isolated.** All business math lives in `src/lib/` and is covered by regression tests. The UI never reimplements a formula — it only displays engine output. Filtering and comparison features re-run the *same* `processData()` / `computeReturnMetrics()` functions on record subsets, so filtered numbers always match unfiltered semantics.
- **Privacy by construction.** Report data lives in React state (memory) only. The only localStorage keys are `sellermetric.theme` and `sellermetric.prefs` (interface settings). No analytics, no error reporting, no external API calls, no seller data in URLs or console logs.
- **On-demand heavy dependencies.** SheetJS (~500 KB) and jsPDF (~390 KB) are dynamically imported — CSV/TSV users and non-exporters never download them.

## Documentation

- [`docs/FEATURE_PARITY.md`](docs/FEATURE_PARITY.md) — v1.0 → 2.0 feature parity checklist
- [`docs/CALCULATION_VALIDATION.md`](docs/CALCULATION_VALIDATION.md) — calculation validation report
- [`docs/LIMITATIONS.md`](docs/LIMITATIONS.md) — documented limitations and known issues

## Deployment

Static Vercel deployment. `vercel.json` contains the framework preset, build command, clean-URL rewrites and asset caching headers. The production deployment is **not** overwritten by this repository — publishing requires explicit authorization.

## License & attribution

Built by [Nitish Kumar](https://www.instagram.com/oyee.nitishh/), an independent Flipkart seller.
Not affiliated with Flipkart. Flipkart is a trademark of Flipkart Private Limited.
