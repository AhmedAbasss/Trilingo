import { describe, expect, it } from "vitest";
import { moneyText } from "@/lib/money";

describe("moneyText", () => {
  it("groups digits and puts the currency after them", () => {
    expect(moneyText(950000, "IQD")).toBe("‎950,000 IQD");
    expect(moneyText(-1500, "د.ع")).toBe("‎−1,500 د.ع");
  });
});
