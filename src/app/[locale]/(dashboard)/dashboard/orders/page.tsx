import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { getOrderCounts, getOrders, orderTabs } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { parseListQuery } from "@/lib/list-query";
import { moneyText } from "@/lib/money";
import { pageMetadata } from "@/lib/seo";
import { OrdersList } from "./orders-list";
import Loading from "../loading";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("orders", "/dashboard/orders", { index: false });
}

const sortKeys = ["number", "customer", "total", "date", "status"];

type Props = PageProps<"/[locale]/dashboard/orders">;

export default function OrdersPage({ searchParams }: Props) {
  // The URL, and the records it selects, are only known per request. Streaming
  // them lets a navigation to this page show something at once.
  return (
    <Suspense fallback={<Loading />}>
      <Orders searchParams={searchParams} />
    </Suspense>
  );
}

async function Orders({ searchParams }: Pick<Props, "searchParams">) {
  const locale = await getLocale();
  const currency = (await getTranslations("overview"))("currency");
  const params = await searchParams;
  const query = parseListQuery(params, sortKeys);
  const tab = orderTabs.find((value) => value === params.tab) ?? "all";

  const [page, counts] = await Promise.all([
    getOrders(query, tab, locale),
    getOrderCounts(locale),
  ]);

  const data = page.data.map((order) => ({
    ...order,
    customer: order.customer[locale],
    totalLabel: moneyText(order.total, currency),
    dateLabel: formatDate(order.date, locale),
  }));

  return (
    <OrdersList
      page={{ ...page, data }}
      query={query}
      tab={tab}
      counts={counts}
    />
  );
}
