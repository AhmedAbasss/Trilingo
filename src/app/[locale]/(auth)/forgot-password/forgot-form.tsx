"use client";

import { useTranslations } from "next-intl";
import { DemoForm } from "@/components/shared/demo-form";
import { Link } from "@/i18n/navigation";
import { forgotPasswordSchema } from "@/lib/validation";
import { AuthCard } from "../auth-card";

export function ForgotForm() {
  const t = useTranslations("auth");

  return (
    <AuthCard
      title={t("forgotTitle")}
      subtitle={t("forgotSubtitle")}
      demoNote={t("demo")}
      footer={
        <Link href="/login" className="font-semibold text-primary">
          {t("backToLogin")}
        </Link>
      }
    >
      <DemoForm
        schema={forgotPasswordSchema}
        fields={[
          {
            name: "email",
            label: t("email"),
            type: "email",
            autoComplete: "email",
          },
        ]}
        submitLabel={t("sendLink")}
        successMessage={t("demo")}
      />
    </AuthCard>
  );
}
