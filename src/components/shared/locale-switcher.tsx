"use client";

import { Languages } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useTransition, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { localeMeta, locales, type Locale } from "@/i18n/config";
import { usePathname, useRouter } from "@/i18n/navigation";

import { useCloseOnLeave } from "@/lib/use-close-on-leave";

export function LocaleSwitcher({ compact }: { compact?: boolean }) {
  const t = useTranslations("common");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  useCloseOnLeave(() => setOpen(false));

  function switchTo(next: string) {
    // Same page, other language; the query string is kept.
    startTransition(() => {
      router.replace(`${pathname}${window.location.search}`, {
        locale: next as Locale,
      });
    });
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" disabled={isPending} aria-label={t("language")}>
          <Languages />
          {compact ? (
            <span className="text-xs font-bold uppercase">{locale}</span>
          ) : (
            <span lang={locale}>{localeMeta[locale].label}</span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-36">
        <DropdownMenuRadioGroup value={locale} onValueChange={switchTo}>
          {locales.map((item) => (
            <DropdownMenuRadioItem key={item} value={item} lang={item}>
              {localeMeta[item].label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
