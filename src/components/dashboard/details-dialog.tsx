"use client";

import { PanelLeft, PanelRight, Square, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Dialog } from "radix-ui";
import { getDirection } from "@/i18n/config";
import { useStoredState } from "@/lib/use-stored-state";
import { cn } from "@/lib/utils";

type Mode = "center" | "side";

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Wider layout for tables. */
  wide?: boolean;
  children: React.ReactNode;
};

const iconButton =
  "grid size-9 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground";

/**
 * Record details, shown in the middle of the screen or as a drawer on the side
 * opposite the sidebar. The choice is remembered per browser.
 */
export function DetailsDialog({ open, onClose, title, wide, children }: Props) {
  const t = useTranslations("dashboard");
  const common = useTranslations("common");
  // The sidebar sits at the start edge, so the drawer takes the end edge.
  const endIsLeft = getDirection(useLocale()) === "rtl";
  const [mode, setMode] = useStoredState<Mode>("details.mode", "center");
  const side = mode === "side";
  const ToggleIcon = side ? Square : endIsLeft ? PanelLeft : PanelRight;
  const toggleLabel = t(side ? "showCentered" : "showSide");

  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 data-open:animate-in data-open:fade-in-0" />
        <Dialog.Content
          data-mode={mode}
          aria-describedby={undefined}
          className={cn(
            "fixed z-50 flex flex-col bg-card text-card-foreground shadow-2xl outline-none data-open:animate-in data-open:fade-in-0",
            side
              ? cn(
                  "inset-y-0 end-0 w-full data-open:duration-300",
                  wide ? "sm:max-w-xl" : "sm:max-w-md",
                  endIsLeft
                    ? "data-open:slide-in-from-left"
                    : "data-open:slide-in-from-right",
                )
              : cn(
                  "inset-0 m-auto h-fit max-h-[90vh] w-[calc(100%-1.5rem)] rounded-2xl data-open:zoom-in-95",
                  wide ? "max-w-2xl" : "max-w-md",
                ),
          )}
        >
          <header className="flex items-center gap-1 border-b px-4 py-3">
            <Dialog.Title className="min-w-0 flex-1 truncate text-lg font-extrabold">
              {title}
            </Dialog.Title>
            <button
              type="button"
              className={iconButton}
              aria-label={toggleLabel}
              title={toggleLabel}
              onClick={() => setMode(side ? "center" : "side")}
            >
              <ToggleIcon className="size-4" />
            </button>
            <Dialog.Close className={iconButton} aria-label={common("close")}>
              <X className="size-4" />
            </Dialog.Close>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto p-4">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** Label / value rows used by the record details. */
export function DetailsList({ items }: { items: [string, React.ReactNode][] }) {
  return (
    <dl className="divide-y rounded-2xl border">
      {items.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-4 p-3">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="font-bold">
            <bdi>{value}</bdi>
          </dd>
        </div>
      ))}
    </dl>
  );
}
