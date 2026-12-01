"use client";

import { useTranslations } from "next-intl";
import { DemoForm } from "@/components/shared/demo-form";
import { useRouter } from "@/i18n/navigation";
import { createUser } from "@/lib/actions";
import { newUserSchema } from "@/lib/validation";

const roles = ["viewer", "editor", "admin"] as const;

export function UserForm() {
  const t = useTranslations();
  const router = useRouter();

  async function save(values: Record<string, string>) {
    const result = await createUser(values);
    if (!result.ok) {
      const messages = {
        emailTaken: t("dashboard.emailTaken"),
        forbidden: t("dashboard.forbidden"),
        expired: t("dashboard.sessionExpired"),
      };
      return (
        messages[result.reason as keyof typeof messages] ??
        t("dashboard.actionFailed")
      );
    }
    router.push("/dashboard/users");
    router.refresh();
  }

  return (
    <DemoForm
      columns
      schema={newUserSchema}
      onSubmit={save}
      fields={[
        { name: "name", label: t("auth.name"), autoComplete: "off" },
        {
          name: "email",
          label: t("auth.email"),
          type: "email",
          autoComplete: "off",
        },
        {
          name: "password",
          label: t("auth.password"),
          type: "password",
          autoComplete: "new-password",
        },
        {
          name: "role",
          label: t("dashboard.role"),
          type: "select",
          defaultValue: "viewer",
          options: roles.map((value) => ({
            value,
            label: t(`dashboard.${value}`),
          })),
        },
      ]}
      submitLabel={t("dashboard.save")}
      successMessage={t("dashboard.saved")}
    />
  );
}
