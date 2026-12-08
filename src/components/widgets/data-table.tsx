"use client";

import { useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, ChevronUp, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DEFAULT_PAGE_SIZE, type PageMeta } from "@/lib/pagination";
import type { SortDirection } from "@/lib/list-params";
import { cn } from "@/lib/utils";

export interface Column<T> {
  key: string;
  header: React.ReactNode;
  render: (item: T) => React.ReactNode;
  className?: string;
  /** Column can be sorted; the URL uses `sortKey` (defaults to `key`). The server must whitelist it. */
  sortable?: boolean;
  sortKey?: string;
  hideOnMobile?: boolean;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  meta: PageMeta;
  getRowKey: (item: T) => string;
  /** Current sort from the URL */
  sort?: string;
  dir?: SortDirection;
  /** Search box. The value lives in ?q= */
  searchPlaceholder?: string;
  /** Extra controls next to the search box (filter selects, add button…) */
  filters?: React.ReactNode;
  pageSizeOptions?: number[];
  /** Row click target, e.g. the edit page */
  getRowHref?: (item: T) => string;
  rowClassName?: (item: T) => string | undefined;
  /** Mobile card for one row; defaults to label/value pairs of the columns */
  renderMobileCard?: (item: T) => React.ReactNode;
  emptyText?: string;
}

/**
 * Admin list table (ported from stmtl-web's DataTable), driven by the URL:
 * ?q=&sort=&dir=&page=&pageSize= plus any filter params the page adds.
 * The server page reads the same params, so tables are bookmarkable and work with back/forward.
 */
export function DataTable<T>({
  data,
  columns,
  meta,
  getRowKey,
  sort,
  dir,
  searchPlaceholder = "Search…",
  filters,
  pageSizeOptions = [20, 50, 100],
  getRowHref,
  rowClassName,
  renderMobileCard,
  emptyText = "No data",
}: DataTableProps<T>) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [search, setSearch] = useState(params.get("q") ?? "");

  const { totalPages } = meta;

  /** Merge changes into the URL. Any change other than `page` resets to page 1. */
  function update(patch: Record<string, string | number | null>) {
    const next = new URLSearchParams(params.toString());
    if (!("page" in patch)) next.delete("page");
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === "" || (k === "page" && v === 1) || (k === "pageSize" && v === DEFAULT_PAGE_SIZE)) next.delete(k);
      else next.set(k, String(v));
    }
    const qs = next.toString();
    startTransition(() => router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  }

  const submitSearch = (value = search) => update({ q: value.trim() || null });
  const go = (p: number) => update({ page: Math.min(Math.max(1, p), totalPages) });

  const mobileColumns = columns.filter((c) => !c.hideOnMobile && c.key !== "actions");
  const actionsColumn = columns.find((c) => c.key === "actions");

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      {/* Search & filters */}
      <div className="flex flex-wrap items-center justify-between gap-2 sm:flex-nowrap">
        <form
          role="search"
          className="relative min-w-48 flex-1 sm:max-w-sm"
          onSubmit={(e) => {
            e.preventDefault();
            submitSearch();
          }}
        >
          <button type="submit" aria-label="Search" className="absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground hover:text-foreground">
            <Search className="size-4" />
          </button>
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={searchPlaceholder}
            className="h-9 bg-card pr-9 pl-9"
            aria-label={searchPlaceholder}
          />
          {search && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setSearch("");
                submitSearch("");
              }}
              className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          )}
        </form>
        {filters && <div className="flex flex-wrap items-center gap-2">{filters}</div>}
      </div>

      {/* Mobile: cards */}
      <div className={cn("flex flex-col gap-3 sm:hidden", pending && "opacity-60")}>
        {data.length === 0 ? (
          <div className="flex h-24 items-center justify-center rounded-lg border text-xs text-muted-foreground">{emptyText}</div>
        ) : (
          data.map((item) => (
            <div
              key={getRowKey(item)}
              className={cn("overflow-hidden rounded-xl border border-border/60 bg-card shadow-sm", getRowHref && "cursor-pointer active:bg-muted/50")}
              onClick={() => getRowHref && router.push(getRowHref(item))}
            >
              {renderMobileCard ? (
                renderMobileCard(item)
              ) : (
                <div className="space-y-2 p-4">
                  {mobileColumns.map((column) => (
                    <div key={column.key} className="flex items-start justify-between gap-2 text-xs">
                      <span className="shrink-0 font-medium text-muted-foreground">{column.header}</span>
                      <span className="text-right">{column.render(item)}</span>
                    </div>
                  ))}
                  {actionsColumn && (
                    <div className="flex justify-end border-t pt-2" onClick={(e) => e.stopPropagation()}>
                      {actionsColumn.render(item)}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Desktop: table */}
      <div className="hidden min-h-0 flex-1 flex-col overflow-hidden rounded-md border bg-card sm:flex">
        <div className="min-h-0 flex-1 overflow-auto">
          <Table className="bg-card text-xs">
            <TableHeader className="sticky top-0 z-10 bg-card">
              <TableRow>
                {columns.map((column) => {
                  const key = column.sortKey ?? column.key;
                  const isSorted = column.sortable && sort === key;
                  return (
                    <TableHead key={column.key} className={cn("h-9 px-3 whitespace-nowrap", column.className)}>
                      {column.sortable ? (
                        <button
                          type="button"
                          onClick={() => update({ sort: key, dir: isSorted && dir === "asc" ? "desc" : "asc" })}
                          className="inline-flex items-center gap-1 hover:text-foreground"
                          aria-label={`Sort by ${typeof column.header === "string" ? column.header : key}`}
                        >
                          {column.header}
                          <span className="inline-flex flex-col -space-y-1.5">
                            <ChevronUp className={cn("size-3.5", !(isSorted && dir === "asc") && "text-muted-foreground/40")} />
                            <ChevronDown className={cn("size-3.5", !(isSorted && dir === "desc") && "text-muted-foreground/40")} />
                          </span>
                        </button>
                      ) : (
                        column.header
                      )}
                    </TableHead>
                  );
                })}
              </TableRow>
            </TableHeader>
            <TableBody className={cn("transition-opacity", pending && "opacity-50")}>
              {data.length > 0 ? (
                data.map((item) => (
                  <TableRow
                    key={getRowKey(item)}
                    className={cn(getRowHref && "cursor-pointer", rowClassName?.(item))}
                    onClick={() => getRowHref && router.push(getRowHref(item))}
                  >
                    {columns.map((column) => (
                      <TableCell
                        key={column.key}
                        className={cn("px-3", column.className)}
                        onClick={column.key === "actions" ? (e) => e.stopPropagation() : undefined}
                      >
                        {column.render(item)}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                    {emptyText}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        <DataTableFooter meta={meta} pageSizeOptions={pageSizeOptions} emptyText={emptyText} onPageSize={(size) => update({ pageSize: size })} onGo={go} />
      </div>

      {/* Mobile footer (desktop footer sits inside the table card) */}
      <div className="sm:hidden">
        <DataTableFooter meta={meta} pageSizeOptions={pageSizeOptions} emptyText={emptyText} onPageSize={(size) => update({ pageSize: size })} onGo={go} />
      </div>
    </div>
  );

}

function DataTableFooter({
  meta,
  pageSizeOptions,
  emptyText,
  onPageSize,
  onGo,
}: {
  meta: PageMeta;
  pageSizeOptions: number[];
  emptyText: string;
  onPageSize: (size: number) => void;
  onGo: (page: number) => void;
}) {
  const { page, pageSize, total, totalPages } = meta;
  const startItem = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const endItem = Math.min(page * pageSize, total);

  return (
    <div className="flex flex-row items-center justify-between gap-2 border-t bg-card px-3 py-2 max-sm:rounded-md max-sm:border">
      <div className="text-xs text-muted-foreground">
        {total > 0 ? (
          <>
            Showing <span className="font-mono text-foreground">{startItem}</span>–<span className="font-mono text-foreground">{endItem}</span> of{" "}
            <span className="font-mono text-foreground">{total}</span>
          </>
        ) : (
          emptyText
        )}
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <span className="hidden text-xs text-muted-foreground md:inline">Rows per page</span>
          <Select
            items={pageSizeOptions.map((s) => ({ value: String(s), label: String(s) }))}
            value={String(pageSize)}
            onValueChange={(v) => v && onPageSize(Number(v))}
          >
            <SelectTrigger size="sm" className="w-18 text-xs" aria-label="Rows per page">
              <SelectValue />
            </SelectTrigger>
            <SelectContent side="top">
              {pageSizeOptions.map((size) => (
                <SelectItem key={size} value={String(size)} className="text-xs">
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon-sm" className="hidden sm:flex" onClick={() => onGo(1)} disabled={page <= 1} aria-label="First page">
            <ChevronsLeft />
          </Button>
          <Button variant="outline" size="icon-sm" onClick={() => onGo(page - 1)} disabled={page <= 1} aria-label="Previous page">
            <ChevronLeft />
          </Button>
          <span className="px-2 text-xs whitespace-nowrap">
            Page <span className="font-mono">{page}</span> of <span className="font-mono">{totalPages}</span>
          </span>
          <Button variant="outline" size="icon-sm" onClick={() => onGo(page + 1)} disabled={page >= totalPages} aria-label="Next page">
            <ChevronRight />
          </Button>
          <Button variant="outline" size="icon-sm" className="hidden sm:flex" onClick={() => onGo(totalPages)} disabled={page >= totalPages} aria-label="Last page">
            <ChevronsRight />
          </Button>
        </div>
      </div>
    </div>
  );
}

/** Compact one-row mobile card: leading tile, title + subtitle, actions on the right (same as stmtl-web). */
export function MobileListCard({
  leading,
  title,
  subtitle,
  actions,
}: {
  leading?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 p-3">
      {leading != null && (
        <span className="flex h-10 min-w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-primary/10 font-mono text-xs font-semibold text-primary [&_svg]:size-5">
          {leading}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium">{title}</div>
        {subtitle != null && <div className="truncate text-[13px] text-muted-foreground">{subtitle}</div>}
      </div>
      {actions != null && (
        <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
          {actions}
        </div>
      )}
    </div>
  );
}

/** Filter dropdown that writes one URL param (e.g. ?status=sold); "all" removes it. */
export function UrlSelectFilter({
  param,
  label,
  options,
}: {
  param: string;
  label: string;
  options: { value: string; label: string }[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [, startTransition] = useTransition();
  const items = [{ value: "all", label: `All ${label.toLowerCase()}` }, ...options];

  return (
    <Select
      items={items}
      value={params.get(param) ?? "all"}
      onValueChange={(v) => {
        const next = new URLSearchParams(params.toString());
        next.delete("page");
        if (!v || v === "all") next.delete(param);
        else next.set(param, String(v));
        const qs = next.toString();
        startTransition(() => router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
      }}
    >
      <SelectTrigger size="sm" className="h-9 w-40 bg-card text-xs" aria-label={label}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((o) => (
          <SelectItem key={o.value} value={o.value} className="text-xs">
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
