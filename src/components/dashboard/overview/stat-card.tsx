"use client";

import { useTranslations } from "next-intl";
import { InfoTip } from "./info-tip";

const tones = {
  primary: "bg-primary/10 text-highlight ring-primary/20",
  info: "bg-sky-500/10 text-sky-600 ring-sky-500/20",
  success: "bg-emerald-500/10 text-emerald-600 ring-emerald-500/20",
  danger: "bg-red-500/10 text-red-500 ring-red-500/20",
  warning: "bg-amber-500/10 text-amber-600 ring-amber-500/20",
};

type Props = {
  label: string;
  hint: string;
  value: string;
  footer?: string;
  icon: React.ComponentType<{ className?: string }>;
  tone: keyof typeof tones;
  /** Opens the records behind the number. */
  onOpen?: () => void;
};

export function StatCard({
  label,
  hint,
  value,
  footer,
  icon: Icon,
  tone,
  onOpen,
}: Props) {
  const t = useTranslations("overview");

  return (
    <div
      data-stat
      className="relative rounded-2xl border border-transparent bg-card p-5 shadow-sm transition-all duration-200 has-[>button]:hover:-translate-y-0.5 has-[>button]:hover:border-primary/30 has-[>button]:hover:shadow-md"
    >
      {/* Covers the card; the info button sits above it. */}
      {onOpen && (
        <button
          type="button"
          onClick={onOpen}
          aria-label={t("openDetails", { name: label })}
          className="absolute inset-0 cursor-pointer rounded-2xl"
        />
      )}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-1 text-xs font-bold tracking-wider text-muted-foreground uppercase">
            {label}
            <InfoTip text={hint} />
          </p>
          <p className="mt-2 text-xl font-extrabold 2xl:text-2xl">{value}</p>
        </div>
        <span
          className={`grid size-12 shrink-0 place-items-center rounded-2xl ring-1 ${tones[tone]}`}
        >
          <Icon className="size-5" />
        </span>
      </div>
      <p className="mt-3 min-h-4 text-end text-xs text-muted-foreground">
        {footer}
      </p>
    </div>
  );
}
