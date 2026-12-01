"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { DataList } from "@/components/dashboard/data-list";
import {
  DetailsDialog,
  DetailsList,
} from "@/components/dashboard/details-dialog";
import { PageHead } from "@/components/dashboard/page-head";
import { StatusPill } from "@/components/dashboard/status-pill";
import { Link } from "@/i18n/navigation";
import type { ListQuery } from "@/lib/list-query";
import type { OrderStatus, Page } from "@/lib/types";
import { cn } from "@/lib/utils";

import { useCloseOnLeave } from "@/lib/use-close-on-leave";

export type OrderRow = {
  id: string;
  number: string;
  customer: string;
  totalLabel: string;
  paid: boolean;
  status: OrderStatus;
  dateLabel: string;
};

type Tab = "all" | "paid" | "unpaid";
const tabs: Tab[] = ["all", "paid", "unpaid"];

/** Confirmed orders are described by their payment, others by status. */
function state(row: OrderRow) {
  if (row.status === "draft")
    return { label: "draft", tone: "neutral" } as const;
  if (row.status === "cancelled") {
    return { label: "cancelled", tone: "neutral" } as const;
  }
  return row.paid
    ? ({ label: "paid", tone: "success" } as const)
    : ({ label: "unpaid", tone: "warning" } as const);
}

type Props = {
  page: Page<OrderRow>;
  query: ListQuery;
  tab: Tab;
  counts: Record<Tab, number>;
};

export function OrdersList({ page, query, tab, counts }: Props) {
  const t = useTranslations("dashboard");
  const [selected, setSelected] = useState<OrderRow | null>(null);
  useCloseOnLeave(() => setSelected(null));

  return (
    <>
      <PageHead title={t("orders")} subtitle={t("ordersSubtitle")} />

      <nav className="mb-4 flex flex-wrap gap-2">
        {tabs.map((value) => (
          <Link
            key={value}
            href={
              value === "all"
                ? "/dashboard/orders"
                : `/dashboard/orders?tab=${value}`
            }
            aria-current={tab === value ? "page" : undefined}
            className={cn(
              "flex items-center gap-2 rounded-xl border bg-card px-3.5 py-2 text-sm font-bold",
              tab === value && "border-primary bg-primary text-white",
            )}
          >
            {t(value)}
            <span className="rounded-full bg-current/10 px-1.5 text-[11px]">
              {counts[value]}
            </span>
          </Link>
        ))}
      </nav>

      <DataList
        key={tab}
        page={page}
        query={query}
        params={tab === "all" ? undefined : { tab }}
        onRowClick={setSelected}
        gridClass="lg:grid-cols-[1fr_1.6fr_1.2fr_1fr_1fr]"
        searchPlaceholder={t("searchOrders")}
        emptyText={t("noResultsProducts")}
        columns={[
          { label: t("order"), sortKey: "number" },
          { label: t("customer"), sortKey: "customer" },
          { label: t("total"), sortKey: "total" },
          { label: t("date"), sortKey: "date" },
          { label: t("status"), sortKey: "status" },
        ]}
        renderRow={(row) => (
          <>
            <button
              type="button"
              className="flex items-center gap-3 font-extrabold text-primary"
            >
              <span
                aria-hidden
                className={cn(
                  "h-8 w-1 rounded-full",
                  state(row).tone === "success"
                    ? "bg-emerald-500"
                    : state(row).tone === "warning"
                      ? "bg-amber-500"
                      : "bg-muted-foreground/40",
                )}
              />
              <bdi dir="ltr">{row.number}</bdi>
            </button>
            <span className="font-bold">{row.customer}</span>
            <span className="font-extrabold">{row.totalLabel}</span>
            <span className="text-sm text-muted-foreground">
              {row.dateLabel}
            </span>
            <StatusPill tone={state(row).tone}>
              {t(state(row).label)}
            </StatusPill>
          </>
        )}
      />
      <DetailsDialog
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.number ?? ""}
      >
        {selected && (
          <DetailsList
            items={[
              [t("customer"), selected.customer],
              [t("total"), selected.totalLabel],
              [t("date"), selected.dateLabel],
              [t("status"), t(state(selected).label)],
            ]}
          />
        )}
      </DetailsDialog>
    </>
  );
}
