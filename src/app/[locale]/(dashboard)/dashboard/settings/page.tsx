import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { BackTitle } from "@/components/dashboard/back-title";
import { LocaleSwitcher } from "@/components/shared/locale-switcher";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { pageMetadata } from "@/lib/seo";
import { ProfileForm } from "./profile-form";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("settings", "/dashboard/settings", { index: false });
}

const card = "rounded-2xl bg-card p-5 shadow-sm";

export default function SettingsPage() {
  const t = useTranslations();

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-4">
      <BackTitle title={t("dashboard.settings")} href="/dashboard" />
      <section className={card}>
        <h2 className="mb-4 font-extrabold">{t("dashboard.profile")}</h2>
        <ProfileForm />
      </section>
      <section className={`${card} flex flex-col gap-3`}>
        <h2 className="font-extrabold">{t("dashboard.preferences")}</h2>
        <div className="flex items-center justify-between">
          <span>{t("common.language")}</span>
          <LocaleSwitcher />
        </div>
        <div className="flex items-center justify-between">
          <span>{t("common.theme")}</span>
          <ThemeToggle />
        </div>
      </section>
    </div>
  );
}
