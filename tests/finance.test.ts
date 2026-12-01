import { describe, expect, it } from "vitest";
import { demoFinance } from "@/lib/demo-data";
import { accumulate, balance, total, withProfits } from "@/lib/finance";

const months = withProfits(demoFinance.months);

describe("finance", () => {
  it("has a positive balance", () => {
    expect(balance(demoFinance)).toBe(75150000);
  });

  it("net profit is sales minus purchases and expenses", () => {
    expect(total(months, "netProfit")).toBe(
      total(months, "sales") -
        total(months, "purchases") -
        total(months, "expenses"),
    );
  });

  it("the last running total equals the plain total", () => {
    expect(accumulate(months).at(-1)?.sales).toBe(total(months, "sales"));
  });
});
