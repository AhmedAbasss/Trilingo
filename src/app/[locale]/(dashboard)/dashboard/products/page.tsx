import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { getProducts } from "@/lib/data";
import { moneyText } from "@/lib/money";
import { parseListQuery } from "@/lib/list-query";
import { pageMetadata } from "@/lib/seo";
import { ProductsList } from "./products-list";
import Loading from "../loading";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("products", "/dashboard/products", { index: false });
}

const sortKeys = ["name", "category", "brand", "stock", "price"];

type Props = PageProps<"/[locale]/dashboard/products">;

export default function ProductsPage({ searchParams }: Props) {
  // The URL, and the records it selects, are only known per request. Streaming
  // them lets a navigation to this page show something at once.
  return (
    <Suspense fallback={<Loading />}>
      <Products searchParams={searchParams} />
    </Suspense>
  );
}

async function Products({ searchParams }: Pick<Props, "searchParams">) {
  const locale = await getLocale();
  const currency = (await getTranslations("overview"))("currency");
  const query = parseListQuery(await searchParams, sortKeys);
  const page = await getProducts(query, locale);

  const data = page.data.map((product) => ({
    ...product,
    name: product.name[locale],
    category: product.category[locale],
    priceLabel: moneyText(product.price, currency),
  }));

  return <ProductsList page={{ ...page, data }} query={query} />;
}
