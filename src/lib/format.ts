/**
 * Formatting utilities for SellerMetric.
 *
 * All financial values are formatted using Indian digit grouping
 * (e.g. ₹1,25,450) via the `en-IN` locale. Compact notation
 * (₹1.25L / ₹2.40Cr) is used only where space requires it.
 */

/** Format a number with Indian digit grouping, no decimals. */
export function formatINR(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return `\u20B9${safe.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
}

/** Format a number with Indian digit grouping and up to `decimals` fraction digits. */
export function formatINRDecimal(value: number, decimals = 2): string {
  const safe = Number.isFinite(value) ? value : 0;
  return `\u20B9${safe.toLocaleString('en-IN', { maximumFractionDigits: decimals, minimumFractionDigits: 0 })}`;
}

/**
 * Compact Indian notation: ₹1.25L (lakh), ₹2.40Cr (crore), ₹12.5K (thousand).
 * Use only where space requires it; detailed views should use formatINR.
 */
export function formatINRCompact(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  const abs = Math.abs(safe);
  const sign = safe < 0 ? '-' : '';
  if (abs >= 1e7) return `${sign}\u20B9${(abs / 1e7).toFixed(2)}Cr`;
  if (abs >= 1e5) return `${sign}\u20B9${(abs / 1e5).toFixed(2)}L`;
  if (abs >= 1e4) return `${sign}\u20B9${(abs / 1e3).toFixed(1)}K`;
  if (abs >= 1e3) return `${sign}\u20B9${(abs / 1e3).toFixed(2)}K`;
  return `${sign}\u20B9${abs.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
}

/** Format a plain number with Indian digit grouping (e.g. 1,24,500 units). */
export function formatNumber(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return safe.toLocaleString('en-IN', { maximumFractionDigits: 2 });
}

/** Format a percentage value with a fixed number of decimals (value is already 0–100). */
export function formatPct(value: number, decimals = 2): string {
  const safe = Number.isFinite(value) ? value : 0;
  return `${safe.toFixed(decimals)}%`;
}

/** Format a signed percentage-point change (for rates). */
export function formatPctPoint(value: number, decimals = 2): string {
  const safe = Number.isFinite(value) ? value : 0;
  const sign = safe > 0 ? '+' : safe < 0 ? '-' : '';
  return `${sign}${Math.abs(safe).toFixed(decimals)} pp`;
}

/** Format a signed relative change percentage. */
export function formatDeltaPct(value: number, decimals = 1): string {
  const safe = Number.isFinite(value) ? value : 0;
  const sign = safe > 0 ? '+' : safe < 0 ? '-' : '';
  return `${sign}${Math.abs(safe).toFixed(decimals)}%`;
}

/** Format a file size in bytes to a human-readable string. */
export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Parse a report date string (Flipkart exports use DD-MM-YYYY or ISO). Returns null if unparseable. */
export function parseReportDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;

  // ISO / RFC style first (Date.parse handles most)
  const iso = Date.parse(trimmed);
  if (!Number.isNaN(iso)) return new Date(iso);

  // DD-MM-YYYY or DD/MM/YYYY (Flipkart Seller Hub style)
  const dmy = trimmed.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
  if (dmy) {
    const day = Number(dmy[1]);
    const month = Number(dmy[2]) - 1;
    const year = Number(dmy[3]);
    const d = new Date(year, month, day);
    if (!Number.isNaN(d.getTime())) return d;
  }
  return null;
}

/** Format a Date as YYYY-MM-DD (stable key for aggregation). */
export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Format a date key or Date for display, e.g. "05 Aug 2026". */
export function formatDateDisplay(value: string | Date | null): string {
  if (!value) return '—';
  const d = typeof value === 'string' ? parseReportDate(value) ?? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

/** Format a date for compact chart axis labels, e.g. "5 Aug". */
export function formatDateShort(value: string | Date | null): string {
  if (!value) return '';
  const d = typeof value === 'string' ? parseReportDate(value) ?? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

/** Clamp a number to [min, max]. */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Safe percentage with zero-denominator handling (matches existing engine semantics). */
export function safePct(num: number, den: number): number {
  return den > 0 ? (num / den) * 100 : 0;
}
