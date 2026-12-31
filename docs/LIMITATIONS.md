# Limitations & Known Issues — SellerMetric 2.0

Documented per the specification ("documented limitations and remaining issues, if any").

## Calculation scope (by design)

These are boundaries of the supported report model, not defects:

1. **Revenue leakage ≠ profit.** It is the gap between reported GMV and Final Sale Amount caused by cancellations and returns. Product cost, commission, shipping, tax, advertising and settlement adjustments are not in the supported Sales Report, so SellerMetric does not calculate profit or net margin.
2. **Refund leakage ≠ settlement reconciliation.** It is Σ(price × quantity) over return records — an exposure estimate from report fields, not verified refund payouts.
3. **RTO share uses return records as the denominator.** It answers "what portion of my observed returns are RTO?", not "RTO ÷ shipped orders". A shipment-level dataset is required for a shipment-wide RTO rate.
4. **Sales return rate and Return Report RTO share are different metrics** with different denominators and are intentionally kept separate.
5. **Return records ≠ returned units.** The return dashboard counts records; one record may contain multiple units (quantities are included in the refund amount).
6. **No location, payment-method or carrier analysis** — those fields are not in the supported reports and are never inferred.
7. **Category-level SKU counts are not displayed** — the v1.0 engine aggregates categories without tracking distinct SKU membership, and that behavior is preserved rather than reimplemented.

## Report-format compatibility

8. **Standard Flipkart Seller Hub exports only.** Password-protected workbooks, multi-sheet workbooks (only the first sheet is read, as in v1.0), merged header rows, or heavily modified column structures may not parse correctly. The upload dialog surfaces a data-quality summary and missing-column warnings.
9. **Report-type detection is signature-based.** Files with ambiguous or non-standard headers fall back to the v1.0 tie-breakers (GMV vs Return Reason) and ultimately to "sales". The detected type is shown for confirmation before the dashboard opens.
10. **Maximum upload size 50 MB** (unchanged from v1.0). Very large files are processed in the browser tab; extremely large reports (100k+ rows) may briefly block the UI during parsing — see performance notes.

## Performance

11. **Processing is single-threaded.** Parsing and aggregation run on the main thread. Benchmarks: ~1,000 rows process in well under a second; ~10,000 rows in roughly 1–2 s; ~100,000 rows can take several seconds and briefly block interaction. The stage-based upload indicator keeps the user informed. A Web Worker offload is a candidate future enhancement (not implemented, to keep the engine and its tests identical to v1.0).
12. **Tables virtualize above ~400 rows** and paginate below that; charts downsample point markers above 60 dates.

## Interface

13. **Dev-only React warning.** In development (StrictMode), a "Cannot update a component while rendering a different component" warning can appear during the upload→dashboard transition. It is a dev-mode heuristic tied to React's double-invocation; it does **not** appear in the production build (verified: zero console errors in the production bundle) and does not affect behavior.
14. **PDF executive summary** is generated with jsPDF (Helvetica, English). It contains the headline KPIs and top SKUs; it is not a pixel-identical render of the dashboard. For a full visual export, use Print / Save as PDF.
15. **Excel export** writes raw numeric values (not pre-formatted strings) and sanitizes cells against formula injection. Number formatting inside Excel follows the viewer's defaults.
16. **Command palette** searches navigation, actions and the first eight glossary metrics; it is not a full-text search over report data (which never leaves memory).

## Browser & device

17. **Modern evergreen browsers** (Chrome, Edge, Firefox, Safari — current and previous major versions). Internet Explorer is not supported.
18. **Dense tables are best on tablet/desktop.** On phones, tables scroll horizontally inside their container and complex filters open as bottom sheets; every feature remains reachable.
19. **Dark mode** follows the system preference by default and can be overridden; the choice is stored locally.

## Data & privacy

20. **Session-only data.** Reports live in memory. Refreshing, closing the tab, or "Clear all reports" removes them. There is no undo for clearing — re-upload the file.
21. **Only interface preferences persist** (`sellermetric.theme`, `sellermetric.prefs` in localStorage). No report data is ever written to storage, URLs, logs, or any network request.

## SEO / deployment

22. **The dashboard is noindex.** When a report is loaded the robots meta flips to `noindex, nofollow` so private analysis sessions are never indexed.
23. **Production deployment is not auto-published.** This repository builds the production artifact; deploying to the live domain requires explicit authorization.
