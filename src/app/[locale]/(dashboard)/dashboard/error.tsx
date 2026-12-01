"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

export default function DashboardError({ retry }: { retry: () => void }) {
  const t = useTranslations("dashboard");

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
      <h1 className="text-xl font-extrabold">{t("loadFailed")}</h1>
      <p className="max-w-md text-muted-foreground">{t("loadFailedHint")}</p>
      <Button onClick={() => retry()}>{t("retry")}</Button>
    </div>
  );
}
