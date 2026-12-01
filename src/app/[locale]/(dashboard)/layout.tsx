import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Account, AccountText } from "@/components/dashboard/account";
import { DashboardShell } from "@/components/dashboard/shell";
import { siteConfig } from "@/config/site";
import { usingApi } from "@/lib/api";

export default async function DashboardLayout({
  children,
}: LayoutProps<"/[locale]">) {
  const locale = await getLocale();
  const t = await getTranslations("dashboard");
  const api = usingApi();

  return (
    <DashboardShell
      source={api ? "api" : "demo"}
      account={
        api ? (
          <Suspense fallback={null}>
            <Account locale={locale} />
          </Suspense>
        ) : (
          <AccountText name={t("adminName")} email={siteConfig.email} />
        )
      }
    >
      {children}
    </DashboardShell>
  );
}
