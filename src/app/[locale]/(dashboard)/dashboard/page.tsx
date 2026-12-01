import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { Suspense } from "react";
import { Overview } from "@/components/dashboard/overview/overview";
import { getFinance } from "@/lib/data";
import { formatMonth } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";
import Loading from "./loading";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("dashboard", "/dashboard", { index: false });
}

export default function DashboardPage() {
  // With a backend the figures are read per request, so they stream in.
  return (
    <Suspense fallback={<Loading />}>
      <OverviewData />
    </Suspense>
  );
}

async function OverviewData() {
  const locale = await getLocale();
  const finance = await getFinance(locale);

  return (
    <Overview
      finance={finance}
      labels={finance.months.map(({ month }) => formatMonth(month, locale))}
    />
  );
}
