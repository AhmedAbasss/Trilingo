"use client";

import { useTranslations } from "next-intl";
import { DemoForm } from "@/components/shared/demo-form";
import { Link, useRouter } from "@/i18n/navigation";
import { signIn } from "@/lib/actions";
import { loginSchema } from "@/lib/validation";
import { AuthCard } from "../auth-card";

/** `api`: a backend is configured, so signing in is real. */
export function LoginForm({ api }: { api: boolean }) {
  const t = useTranslations("auth");
  const common = useTranslations("common");
  const router = useRouter();

  async function submit(values: Record<string, string>) {
    const result = await signIn(values);
    if (!result.ok) {
      if (result.reason === "invalid") return t("invalidCredentials");
      return t(result.reason === "tooMany" ? "tooMany" : "signInFailed");
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <AuthCard
      title={t("loginTitle")}
      subtitle={t("loginSubtitle")}
      demoNote={api ? t("adminCreates") : t("demo")}
      footer={
        api ? null : (
          <>
            <span>{t("noAccount")}</span>
            <Link href="/register" className="font-semibold text-primary">
              {common("register")}
            </Link>
          </>
        )
      }
    >
      <DemoForm
        schema={loginSchema}
        onSubmit={api ? submit : undefined}
        fields={[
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
            autoComplete: "current-password",
          },
        ]}
        submitLabel={common("login")}
        successMessage={api ? t("signedIn") : t("demo")}
      >
        {!api && (
          <Link href="/forgot-password" className="text-sm text-primary">
            {t("forgotLink")}
          </Link>
        )}
      </DemoForm>
    </AuthCard>
  );
}
