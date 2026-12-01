"use client";

import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Inbox,
  Search,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { PAGE_SIZE, type ListQuery } from "@/lib/list-query";
import type { Page } from "@/lib/types";
import { cn } from "@/lib/utils";

export type Column = {
  label: string;
  /** Makes the column sortable; sent as `?sort=`. */
  sortKey?: string;
};

type Props<Row extends { id: string }> = {
  page: Page<Row>;
  query: ListQuery;
  /** Other URL parameters to keep, e.g. the open tab. */
  params?: Record<string, string>;
  columns: Column[];
  /** Full class names, e.g. `lg:grid-cols-[2fr_1fr]`, shared by head and rows. */
  gridClass: string;
  /** Returns one element per column. */
  renderRow: (row: Row) => React.ReactNode;
  searchPlaceholder: string;
  emptyText: string;
  onRowClick?: (row: Row) => void;
};

const pageButton =
  "flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-xl border bg-card px-3 text-sm font-extrabold shadow-sm transition hover:border-primary hover:text-primary disabled:pointer-events-none disabled:opacity-40";

/** First, last and the pages around the current one; `null` marks a gap. */
export function pageNumbers(current: number, count: number) {
  const wanted = [1, current - 1, current, current + 1, count].filter(
    (page) => page >= 1 && page <= count,
  );
  const unique = [...new Set(wanted)];
  return unique.flatMap((page, index) =>
    index > 0 && page - unique[index - 1] > 1 ? [null, page] : [page],
  );
}

/**
 * Search, column header bar, card rows and pagination. The state lives in the
 * URL, so the server (or the demo data) does the searching, sorting and paging.
 */
export function DataList<Row extends { id: string }>({
  page,
  query,
  params,
  columns,
  gridClass,
  renderRow,
  searchPlaceholder,
  emptyText,
  onRowClick,
}: Props<Row>) {
  const t = useTranslations("dashboard");
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState(query.search);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  function show(next: Partial<ListQuery>) {
    const merged = { ...query, search: search.trim(), ...next };
    const url = new URLSearchParams({
      ...params,
      ...(merged.search && { q: merged.search }),
      ...(merged.sort && { sort: merged.sort, dir: merged.dir }),
      ...(merged.page > 1 && { page: String(merged.page) }),
    }).toString();

    startTransition(() => {
      router.replace(url ? `${pathname}?${url}` : pathname, { scroll: false });
    });
  }

  function onSearch(value: string) {
    setSearch(value);
    // Wait for a pause in typing before asking for results.
    clearTimeout(timer.current);
    timer.current = setTimeout(
      () => show({ search: value.trim(), page: 1 }),
      300,
    );
  }

  const start = (query.page - 1) * PAGE_SIZE;

  return (
    <>
      <div className="relative mb-5 max-w-md">
        <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          value={search}
          maxLength={100}
          onChange={(event) => onSearch(event.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          className="w-full rounded-2xl border bg-card py-3 ps-10 pe-4 text-sm font-bold shadow-sm transition outline-none focus:border-primary focus:ring-4 focus:ring-primary/10"
        />
      </div>

      <div
        className={cn(
          "mb-4 hidden items-center gap-4 rounded-xl bg-primary/5 px-6 py-4 text-xs font-extrabold tracking-wider text-primary uppercase lg:grid dark:bg-primary/15",
          gridClass,
        )}
      >
        {columns.map((column) => {
          const { label, sortKey } = column;
          if (!sortKey) return <span key={label}>{label}</span>;

          const active = query.sort === sortKey;
          const Icon = !active
            ? ArrowUpDown
            : query.dir === "asc"
              ? ArrowUp
              : ArrowDown;

          return (
            <button
              key={label}
              type="button"
              className="flex items-center gap-1 text-start font-extrabold uppercase"
              onClick={() =>
                show({
                  sort: sortKey,
                  dir: active && query.dir === "asc" ? "desc" : "asc",
                  page: 1,
                })
              }
            >
              {label}
              <Icon className={cn("size-3", !active && "opacity-30")} />
            </button>
          );
        })}
      </div>

      <ul
        aria-busy={isPending}
        className={cn(
          "grid gap-3 transition-opacity sm:grid-cols-2 lg:flex lg:flex-col",
          isPending && "opacity-60",
        )}
      >
        {page.data.map((row) => (
          <li
            key={row.id}
            data-row
            onClick={onRowClick && (() => onRowClick(row))}
            className={cn(
              "grid grid-cols-2 items-center gap-4 rounded-2xl border border-transparent bg-card px-4 py-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-md sm:px-6",
              onRowClick && "cursor-pointer",
              gridClass,
            )}
          >
            {renderRow(row)}
          </li>
        ))}
      </ul>

      {page.data.length === 0 && (
        <div className="flex flex-col items-center gap-4 py-20 text-muted-foreground">
          <span className="grid size-20 place-items-center rounded-full bg-muted">
            <Inbox className="size-8" />
          </span>
          <p>{emptyText}</p>
        </div>
      )}

      {page.pageCount > 1 && page.data.length > 0 && (
        <div className="mt-6 flex flex-col items-center justify-between gap-4 lg:flex-row">
          <p className="rounded-2xl border bg-card px-5 py-2.5 text-sm font-bold text-muted-foreground shadow-sm">
            {t("showing", {
              from: start + 1,
              to: start + page.data.length,
              total: page.totalCount,
            })}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              className={pageButton}
              disabled={query.page === 1}
              onClick={() => show({ page: query.page - 1 })}
              aria-label={t("previous")}
            >
              <ChevronLeft className="size-4 rtl:rotate-180" />
            </button>
            {pageNumbers(query.page, page.pageCount).map((number, index) =>
              number === null ? (
                <span key={`gap-${index}`} className="px-1">
                  …
                </span>
              ) : (
                <button
                  key={number}
                  type="button"
                  aria-current={number === query.page ? "page" : undefined}
                  onClick={() => show({ page: number })}
                  className={cn(
                    pageButton,
                    number === query.page &&
                      "border-primary bg-primary text-white shadow-primary/30 hover:text-white",
                  )}
                >
                  {number}
                </button>
              ),
            )}
            <button
              type="button"
              className={pageButton}
              disabled={query.page >= page.pageCount}
              onClick={() => show({ page: query.page + 1 })}
              aria-label={t("next")}
            >
              <ChevronRight className="size-4 rtl:rotate-180" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
