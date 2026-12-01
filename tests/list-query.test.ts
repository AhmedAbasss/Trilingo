import { describe, expect, it } from "vitest";
import { pageOf, parseListQuery } from "@/lib/list-query";

const rows = Array.from({ length: 11 }, (_, i) => ({ name: `row ${i}`, i }));
const options = {
  locale: "en",
  searchText: (row: (typeof rows)[number]) => row.name,
  sorters: { i: (row: (typeof rows)[number]) => row.i },
};

describe("list query", () => {
  it("ignores invalid URL values", () => {
    expect(
      parseListQuery({ page: "-2", sort: "password", dir: "up" }, ["i"]),
    ).toEqual({ page: 1, search: "", sort: undefined, dir: "asc" });
  });

  it("searches, sorts numerically and pages", () => {
    const query = parseListQuery({ page: "2", sort: "i", dir: "desc" }, ["i"]);
    const result = pageOf(rows, query, options);

    expect(result.pageCount).toBe(2);
    expect(result.data.map((row) => row.i)).toEqual([2, 1, 0]);
    expect(
      pageOf(rows, { ...query, page: 1, search: "ROW 10" }, options).totalCount,
    ).toBe(1);
  });
});
