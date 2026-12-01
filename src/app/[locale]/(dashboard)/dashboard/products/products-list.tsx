"use client";

import { Package } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { DataList } from "@/components/dashboard/data-list";
import {
  DetailsDialog,
  DetailsList,
} from "@/components/dashboard/details-dialog";
import { PageHead } from "@/components/dashboard/page-head";
import { StatusPill } from "@/components/dashboard/status-pill";
import type { ListQuery } from "@/lib/list-query";
import type { Page } from "@/lib/types";

import { useCloseOnLeave } from "@/lib/use-close-on-leave";

export type ProductRow = {
  id: string;
  sku: string;
  name: string;
  category: string;
  brand: string;
  stock: number;
  priceLabel: string;
  active: boolean;
};

const chip = "w-fit rounded-xl px-3 py-1.5 text-[11px] font-bold";

// Red when out of stock, amber when low.
function stockTone(stock: number) {
  if (stock <= 0) return "bg-red-500/10 text-red-600 dark:text-red-400";
  if (stock < 10) return "bg-amber-500/10 text-amber-600 dark:text-amber-400";
  return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400";
}

type Props = { page: Page<ProductRow>; query: ListQuery };

export function ProductsList({ page, query }: Props) {
  const t = useTranslations("dashboard");
  const [selected, setSelected] = useState<ProductRow | null>(null);
  useCloseOnLeave(() => setSelected(null));

  return (
    <>
      <PageHead title={t("products")} subtitle={t("productsSubtitle")} />
      <DataList
        page={page}
        query={query}
        onRowClick={setSelected}
        gridClass="lg:grid-cols-[2.2fr_1.2fr_0.8fr_0.7fr_1.2fr_1fr]"
        searchPlaceholder={t("searchProducts")}
        emptyText={t("noResultsProducts")}
        columns={[
          { label: t("product"), sortKey: "name" },
          { label: t("category"), sortKey: "category" },
          { label: t("brand"), sortKey: "brand" },
          { label: t("stock"), sortKey: "stock" },
          { label: t("price"), sortKey: "price" },
          { label: t("status") },
        ]}
        renderRow={(row) => (
          <>
            <button
              type="button"
              className="col-span-2 flex min-w-0 items-center gap-3 text-start lg:col-span-1"
            >
              <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-muted text-muted-foreground">
                <Package className="size-6" />
              </span>
              <div className="min-w-0">
                <p className="truncate font-extrabold">{row.name}</p>
                <p className="text-xs font-semibold text-muted-foreground">
                  <bdi dir="ltr">{row.sku}</bdi>
                </p>
              </div>
            </button>
            <span
              className={`${chip} bg-purple-500/10 text-purple-600 dark:text-purple-300`}
            >
              {row.category}
            </span>
            <span
              className={`${chip} bg-indigo-500/10 text-indigo-600 dark:text-indigo-300`}
            >
              {row.brand}
            </span>
            <span className={`${chip} ${stockTone(row.stock)}`}>
              {row.stock}
            </span>
            <span className="text-lg font-extrabold text-primary">
              {row.priceLabel}
            </span>
            <StatusPill tone={row.active ? "success" : "neutral"}>
              {t(row.active ? "active" : "inactive")}
            </StatusPill>
          </>
        )}
      />
      <DetailsDialog
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.name ?? ""}
      >
        {selected && (
          <DetailsList
            items={[
              ["SKU", selected.sku],
              [t("category"), selected.category],
              [t("brand"), selected.brand],
              [t("stock"), selected.stock],
              [t("price"), selected.priceLabel],
              [t("status"), t(selected.active ? "active" : "inactive")],
            ]}
          />
        )}
      </DetailsDialog>
    </>
  );
}
