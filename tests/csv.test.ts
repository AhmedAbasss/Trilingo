import { describe, expect, it } from "vitest";
import { toCsv } from "@/lib/csv";

describe("toCsv", () => {
  it("quotes cells and defuses formulas", () => {
    expect(toCsv([['a "b"', "=1+1"]])).toBe(`"a ""b""","'=1+1"`);
  });
});
