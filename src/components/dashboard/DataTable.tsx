import * as React from 'react';
import {
  type Cell,
  type ColumnDef,
  type Row,
  type SortingState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Copy, Check, Columns3, Search, X } from 'lucide-react';
import { cn } from '@/components/ui/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/forms';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuCheckboxItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';
import { formatINR, formatINRCompact } from '@/lib/format';

export type Align = 'left' | 'right';

export interface SmColumnMeta {
  align?: Align;
  numeric?: boolean;
  sticky?: boolean;
  copyable?: boolean;
  maxWidth?: number;
}

export type SmColumnDef<T> = ColumnDef<T, unknown> & { meta?: SmColumnMeta };

interface DataTableProps<T> {
  columns: SmColumnDef<T>[];
  data: T[];
  getRowId?: (row: T, index: number) => string;
  searchable?: boolean;
  searchPlaceholder?: string;
  pageSize?: number;
  density?: 'comfortable' | 'compact';
  onRowClick?: (row: T) => void;
  enableSelection?: boolean;
  onExportSelected?: (rows: T[]) => void;
  virtualize?: boolean;
  maxHeight?: number;
  emptyMessage?: string;
  caption?: string;
  rowActions?: (row: T) => React.ReactNode;
}

export function DataTable<T>({
  columns,
  data,
  getRowId,
  searchable = false,
  searchPlaceholder = 'Search…',
  pageSize = 25,
  density = 'comfortable',
  onRowClick,
  enableSelection = false,
  onExportSelected,
  virtualize = false,
  maxHeight = 480,
  emptyMessage = 'No records match the current view.',
  caption,
  rowActions,
}: DataTableProps<T>) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = React.useState('');
  const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize });
  const [columnVisibility, setColumnVisibility] = React.useState<Record<string, boolean>>({});
  const [rowSelection, setRowSelection] = React.useState<Record<string, boolean>>({});

  const table = useReactTable({
    data,
    columns,
    state: { sorting, globalFilter, columnVisibility, rowSelection, ...(virtualize ? {} : { pagination }) },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: searchable ? getFilteredRowModel() : undefined,
    globalFilterFn: 'includesString',
    getRowId,
    enableRowSelection: enableSelection,
    ...(virtualize ? {} : { getPaginationRowModel: getPaginationRowModel() }),
  });

  const pageSizeState = pagination.pageSize;
  const rows = table.getRowModel().rows;
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const rowHeight = density === 'compact' ? 32 : 40;

  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => rowHeight,
    overscan: 12,
    enabled: virtualize,
  });

  const selectedRows = table.getSelectedRowModel().rows.map(r => r.original);
  const pad = density === 'compact' ? 'px-2.5 py-1.5' : 'px-3 py-2.5';
  const stickyCol = columns.findIndex(c => (c.meta as SmColumnMeta | undefined)?.sticky);

  return (
    <div className="print-surface overflow-hidden rounded-card border border-line bg-surface shadow-card">
      {/* Toolbar */}
      {(searchable || onExportSelected) && (
        <div className="no-print flex flex-wrap items-center gap-2 border-b border-line px-3 py-2.5">
          {searchable && (
            <div className="relative min-w-[180px] flex-1 sm:max-w-xs">
              <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint" aria-hidden="true" />
              <Input
                value={globalFilter}
                onChange={e => setGlobalFilter(e.target.value)}
                placeholder={searchPlaceholder}
                className="h-8 pl-8 pr-7 text-xs"
                aria-label="Search table"
              />
              {globalFilter && (
                <button
                  type="button"
                  onClick={() => setGlobalFilter('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-ink-faint hover:text-ink"
                  aria-label="Clear search"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          )}
          <div className="ml-auto flex items-center gap-2">
            {enableSelection && onExportSelected && selectedRows.length > 0 && (
              <Button variant="outline" size="sm" onClick={() => onExportSelected(selectedRows)}>
                Export {selectedRows.length} selected
              </Button>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" aria-label="Column visibility">
                  <Columns3 className="h-3.5 w-3.5" />
                  Columns
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="max-h-72 overflow-y-auto scroll-slim">
                {table.getAllColumns().filter(c => c.getCanHide()).map(col => (
                  <DropdownMenuCheckboxItem
                    key={col.id}
                    className="capitalize"
                    checked={col.getIsVisible()}
                    onCheckedChange={v => col.toggleVisibility(!!v)}
                  >
                    {typeof col.columnDef.header === 'string' ? col.columnDef.header : col.id}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      )}

      {/* Table */}
      <div
        ref={scrollRef}
        className="scroll-slim overflow-auto"
        style={{ maxHeight: virtualize ? maxHeight : undefined }}
      >
        <table className="w-full border-collapse text-left" style={{ minWidth: '100%' }}>
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead className="sticky top-0 z-20">
            {table.getHeaderGroups().map(hg => (
              <tr key={hg.id} className="border-b border-line bg-canvas-deep">
                {enableSelection && (
                  <th className={cn(pad, 'w-10')} scope="col">
                    <Checkbox
                      checked={table.getIsAllPageRowsSelected()}
                      onCheckedChange={v => table.toggleAllPageRowsSelected(!!v)}
                      aria-label="Select all rows"
                    />
                  </th>
                )}
                {hg.headers.map((header, i) => {
                  const meta = (header.column.columnDef.meta ?? {}) as SmColumnMeta;
                  const canSort = header.column.getCanSort();
                  const sorted = header.column.getIsSorted();
                  return (
                    <th
                      key={header.id}
                      scope="col"
                      className={cn(
                        pad,
                        'whitespace-nowrap text-[11px] font-semibold uppercase tracking-wide text-ink-faint',
                        meta.align === 'right' ? 'text-right' : 'text-left',
                        meta.sticky && i === stickyCol && 'sticky left-0 z-10 bg-canvas-deep',
                        canSort && 'cursor-pointer select-none hover:text-ink',
                      )}
                      style={meta.maxWidth ? { maxWidth: meta.maxWidth } : undefined}
                      onClick={canSort ? header.column.getToggleSortingHandler() : undefined}
                      aria-sort={sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : undefined}
                    >
                      <span className={cn('inline-flex items-center gap-1', meta.align === 'right' && 'flex-row-reverse')}>
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {canSort && (
                          sorted === 'asc' ? <ArrowUp className="h-3 w-3" aria-hidden="true" />
                            : sorted === 'desc' ? <ArrowDown className="h-3 w-3" aria-hidden="true" />
                            : <ArrowUpDown className="h-3 w-3 opacity-40" aria-hidden="true" />
                        )}
                      </span>
                    </th>
                  );
                })}
                {rowActions && <th className={cn(pad, 'no-print text-right text-[11px] font-semibold uppercase tracking-wide text-ink-faint')} scope="col">Actions</th>}
              </tr>
            ))}
          </thead>
          {virtualize ? (
            <tbody>
              {virtualizer.getVirtualItems().map(v => {
                const row = rows[v.index];
                return (
                  <TableRow
                    key={row.id}
                    row={row}
                    style={{ position: 'absolute', top: 0, left: 0, width: '100%', transform: `translateY(${v.start}px)`, height: rowHeight }}
                    pad={pad}
                    stickyCol={stickyCol}
                    enableSelection={enableSelection}
                    onRowClick={onRowClick}
                    rowActions={rowActions}
                  />
                );
              })}
              <tr style={{ height: virtualizer.getTotalSize() }} aria-hidden="true" />
            </tbody>
          ) : (
            <tbody className="divide-y divide-line">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + (enableSelection ? 1 : 0) + (rowActions ? 1 : 0)} className="px-4 py-10 text-center text-sm text-ink-faint">
                    {emptyMessage}
                  </td>
                </tr>
              ) : (
                rows.map(row => (
                  <TableRow
                    key={row.id}
                    row={row}
                    pad={pad}
                    stickyCol={stickyCol}
                    enableSelection={enableSelection}
                    onRowClick={onRowClick}
                    rowActions={rowActions}
                  />
                ))
              )}
            </tbody>
          )}
        </table>
      </div>

      {/* Pagination */}
      {!virtualize && rows.length > 0 && (
        <div className="no-print flex flex-wrap items-center justify-between gap-2 border-t border-line px-3 py-2 text-xs text-ink-muted">
          <span className="tnum">
            {table.getRowModel().rows.length === 0
              ? '0 records'
              : `${table.getState().pagination.pageIndex * pageSizeState + 1}–${Math.min((table.getState().pagination.pageIndex + 1) * pageSizeState, table.getFilteredRowModel().rows.length)} of ${table.getFilteredRowModel().rows.length.toLocaleString('en-IN')}`}
          </span>
          <div className="flex items-center gap-2">
            <Select
              value={pageSizeState}
              onChange={e => setPagination({ pageIndex: 0, pageSize: Number(e.target.value) })}
              className="w-[92px]"
              aria-label="Rows per page"
            >
              {[10, 25, 50, 100, 250].map(n => <option key={n} value={n}>{n} / page</option>)}
            </Select>
            <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()} aria-label="Previous page">
              <ChevronLeft className="h-3.5 w-3.5" />
            </Button>
            <span className="tnum px-1">{table.getState().pagination.pageIndex + 1} / {Math.max(1, table.getPageCount())}</span>
            <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()} aria-label="Next page">
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function TableRow<T>({
  row, style, pad, stickyCol, enableSelection, onRowClick, rowActions,
}: {
  row: Row<T>;
  style?: React.CSSProperties;
  pad: string;
  stickyCol: number;
  enableSelection: boolean;
  onRowClick?: (row: T) => void;
  rowActions?: (row: T) => React.ReactNode;
}) {
  return (
    <tr
      style={style}
      className={cn(
        'border-b border-line/60 transition-colors last:border-b-0',
        row.getIsSelected() ? 'bg-brand-soft' : 'hover:bg-canvas-deep/60',
        onRowClick && 'cursor-pointer',
      )}
      onClick={onRowClick ? () => onRowClick(row.original) : undefined}
    >
      {enableSelection && (
        <td className={cn(pad, 'w-10')} onClick={e => e.stopPropagation()}>
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={v => row.toggleSelected(!!v)}
            aria-label="Select row"
          />
        </td>
      )}
      {row.getVisibleCells().map((cell: Cell<T, unknown>, i) => {
        const meta = (cell.column.columnDef.meta ?? {}) as SmColumnMeta;
        return (
          <td
            key={cell.id}
            className={cn(
              pad,
              'text-sm',
              meta.align === 'right' ? 'text-right' : 'text-left',
              meta.numeric && 'tnum',
              meta.sticky && i === stickyCol && 'sticky left-0 z-10 bg-surface',
            )}
            style={meta.maxWidth ? { maxWidth: meta.maxWidth } : undefined}
          >
            {flexRender(cell.column.columnDef.cell, cell.getContext())}
          </td>
        );
      })}
      {rowActions && (
        <td className={cn(pad, 'no-print text-right')} onClick={e => e.stopPropagation()}>
          {rowActions(row.original)}
        </td>
      )}
    </tr>
  );
}

// ============================================================================
// Cell helpers
// ============================================================================

export function MoneyCell({ value, compact = false, muted = false }: { value: number; compact?: boolean; muted?: boolean }) {
  return <span className={cn(muted && 'text-ink-muted')}>{compact ? formatINRCompact(value) : formatINR(value)}</span>;
}

export function PctCell({ value, invert = false, decimals = 1 }: { value: number; invert?: boolean; decimals?: number }) {
  const bad = invert && value > 0;
  return <span className={cn(bad && 'font-medium text-negative')}>{value.toFixed(decimals)}%</span>;
}

export function CopyCell({ value, maxWidth = 180 }: { value: string; maxWidth?: number }) {
  const [copied, setCopied] = React.useState(false);
  return (
    <span className="group/cell inline-flex max-w-full items-center gap-1">
      <span className="truncate" style={{ maxWidth }} title={value}>{value}</span>
      <button
        type="button"
        className="no-print shrink-0 rounded p-0.5 text-ink-faint opacity-0 transition-opacity hover:text-ink group-hover/cell:opacity-100 focus-visible:opacity-100"
        aria-label={`Copy ${value}`}
        onClick={e => {
          e.stopPropagation();
          navigator.clipboard?.writeText(value).then(() => {
            setCopied(true);
            toast.success(`Copied ${value}`, { duration: 1500 });
            setTimeout(() => setCopied(false), 1500);
          }).catch(() => toast.error('Could not copy to clipboard'));
        }}
      >
        {copied ? <Check className="h-3 w-3 text-positive" /> : <Copy className="h-3 w-3" />}
      </button>
    </span>
  );
}
