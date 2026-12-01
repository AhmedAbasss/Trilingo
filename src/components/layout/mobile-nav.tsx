"use client";

import { Menu } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { marketingNav, siteConfig } from "@/config/site";
import { getDirection } from "@/i18n/config";
import { Link } from "@/i18n/navigation";
import { NavLink } from "./nav-link";

import { useCloseOnLeave } from "@/lib/use-close-on-leave";

export function MobileNav() {
  const t = useTranslations();
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  useCloseOnLeave(close);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label={t("common.menu")}
        >
          <Menu />
        </Button>
      </SheetTrigger>
      <SheetContent
        side={getDirection(locale) === "rtl" ? "right" : "left"}
        closeLabel={t("common.close")}
      >
        <SheetHeader>
          <SheetTitle>{siteConfig.name}</SheetTitle>
          <SheetDescription className="sr-only">
            {t("common.menu")}
          </SheetDescription>
        </SheetHeader>
        <nav className="flex flex-col gap-1 px-4">
          {marketingNav.map((item) => (
            <NavLink key={item.key} href={item.href} onClick={close}>
              {t(`nav.${item.key}`)}
            </NavLink>
          ))}
          <Button asChild className="mt-4">
            <Link href="/login" onClick={close}>
              {t("common.login")}
            </Link>
          </Button>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
