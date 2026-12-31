import * as React from 'react';
import { Package, TrendingUp, TrendingDown, RotateCcw, XCircle, Lightbulb, Copy } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/components/ui/utils';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/misc';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerBody, DrawerClose } from '@/components/ui/drawer';
import { pct } from '@/lib/processData';
import { formatINR, formatPct } from '@/lib/format';
import type { ReturnSkuData } from '@/lib/types';

export function ReturnSkuDrawer({ sku, onClose }: { sku: ReturnSkuData | null; onClose: () => void }) {
  const reasons = sku ? Object.entries(sku.reasons).sort((a, b) => b[1] - a[1]) : [];
  const topReason = reasons[0];
  const rtoPct = sku && sku.returns > 0 ? (sku.rto / sku.returns) * 100 : 0;
  const custPct = 100 - rtoPct;

  return (
    <Drawer open={!!sku} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DrawerContent>
        {sku && (
          <>
            <DrawerHeader>
              <div className="flex items-start justify-between gap-3 pr-8">
                <div className="min-w-0">
                  <p className="text-xs font-medium uppercase tracking-wide text-ink-faint">SKU detail</p>
                  <DrawerTitle className="mt-0.5 truncate">{sku.sku}</DrawerTitle>
                  <p className="mt-0.5 truncate text-sm text-ink-muted">{sku.product}</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 shrink-0"
                  aria-label={`Copy SKU ${sku.sku}`}
                  onClick={() => {
                    navigator.clipboard?.writeText(sku.sku).then(() => toast.success('SKU copied', { duration: 1500 })).catch(() => toast.error('Could not copy'));
                  }}
                >
                  <Copy className="h-3.5 w-3.5" />
                </Button>
              </div>
            </DrawerHeader>
            <DrawerBody>
              <div className="grid grid-cols-2 gap-2.5">
                <Stat label="Return records" value={sku.returns.toLocaleString('en-IN')} icon={RotateCcw} />
                <Stat label="Refund amount" value={formatINR(sku.refund)} icon={TrendingDown} />
                <Stat label="RTO share" value={formatPct(rtoPct, 1)} icon={XCircle} tone={rtoPct > 40 ? 'warning' : 'default'} />
                <Stat label="Customer returns" value={formatPct(custPct, 1)} icon={Package} />
              </div>

              <Separator className="my-4" />

              <h4 className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Reason distribution</h4>
              <div className="mt-2.5 space-y-2">
                {reasons.length === 0 && <p className="text-xs text-ink-faint">No reason data available.</p>}
                {reasons.map(([reason, count]) => {
                  const share = sku.returns > 0 ? (count / sku.returns) * 100 : 0;
                  return (
                    <div key={reason}>
                      <div className="flex items-baseline justify-between gap-2 text-xs">
                        <span className="truncate text-ink" title={reason}>{reason}</span>
                        <span className="tnum shrink-0 text-ink-muted">{count} · {share.toFixed(0)}%</span>
                      </div>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-canvas-deep">
                        <div className="h-full rounded-full bg-warning" style={{ width: `${share}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              <Separator className="my-4" />

              <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-faint">
                <Lightbulb className="h-3.5 w-3.5 text-warning" aria-hidden="true" />
                Evidence-based next steps
              </h4>
              <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-ink-muted">
                {rtoPct > 40 && (
                  <li className="flex gap-2">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-negative" aria-hidden="true" />
                    {rtoPct.toFixed(0)}% of this SKU's returns are courier returns (RTO). Check delivery patterns and address quality for this product before changing the listing.
                  </li>
                )}
                {topReason && sku.returns > 0 && (topReason[1] / sku.returns) * 100 > 30 && (
                  <li className="flex gap-2">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-warning" aria-hidden="true" />
                    "{topReason[0]}" drives {(topReason[1] / sku.returns * 100).toFixed(0)}% of returns for this SKU. Inspect the specific batches, packaging, or listing content behind this reason.
                  </li>
                )}
                {sku.refund > 0 && (
                  <li className="flex gap-2">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-info" aria-hidden="true" />
                    Refund exposure of {formatINR(sku.refund)} across {sku.returns} record{sku.returns > 1 ? 's' : ''}. This is price × quantity from the report — verify against settlement before treating it as recoverable.
                  </li>
                )}
                <li className="flex gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-brand-500" aria-hidden="true" />
                  Compare this SKU's return share against your portfolio before prioritising — a high count on a high-volume product can still be a normal rate.
                </li>
              </ul>

              <div className="mt-4 rounded-control border border-line bg-canvas px-3 py-2.5 text-[11px] leading-relaxed text-ink-faint">
                Supporting data: {sku.returns} return record{sku.returns > 1 ? 's' : ''} from the loaded Return Report. Records count returns, not units — quantities are included in the refund amount.
              </div>
            </DrawerBody>
            <div className="border-t border-line px-5 py-3">
              <DrawerClose asChild>
                <Button variant="secondary" className="w-full">Close</Button>
              </DrawerClose>
            </div>
          </>
        )}
      </DrawerContent>
    </Drawer>
  );
}

export interface SalesSkuDetail {
  sku: string;
  gu: number; gmv: number; cu: number; ca: number; ru: number; ra: number; fu: number; fa: number;
  rank: number;
  totalSkus: number;
  totalFinalAmt: number;
  globalRetAvg: number;
  globalCanAvg: number;
}

export function SalesSkuDrawer({ detail, onClose }: { detail: SalesSkuDetail | null; onClose: () => void }) {
  return (
    <Drawer open={!!detail} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DrawerContent>
        {detail && (
          <>
            <DrawerHeader>
              <div className="flex items-start justify-between gap-3 pr-8">
                <div className="min-w-0">
                  <p className="text-xs font-medium uppercase tracking-wide text-ink-faint">SKU detail</p>
                  <DrawerTitle className="mt-0.5 truncate">{detail.sku}</DrawerTitle>
                  <p className="mt-0.5 text-sm text-ink-muted">
                    Rank #{detail.rank} of {detail.totalSkus.toLocaleString('en-IN')} by final sale amount
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 shrink-0"
                  aria-label={`Copy SKU ${detail.sku}`}
                  onClick={() => {
                    navigator.clipboard?.writeText(detail.sku).then(() => toast.success('SKU copied', { duration: 1500 })).catch(() => toast.error('Could not copy'));
                  }}
                >
                  <Copy className="h-3.5 w-3.5" />
                </Button>
              </div>
            </DrawerHeader>
            <DrawerBody>
              <div className="grid grid-cols-2 gap-2.5">
                <Stat label="Final sale amount" value={formatINR(detail.fa)} icon={TrendingUp} />
                <Stat label="GMV" value={formatINR(detail.gmv)} icon={TrendingUp} />
                <Stat label="Gross / final units" value={`${detail.gu.toLocaleString('en-IN')} / ${detail.fu.toLocaleString('en-IN')}`} icon={Package} />
                <Stat
                  label="Return rate"
                  value={formatPct(pct(detail.ru, detail.gu), 1)}
                  icon={RotateCcw}
                  tone={pct(detail.ru, detail.gu) > detail.globalRetAvg ? 'warning' : 'default'}
                />
                <Stat
                  label="Cancellation rate"
                  value={formatPct(pct(detail.cu, detail.gu), 1)}
                  icon={XCircle}
                  tone={pct(detail.cu, detail.gu) > detail.globalCanAvg ? 'warning' : 'default'}
                />
                <Stat
                  label="Revenue contribution"
                  value={formatPct(pct(detail.fa, detail.totalFinalAmt), 1)}
                  icon={TrendingUp}
                />
              </div>

              <Separator className="my-4" />

              <div className="space-y-2 text-xs leading-relaxed text-ink-muted">
                <p>
                  <span className="font-medium text-ink">Return amount:</span> {formatINR(detail.ra)} across {detail.ru} unit{detail.ru === 1 ? '' : 's'}.
                  {' '}<span className="font-medium text-ink">Cancellation amount:</span> {formatINR(detail.ca)} across {detail.cu} unit{detail.cu === 1 ? '' : 's'}.
                </p>
                {pct(detail.ru, detail.gu) > detail.globalRetAvg && detail.ru > 0 && (
                  <p className="rounded-control border border-warning-line bg-warning-soft px-2.5 py-2 text-ink">
                    This SKU's return rate ({formatPct(pct(detail.ru, detail.gu), 1)}) is above your portfolio average of {formatPct(detail.globalRetAvg, 1)}. Load a Return Report to see the reasons behind it.
                  </p>
                )}
                {pct(detail.cu, detail.gu) > detail.globalCanAvg && detail.cu > 0 && (
                  <p className="rounded-control border border-warning-line bg-warning-soft px-2.5 py-2 text-ink">
                    This SKU's cancellation rate ({formatPct(pct(detail.cu, detail.gu), 1)}) is above your portfolio average of {formatPct(detail.globalCanAvg, 1)}. Review stock accuracy for this product.
                  </p>
                )}
              </div>

              <div className="mt-4 rounded-control border border-line bg-canvas px-3 py-2.5 text-[11px] leading-relaxed text-ink-faint">
                Supporting data: aggregated from the loaded Sales Report rows for this SKU. Values match the SKU table exactly.
              </div>
            </DrawerBody>
            <div className="border-t border-line px-5 py-3">
              <DrawerClose asChild>
                <Button variant="secondary" className="w-full">Close</Button>
              </DrawerClose>
            </div>
          </>
        )}
      </DrawerContent>
    </Drawer>
  );
}

function Stat({ label, value, icon: Icon, tone = 'default' }: { label: string; value: string; icon: React.ElementType; tone?: 'default' | 'warning' }) {
  return (
    <div className={cn('rounded-card border p-3', tone === 'warning' ? 'border-warning-line bg-warning-soft' : 'border-line bg-surface')}>
      <div className="flex items-center justify-between">
        <span className="text-[11px] text-ink-faint">{label}</span>
        <Icon className={cn('h-3.5 w-3.5', tone === 'warning' ? 'text-warning' : 'text-ink-faint')} aria-hidden="true" />
      </div>
      <p className="tnum mt-1 text-base font-semibold text-ink">{value}</p>
    </div>
  );
}
