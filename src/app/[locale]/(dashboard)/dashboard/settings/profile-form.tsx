"use client";

import { useTranslations } from "next-intl";
import { DemoForm } from "@/components/shared/demo-form";
import { profileSchema } from "@/lib/validation";

export function ProfileForm() {
  const t = useTranslations("dashboard");

  return (
    <DemoForm
      columns
      schema={profileSchema}
      fields={[
        { name: "name", label: t("name"), autoComplete: "name" },
        {
          name: "email",
          label: t("email"),
          type: "email",
          autoComplete: "email",
        },
      ]}
      submitLabel={t("save")}
      successMessage={t("savedDemo")}
    />
  );
}
