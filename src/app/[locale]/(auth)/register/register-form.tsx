"use client";

import { useTranslations } from "next-intl";
import { DemoForm } from "@/components/shared/demo-form";
import { Link } from "@/i18n/navigation";
import { registerSchema } from "@/lib/validation";
import { AuthCard } from "../auth-card";

export function RegisterForm() {
  const t = useTranslations("auth");
  const common = useTranslations("common");

  return (
    <AuthCard
      title={t("registerTitle")}
      subtitle={t("registerSubtitle")}
      demoNote={t("demo")}
      footer={
        <>
          <span>{t("haveAccount")}</span>
          <Link href="/login" className="font-semibold text-primary">
            {common("login")}
          </Link>
        </>
      }
    >
      <DemoForm
        schema={registerSchema}
        fields={[
          { name: "name", label: t("name"), autoComplete: "name" },
          {
            name: "email",
            label: t("email"),
            type: "email",
            autoComplete: "email",
          },
          {
            name: "password",
            label: t("password"),
            type: "password",
            autoComplete: "new-password",
          },
          {
            name: "confirmPassword",
            label: t("confirmPassword"),
            type: "password",
            autoComplete: "new-password",
          },
        ]}
        submitLabel={common("register")}
        successMessage={t("demo")}
      />
    </AuthCard>
  );
}
