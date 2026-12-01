import type { Page } from "./types";

export const PAGE_SIZE = 8;

export type ListQuery = {
  page: number;
  search: string;
  sort?: string;
  dir: "asc" | "desc";
};

export type SearchParams = Record<string, string | string[] | undefined>;

/** Reads the list state from the URL, ignoring anything invalid. */
export function parseListQuery(
  params: SearchParams,
  sortKeys: readonly string[],
): ListQuery {
  const one = (key: string) => {
    const value = params[key];
    return typeof value === "string" ? value : undefined;
  };
  const page = Number(one("page"));
  const sort = one("sort");

  return {
    page: Number.isInteger(page) && page > 0 ? page : 1,
    search: (one("q") ?? "").trim().slice(0, 100),
    sort: sort && sortKeys.includes(sort) ? sort : undefined,
    dir: one("dir") === "desc" ? "desc" : "asc",
  };
}

/** What the API does with a list, for the built-in demo data. */
export function pageOf<Row>(
  rows: Row[],
  query: ListQuery,
  options: {
    locale: string;
    searchText: (row: Row) => string;
    sorters: Record<string, (row: Row) => string | number>;
  },
): Page<Row> {
  const { locale, searchText, sorters } = options;
  const needle = query.search.toLocaleLowerCase(locale);
  const found = rows.filter((row) =>
    searchText(row).toLocaleLowerCase(locale).includes(needle),
  );

  const key = query.sort ? sorters[query.sort] : undefined;
  if (key) {
    found.sort((a, b) => {
      const x = key(a);
      const y = key(b);
      const result =
        typeof x === "number" && typeof y === "number"
          ? x - y
          : String(x).localeCompare(String(y), locale);
      return query.dir === "asc" ? result : -result;
    });
  }

  const start = (query.page - 1) * PAGE_SIZE;
  return {
    data: found.slice(start, start + PAGE_SIZE),
    totalCount: found.length,
    pageCount: Math.ceil(found.length / PAGE_SIZE),
  };
}
