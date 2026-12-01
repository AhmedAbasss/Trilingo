"use client";

import { useState } from "react";
import { Info } from "lucide-react";
import { useTranslations } from "next-intl";
import { Popover } from "radix-ui";

/** A small "i" that explains a figure. Works with mouse, touch and keyboard. */
import { useCloseOnLeave } from "@/lib/use-close-on-leave";

export function InfoTip({ text }: { text: string }) {
  const t = useTranslations("overview");
  const [open, setOpen] = useState(false);
  useCloseOnLeave(() => setOpen(false));

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        aria-label={t("info")}
        className="relative z-10 text-muted-foreground/60 hover:text-foreground"
      >
        <Info className="size-3.5" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="top"
          sideOffset={6}
          collisionPadding={8}
          className="z-50 w-60 rounded-lg bg-[#0e1726] px-3 py-2 text-xs leading-snug text-white normal-case shadow-lg"
        >
          {text}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
