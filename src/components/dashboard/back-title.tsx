import { ArrowLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export function BackTitle({ title, href }: { title: string; href: string }) {
  const t = useTranslations("dashboard");

  return (
    <div className="mb-4 flex items-center gap-2">
      <Link
        href={href}
        aria-label={t("back")}
        className="grid size-9 place-items-center rounded-full bg-card shadow-sm hover:text-primary"
      >
        <ArrowLeft className="size-5 rtl:rotate-180" />
      </Link>
      <h1 className="text-xl font-extrabold">{title}</h1>
    </div>
  );
}
