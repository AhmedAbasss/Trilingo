"use client";

import {
  ChartArea,
  ChartColumn,
  ChartLine,
  ChartNoAxesCombined,
  Rows2,
  Rows3,
  Rows4,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { getDirection } from "@/i18n/config";
import { accumulate, type Month, type MoneyKey } from "@/lib/finance";
import { useStoredState } from "@/lib/use-stored-state";
import { cn } from "@/lib/utils";
import { useMoney } from "./money";
import { Panel } from "./panel";

export type ChartRow = Month & { label: string };

// Blue, yellow, orange, aqua and violet stay apart for colour-blind readers
// better than red and green do. `dash` adds a second cue.
const series: {
  key: MoneyKey;
  label: "sales" | "purchases" | "netProfit" | "expenses" | "grossProfit";
  color: string;
  dash?: string;
}[] = [
  { key: "sales", label: "sales", color: "var(--brand)" },
  { key: "purchases", label: "purchases", color: "#eda100" },
  { key: "netProfit", label: "netProfit", color: "#1baf7a" },
  { key: "expenses", label: "expenses", color: "#eb6834" },
  {
    key: "grossProfit",
    label: "grossProfit",
    color: "#9085e9",
    dash: "6 4",
  },
];

const types = [
  { value: "line", icon: ChartLine },
  { value: "bar", icon: ChartColumn },
  { value: "area", icon: ChartArea },
  { value: "mixed", icon: ChartNoAxesCombined },
] as const;
const heights = [
  { value: "m", label: "heightM", px: 300, icon: Rows2 },
  { value: "l", label: "heightL", px: 420, icon: Rows3 },
  { value: "xl", label: "heightXL", px: 560, icon: Rows4 },
] as const;
// In "mixed", money moving in and out is drawn as bars, profit as lines.
const barKeys: MoneyKey[] = ["sales", "purchases", "expenses"];

type View = {
  type: (typeof types)[number]["value"];
  height: (typeof heights)[number]["value"];
  cumulative: boolean;
};
const defaultView: View = { type: "line", height: "m", cumulative: false };
const nothingHidden: MoneyKey[] = [];

export const compact = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});
export const tick = { fontSize: 12, fill: "#9ca3af" };

function Segmented({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex overflow-hidden rounded-lg border"
    >
      {children}
    </div>
  );
}

function Option({
  active,
  label,
  onClick,
  children,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "px-2.5 py-1.5 text-sm transition",
        active ? "bg-primary font-bold text-white" : "hover:bg-muted",
      )}
    >
      {children}
    </button>
  );
}

export function TrendChart({ data }: { data: ChartRow[] }) {
  const t = useTranslations("overview");
  const money = useMoney();
  const rtl = getDirection(useLocale()) === "rtl";
  const [stored, setView] = useStoredState("overview.chart", defaultView);
  const [hidden, setHidden] = useStoredState("overview.hidden", nothingHidden);
  // Merge, so a partial or older saved value still works.
  const view = { ...defaultView, ...stored };
  const height =
    heights.find((item) => item.value === view.height) ?? heights[0];
  const rows = view.cumulative
    ? accumulate(data).map((row, i) => ({ ...row, label: data[i].label }))
    : data;

  const toggle = (key: MoneyKey) =>
    setHidden(
      hidden.includes(key)
        ? hidden.filter((item) => item !== key)
        : [...hidden, key],
    );

  function tooltip({
    active,
    label,
  }: {
    active?: boolean;
    label?: string | number;
  }) {
    const index = rows.findIndex((row) => row.label === label);
    if (!active || index < 0) return null;

    return (
      <div
        dir={rtl ? "rtl" : "ltr"}
        className="rounded-lg border bg-popover p-3 text-sm shadow-lg"
      >
        <p className="mb-2 font-extrabold">{label}</p>
        {series
          .filter((item) => !hidden.includes(item.key))
          .map((item) => {
            const value = rows[index][item.key];
            const before = rows[index - 1]?.[item.key];
            // Change on running totals would not mean much.
            const change =
              !view.cumulative && before
                ? ((value - before) / Math.abs(before)) * 100
                : null;

            return (
              <p key={item.key} className="flex items-center gap-2">
                <span
                  className="size-2.5 rounded-full"
                  style={{ background: item.color }}
                />
                <span className="flex-1">{t(item.label)}</span>
                <span className="font-bold">{money(value)}</span>
                {change !== null && (
                  <span
                    dir="ltr"
                    className="w-14 text-end text-xs text-muted-foreground"
                  >
                    {change >= 0 ? "▲" : "▼"} {Math.abs(change).toFixed(1)}%
                  </span>
                )}
              </p>
            );
          })}
      </div>
    );
  }

  return (
    <Panel
      title={t("trend")}
      extra={
        <div className="flex flex-wrap items-center gap-2">
          <Segmented label={t("chartType")}>
            {types.map(({ value, icon: Icon }) => (
              <Option
                key={value}
                label={t(value)}
                active={view.type === value}
                onClick={() => setView({ ...view, type: value })}
              >
                <Icon className="size-4" />
              </Option>
            ))}
          </Segmented>
          <Segmented label={t("period")}>
            {[false, true].map((cumulative) => (
              <Option
                key={String(cumulative)}
                label={t(cumulative ? "cumulative" : "monthly")}
                active={view.cumulative === cumulative}
                onClick={() => setView({ ...view, cumulative })}
              >
                {t(cumulative ? "cumulative" : "monthly")}
              </Option>
            ))}
          </Segmented>
          <Segmented label={t("chartHeight")}>
            {heights.map(({ value, label, icon: Icon }) => (
              <Option
                key={value}
                label={t(label)}
                active={view.height === value}
                onClick={() => setView({ ...view, height: value })}
              >
                <Icon className="size-4" />
              </Option>
            ))}
          </Segmented>
        </div>
      }
    >
      {/* The chips switch lines on and off, and double as the legend. */}
      <div className="mb-3 flex flex-wrap gap-2">
        {series.map((item) => {
          const shown = !hidden.includes(item.key);

          return (
            <button
              key={item.key}
              type="button"
              aria-pressed={shown}
              onClick={() => toggle(item.key)}
              className={cn(
                "flex items-center gap-2 rounded-full border px-3 py-1 text-sm",
                shown
                  ? "font-bold"
                  : "border-dashed text-muted-foreground line-through",
              )}
            >
              <span
                className="w-4"
                style={{
                  borderTop: `${item.dash ? "2px dashed" : "3px solid"} ${shown ? item.color : "currentColor"}`,
                }}
              />
              {t(item.label)}
            </button>
          );
        })}
      </div>

      {/* SVG text anchoring breaks under dir=rtl, so mirror the axes instead. */}
      <div dir="ltr" style={{ height: height.px }}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={rows} margin={{ top: 4, right: 4, left: 4 }}>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="var(--border)"
            />
            <XAxis
              dataKey="label"
              reversed={rtl}
              padding={{ left: 20, right: 20 }}
              tick={tick}
              tickLine={false}
              axisLine={{ stroke: "var(--border)" }}
            />
            <YAxis
              orientation={rtl ? "right" : "left"}
              tickFormatter={(value: number) => compact.format(value)}
              tick={tick}
              tickLine={false}
              axisLine={false}
              width={48}
            />
            <Tooltip content={tooltip} />
            {series.map((item) => {
              const kind =
                view.type !== "mixed"
                  ? view.type
                  : barKeys.includes(item.key)
                    ? "bar"
                    : "line";
              const common = {
                dataKey: item.key,
                // Hidden series stay mounted so the axis rescales.
                hide: hidden.includes(item.key),
              };

              if (kind === "bar") {
                return (
                  <Bar
                    key={item.key}
                    {...common}
                    fill={item.color}
                    radius={[3, 3, 0, 0]}
                    maxBarSize={22}
                  />
                );
              }

              const Shape = kind === "area" ? Area : Line;
              return (
                <Shape
                  key={item.key}
                  {...common}
                  type="monotone"
                  stroke={item.color}
                  strokeWidth={2}
                  strokeDasharray={item.dash}
                  fill={item.color}
                  fillOpacity={kind === "area" ? 0.1 : 0}
                  dot={false}
                  activeDot={{ r: 5 }}
                />
              );
            })}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </Panel>
  );
}
