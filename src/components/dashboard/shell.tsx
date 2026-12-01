"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { siteConfig } from "@/config/site";
import { getDirection } from "@/i18n/config";
import { DashboardHeader } from "./header";
import { SidebarContent } from "./sidebar";

import { useCloseOnLeave } from "@/lib/use-close-on-leave";

export function DashboardShell({
  source,
  account,
  children,
}: {
  source: "api" | "demo";
  account: React.ReactNode;
  children: React.ReactNode;
}) {
  const t = useTranslations();
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  useCloseOnLeave(() => setOpen(false));

  return (
    <div data-dashboard className="flex min-h-screen flex-col">
      <aside className="fixed inset-y-3 start-3 z-40 hidden w-[17rem] xl:block">
        <SidebarContent demo={source === "demo"} />
      </aside>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side={getDirection(locale) === "rtl" ? "right" : "left"}
          showCloseButton={false}
          className="w-[min(86vw,19rem)]! border-0! bg-transparent p-2 shadow-none"
        >
          <SheetTitle className="sr-only">{t("nav.dashboard")}</SheetTitle>
          <SheetDescription className="sr-only">
            {t("common.menu")}
          </SheetDescription>
          <SidebarContent
            demo={source === "demo"}
            onNavigate={() => setOpen(false)}
          />
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col xl:ms-[18rem]">
        <DashboardHeader
          source={source}
          account={account}
          onMenu={() => setOpen(true)}
        />
        <main className="mx-auto w-full max-w-[2000px] min-w-0 flex-1 p-3 sm:p-4 lg:p-5">
          {children}
        </main>
        <footer className="px-4 py-4 text-center text-xs text-muted-foreground">
          © {siteConfig.name}. {t("common.rights")}
        </footer>
      </div>
    </div>
  );
}
