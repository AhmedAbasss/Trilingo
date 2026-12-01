"use client";

import { useTranslations } from "next-intl";
import { DemoForm } from "@/components/shared/demo-form";
import { contactSchema } from "@/lib/validation";

// A schema cannot cross the server/client boundary, so it is imported here.
export function ContactForm() {
  const t = useTranslations("contact");

  return (
    <DemoForm
      schema={contactSchema}
      fields={[
        { name: "name", label: t("name"), autoComplete: "name" },
        {
          name: "email",
          label: t("email"),
          type: "email",
          autoComplete: "email",
        },
        { name: "message", label: t("message"), type: "textarea" },
      ]}
      submitLabel={t("send")}
      successMessage={t("success")}
    />
  );
}
