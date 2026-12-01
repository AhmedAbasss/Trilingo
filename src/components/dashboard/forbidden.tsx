import { Lock } from "lucide-react";
import { useTranslations } from "next-intl";

/** Shown when the account's role does not allow a page. */
export function Forbidden() {
  const t = useTranslations("dashboard");

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
      <span className="grid size-20 place-items-center rounded-full bg-muted">
        <Lock className="size-8" />
      </span>
      <p className="max-w-md font-bold">{t("forbidden")}</p>
    </div>
  );
}
