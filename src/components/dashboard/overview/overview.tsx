"use client";

import {
  Clock,
  FileText,
  Receipt,
  ShoppingCart,
  TrendingUp,
  Truck,
  Wallet,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { PageHead } from "@/components/dashboard/page-head";
import {
  balance,
  total,
  withProfits,
  type Finance,
  type MoneyKey,
} from "@/lib/finance";
import { cn } from "@/lib/utils";
import { BreakdownDialog, type Breakdown } from "./breakdown-dialog";
import { useMoney } from "./money";
import { CountCharts, HealthPanel } from "./panels";
import { StatCard } from "./stat-card";
import { TrendChart, type ChartRow } from "./trend-chart";

import { useCloseOnLeave } from "@/lib/use-close-on-leave";

const periods = [
  { value: 12, label: "allTime" },
  { value: 6, label: "sixMonths" },
  { value: 3, label: "threeMonths" },
] as const;

/** `labels` are month names formatted on the server, one per month. */
export function Overview({
  finance,
  labels,
}: {
  finance: Finance;
  labels: string[];
}) {
  const t = useTranslations("overview");
  const dashboard = useTranslations("dashboard");
  const money = useMoney();
  const [period, setPeriod] = useState<number>(12);
  const [breakdown, setBreakdown] = useState<Breakdown | null>(null);
  useCloseOnLeave(() => setBreakdown(null));

  const totalMoney = balance(finance);
  // Keys come from the data source and match `overview.*` messages.
  const lineLabel = (key: string) => t(key as "collected");
  const rows: ChartRow[] = withProfits(finance.months)
    .map((month, index) => ({ ...month, label: labels[index] }))
    .slice(-period);
  const net = total(rows, "netProfit");

  /** Month-by-month records of one figure. */
  const byMonth = (title: string, key: MoneyKey): Breakdown => ({
    title,
    expected: total(rows, key),
    sections: [
      {
        sign: 1,
        lines: rows.map((row) => ({ label: row.label, amount: row[key] })),
      },
    ],
  });

  const moneyBuild: Breakdown = {
    title: t("totalMoney"),
    expected: totalMoney,
    sections: [
      {
        title: t("moneyIn"),
        sign: 1,
        lines: finance.moneyIn.map((line) => ({
          ...line,
          label: lineLabel(line.key),
        })),
      },
      {
        title: t("moneyOut"),
        sign: -1,
        lines: finance.moneyOut.map((line) => ({
          ...line,
          label: lineLabel(line.key),
        })),
      },
    ],
  };

  const performance = [
    { key: "sales", icon: ShoppingCart, tone: "primary" },
    { key: "purchases", icon: Truck, tone: "info" },
    { key: "netProfit", icon: TrendingUp, tone: "success" },
    { key: "expenses", icon: Receipt, tone: "danger" },
  ] as const;

  return (
    <>
      <PageHead title={dashboard("title")} subtitle={dashboard("subtitle")}>
        <div
          role="group"
          aria-label={t("period")}
          className="inline-flex overflow-hidden rounded-xl border bg-card shadow-sm"
        >
          {periods.map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={period === item.value}
              onClick={() => setPeriod(item.value)}
              className={cn(
                "px-4 py-2 text-sm font-bold",
                period === item.value
                  ? "bg-primary text-white"
                  : "hover:bg-muted",
              )}
            >
              {t(item.label)}
            </button>
          ))}
        </div>
      </PageHead>

      <div className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {performance.map(({ key, icon, tone }) => (
            <StatCard
              key={key}
              label={t(key)}
              hint={t(`${key}Hint`)}
              value={money(total(rows, key))}
              footer={
                key === "netProfit"
                  ? `${t("beforeExpenses")}: ${money(total(rows, "grossProfit"))}`
                  : undefined
              }
              icon={icon}
              tone={tone}
              onOpen={() => setBreakdown(byMonth(t(key), key))}
            />
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label={t("totalMoney")}
            hint={t("totalMoneyHint")}
            value={money(totalMoney)}
            icon={Wallet}
            tone="primary"
            onOpen={() => setBreakdown(moneyBuild)}
          />
          <StatCard
            label={t("realizedProfit")}
            hint={t("realizedProfitHint")}
            value={money(net)}
            icon={TrendingUp}
            tone="success"
          />
          <StatCard
            label={t("expectedProfit")}
            hint={t("expectedProfitHint")}
            value={money(finance.expectedProfit)}
            icon={Clock}
            tone="warning"
          />
          <StatCard
            label={t("draftInvoices")}
            hint={t("draftInvoicesHint")}
            value={String(finance.draftInvoices)}
            icon={FileText}
            tone="info"
          />
        </div>

        <TrendChart data={rows} />
        <CountCharts data={rows} />
        <HealthPanel checks={finance.healthChecks} />
      </div>

      <BreakdownDialog data={breakdown} onClose={() => setBreakdown(null)} />
    </>
  );
}
