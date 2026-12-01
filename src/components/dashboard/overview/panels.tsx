"use client";

import { AlertTriangle, Check, ChevronDown } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { getDirection } from "@/i18n/config";
import type { HealthCheck } from "@/lib/finance";
import { cn } from "@/lib/utils";
import { useMoney } from "./money";
import { Panel } from "./panel";
import { tick, type ChartRow } from "./trend-chart";

export function CountCharts({ data }: { data: ChartRow[] }) {
  const t = useTranslations("overview");
  const rtl = getDirection(useLocale()) === "rtl";
  const charts = [
    { key: "invoices", title: "invoiceCount", color: "var(--brand)" },
    { key: "items", title: "itemsSold", color: "#1baf7a" },
  ] as const;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {charts.map((chart) => (
        <Panel key={chart.key} title={t(chart.title)}>
          <div dir="ltr" className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="var(--border)"
                />
                <XAxis
                  dataKey="label"
                  reversed={rtl}
                  tick={tick}
                  tickLine={false}
                  axisLine={{ stroke: "var(--border)" }}
                />
                <YAxis
                  orientation={rtl ? "right" : "left"}
                  allowDecimals={false}
                  width={36}
                  tick={tick}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  cursor={{ fill: "rgba(120,120,140,0.08)" }}
                  contentStyle={{
                    borderRadius: 12,
                    background: "var(--popover)",
                    border: "1px solid var(--border)",
                  }}
                />
                <Bar
                  dataKey={chart.key}
                  name={t(chart.title)}
                  fill={chart.color}
                  radius={[4, 4, 0, 0]}
                  maxBarSize={32}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      ))}
    </div>
  );
}

export function HealthPanel({ checks }: { checks: HealthCheck[] }) {
  const t = useTranslations("overview");
  const money = useMoney();

  return (
    <Panel
      title={t("health")}
      extra={<p className="text-sm text-muted-foreground">{t("healthHint")}</p>}
    >
      <div className="space-y-2">
        {checks.map((check) => {
          const delta = check.expected - check.actual;
          const ok = delta === 0;
          const Icon = ok ? Check : AlertTriangle;
          const values = [
            [t("expected"), check.expected],
            [t("actual"), check.actual],
            [t("difference"), delta],
          ] as const;

          return (
            <details key={check.key} className="group rounded-xl border">
              <summary className="flex cursor-pointer list-none items-center gap-3 p-3">
                <span
                  className={cn(
                    "grid size-8 shrink-0 place-items-center rounded-full",
                    ok
                      ? "bg-emerald-500/10 text-emerald-600"
                      : "bg-amber-500/10 text-amber-600",
                  )}
                >
                  <Icon className="size-4" />
                </span>
                <span className="flex-1 font-bold">
                  {t(`check_${check.key}` as "check_stock")}
                </span>
                <span
                  className={cn(
                    "text-sm font-bold",
                    ok ? "text-emerald-600" : "text-amber-600",
                  )}
                >
                  {ok ? t("matches") : money(delta)}
                </span>
                <ChevronDown className="size-4 shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <div className="flex flex-wrap gap-3 border-t p-3">
                {values.map(([label, value]) => (
                  <div key={label} className="rounded-xl bg-muted/60 px-4 py-2">
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className="font-extrabold">{money(value)}</p>
                  </div>
                ))}
              </div>
            </details>
          );
        })}
      </div>
    </Panel>
  );
}
