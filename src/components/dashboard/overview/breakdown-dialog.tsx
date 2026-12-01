"use client";

import { AlertTriangle, Check, Download } from "lucide-react";
import { useTranslations } from "next-intl";
import { DetailsDialog } from "@/components/dashboard/details-dialog";
import { Button } from "@/components/ui/button";
import { downloadCsv } from "@/lib/csv";
import { sum } from "@/lib/finance";
import { cn } from "@/lib/utils";
import { useMoney } from "./money";

export type Line = { label: string; amount: number; count?: number };

export type Breakdown = {
  title: string;
  /** The number printed on the card. */
  expected: number;
  /** One unnamed section for plain records, or money in / money out. */
  sections: { title?: string; sign: 1 | -1; lines: Line[] }[];
};

const box = "rounded-xl bg-muted/60 px-4 py-2";

/** Shows the records behind a card and checks that they add up to it. */
export function BreakdownDialog({
  data,
  onClose,
}: {
  data: Breakdown | null;
  onClose: () => void;
}) {
  const t = useTranslations("overview");
  const money = useMoney();
  if (!data) return null;

  const totals = data.sections.map((section) => ({
    ...section,
    total: sum(section.lines.map((line) => line.amount)),
  }));
  const computed = sum(totals.map((item) => item.sign * item.total));
  const matches = computed === data.expected;

  function exportCsv() {
    downloadCsv("breakdown.csv", [
      [t("record"), t("count"), t("amount")],
      ...data!.sections.flatMap((section) =>
        section.lines.map((line) => [
          line.label,
          String(line.count ?? ""),
          String(section.sign * line.amount),
        ]),
      ),
    ]);
  }

  return (
    <DetailsDialog open onClose={onClose} title={data.title} wide>
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className={box}>
            <p className="text-xs text-muted-foreground">{t("cardValue")}</p>
            <p className="font-extrabold">{money(data.expected)}</p>
          </div>
          <div className={box}>
            <p className="text-xs text-muted-foreground">{t("computed")}</p>
            <p className="font-extrabold">{money(computed)}</p>
          </div>
          <span
            className={cn(
              "flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold",
              matches
                ? "bg-emerald-500/10 text-emerald-600"
                : "bg-amber-500/10 text-amber-600",
            )}
          >
            {matches ? (
              <Check className="size-3.5" />
            ) : (
              <AlertTriangle className="size-3.5" />
            )}
            {t(matches ? "matches" : "mismatch")}
          </span>
          <Button variant="outline" className="ms-auto" onClick={exportCsv}>
            <Download />
            {t("exportCsv")}
          </Button>
        </div>

        <div className="overflow-hidden rounded-xl border">
          {totals.map((section, index) => (
            <section key={index}>
              {section.title && (
                <h3 className="flex justify-between bg-muted/60 px-3 py-2 text-sm font-extrabold">
                  <span>{section.title}</span>
                  <span
                    className={
                      section.sign > 0 ? "text-emerald-600" : "text-red-500"
                    }
                  >
                    {money(section.sign * section.total)}
                  </span>
                </h3>
              )}
              <ul>
                {section.lines.map((line) => (
                  <li
                    key={line.label}
                    className="flex items-center justify-between gap-3 border-t px-3 py-2 text-sm"
                  >
                    <span className="font-bold">{line.label}</span>
                    <span className="flex items-center gap-4">
                      {line.count !== undefined && (
                        <span className="text-xs text-muted-foreground">
                          × {line.count}
                        </span>
                      )}
                      <span className="font-extrabold">
                        {money(section.sign * line.amount)}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <p className="flex justify-between border-t bg-muted/60 px-3 py-2.5 font-extrabold">
            <span>{data.title}</span>
            <span className="text-highlight">{money(computed)}</span>
          </p>
        </div>
      </div>
    </DetailsDialog>
  );
}
