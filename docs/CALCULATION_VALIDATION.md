# Calculation Validation Report — SellerMetric 2.0

## Method

The v1.0 calculation engine (`processData.ts`, `returnProcessor.ts`, `fileParser.ts`, `fileSupport.ts`, `types.ts`) was copied **verbatim** into `src/lib/`. No formula, threshold, rounding rule, sort order, zero-denominator guard or fallback value was changed. Validation runs at three levels:

1. **Unit regression tests** (`tests/`, Vitest) — lock the exact engine behavior, including the specification's baseline datasets and edge cases.
2. **End-to-end browser validation** — the same baseline file is uploaded through the real UI and the rendered dashboard is asserted to show the expected numbers.
3. **Production build check** — the production bundle is exercised in a headless browser; zero console errors.

## Baseline sales dataset (specification §19)

Input (3 rows, 3 SKUs, 2 categories, 2 dates):

| SKU | Category | Order Date | GU | GMV | CU | CA | RU | RA | FU | FA |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| SKU-A | Cat-1 | 2026-08-01 | 100 | 50000 | 5 | 2500 | 10 | 5000 | 85 | 42500 |
| SKU-B | Cat-1 | 2026-08-01 | 80 | 40000 | 4 | 2000 | 8 | 4000 | 68 | 34000 |
| SKU-C | Cat-2 | 2026-08-02 | 60 | 30000 | 3 | 1500 | 6 | 3000 | 51 | 25500 |

| Metric | Expected | Engine result | Unit test | E2E (rendered) |
| --- | ---: | ---: | --- | --- |
| Gross Units | 240 | 240 | ✅ | ✅ |
| GMV | ₹1,20,000 | 120000 | ✅ | ✅ |
| Cancellation Units | 12 | 12 | ✅ | ✅ |
| Cancellation Amount | ₹6,000 | 6000 | ✅ | ✅ |
| Return Units | 24 | 24 | ✅ | ✅ |
| Return Amount | ₹12,000 | 12000 | ✅ | ✅ |
| Final Sale Units | 204 | 204 | ✅ | ✅ |
| Final Sale Amount | ₹1,02,000 | 102000 | ✅ | ✅ |
| Cancellation Rate | 5% | 5 | ✅ | ✅ |
| Return Rate | 10% | 10 | ✅ | ✅ |
| Net Realization | 85% | 85 | ✅ | ✅ |

Additional verified semantics: SKU sort by FA desc (`SKU-A, SKU-B, SKU-C`), category aggregation (Cat-1 = ₹76,500), date sort chronological, highest revenue day 2026-08-01 (₹76,500), lowest 2026-08-02 (₹25,500), highest return day 2026-08-01 (18 units), top-20% count = ⌈3×0.2⌉ = 1 → 41.67%, top-3 = 100%.

## Baseline return dataset (specification §19)

Input: one courier return (₹500 × 2) + one customer return (₹300 × 1).

| Metric | Expected | Engine result | Unit test |
| --- | ---: | ---: | --- |
| Total return records | 2 | 2 | ✅ |
| Total refund amount | ₹1,300 | 1300 | ✅ |
| Average refund | ₹650 | 650 | ✅ |
| RTO share | 50% | 50 | ✅ |
| Customer return share | 50% | 50 | ✅ |

RTO classification: `Return Type` containing "courier" (case-insensitive) → RTO; all others → Customer Return. Verified against both "Courier Return" and alias headers.

## Edge-case coverage (unit tests)

| Case | Result |
| --- | --- |
| Empty file | All totals 0, all rates 0, no crash |
| Zero gross units (GMV > 0) | cancel/return rate = 0, net realization = 100 |
| Zero GMV | net realization = 0 |
| Non-numeric / blank numeric cells | treated as 0 |
| Negative values | preserved as parsed (not clamped) |
| Duplicate rows | summed, not deduplicated |
| Missing SKU / Category / Order Date | grouped under "Unknown" |
| Invalid dates | grouped under the raw string |
| Missing return quantity | defaults to 1 |
| Missing/invalid return price | defaults to 0 |
| Missing return reason | "Not Specified" |
| Header aliases (Item Name, Price, Qty, Date) | mapped correctly |
| Rows with <3 non-empty values | filtered out |
| Rows with empty SKU (when SKU column exists) | filtered out |
| topSkus cap | 50 entries |

## Insight threshold boundaries (unit tests)

| Threshold | At boundary | Above boundary |
| --- | --- | --- |
| RTO share > 40% | 40% → no flag | 50% → "High RTO Alert" |
| Leading reason > 30% | — | 40% → "Critical Leakage" |
| Leading SKU > 15% | 15% → no flag | 20% → "SKU Anomaly" |

## New-feature calculation isolation

Filtering and period comparison **do not reimplement** any formula. They select record subsets and call the identical `processData()` / `computeReturnMetrics()` functions:

- `processFilteredSales(rows, filters)` → row-level filters (date/category/SKU text) → `processData()`; SKU-level range filters run a second `processData()` pass on the qualifying SKU subset so every aggregate stays internally consistent.
- `filterReturnRecords(records, filters)` → date/reason/status pre-filter → the existing `computeReturnMetrics()` applies search/type exactly as before.
- `buildPeriodComparison()` splits the report range into two equal consecutive halves and processes each with `processData()`.

Verified by `tests/filtering.test.ts`: with empty filters, `processFilteredSales` returns a value deep-equal to `processData(rows)`.

## Test summary

```
Test Files  6 passed (6)
     Tests  102 passed (102)
```

Suites: `processData` (24), `returnProcessor` (18), `fileParser` (10), `filtering` (24), `export` (5), `demoData` (6), plus shared helpers.

## Production validation

- `npm run build` — succeeds; TypeScript strict check clean.
- Headless browser (Chromium) walk of all 11 public routes + 14 dashboard pages + upload flow: **zero console errors, zero page errors** in the production bundle.
- Uploaded baseline file renders ₹1,20,000 / ₹1,02,000 / 85.0% / 10.0% / 5.0% on the Overview page.

## Suspected defects

None discovered. The v1.0 engine's behavior (including its quirks — e.g. negative values passing through, "Unknown" grouping, topSkus capped at 50) is preserved intentionally per the specification.
