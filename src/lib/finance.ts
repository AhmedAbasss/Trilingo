/** Shapes of the accounting data and the sums behind the overview page. */

export type MonthRecord = {
  /** `YYYY-MM` */
  month: string;
  sales: number;
  purchases: number;
  expenses: number;
  invoices: number;
  items: number;
};

export type Movement = { key: string; amount: number; count: number };
export type HealthCheck = { key: string; expected: number; actual: number };

export type Finance = {
  /** Oldest first. */
  months: MonthRecord[];
  moneyIn: Movement[];
  moneyOut: Movement[];
  expectedProfit: number;
  draftInvoices: number;
  healthChecks: HealthCheck[];
};

export type Month = MonthRecord & { grossProfit: number; netProfit: number };
export type MoneyKey =
  "sales" | "purchases" | "expenses" | "grossProfit" | "netProfit";

export const withProfits = (months: MonthRecord[]): Month[] =>
  months.map((row) => ({
    ...row,
    grossProfit: row.sales - row.purchases,
    netProfit: row.sales - row.purchases - row.expenses,
  }));

export const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
export const total = (rows: Month[], key: MoneyKey) =>
  sum(rows.map((row) => row[key]));

/** Money in minus money out. */
export const balance = (finance: Finance) =>
  sum(finance.moneyIn.map((line) => line.amount)) -
  sum(finance.moneyOut.map((line) => line.amount));

/** Running totals from the first month on. */
export function accumulate<Row extends Month>(rows: Row[]): Row[] {
  return rows.map((row, index) => {
    const upTo = rows.slice(0, index + 1);
    return {
      ...row,
      sales: total(upTo, "sales"),
      purchases: total(upTo, "purchases"),
      expenses: total(upTo, "expenses"),
      grossProfit: total(upTo, "grossProfit"),
      netProfit: total(upTo, "netProfit"),
    };
  });
}
