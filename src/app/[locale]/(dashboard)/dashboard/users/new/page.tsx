import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { BackTitle } from "@/components/dashboard/back-title";
import { Forbidden } from "@/components/dashboard/forbidden";
import { getMe } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import Loading from "../../loading";
import { UserForm } from "./user-form";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("newUser", "/dashboard/users/new", { index: false });
}

export default function NewUserPage() {
  return (
    <Suspense fallback={<Loading />}>
      <NewUser />
    </Suspense>
  );
}

async function NewUser() {
  // The API refuses others anyway; say so before they fill in the form.
  const me = await getMe(await getLocale());
  if (me && me.role !== "admin") return <Forbidden />;
  const t = await getTranslations("dashboard");

  return (
    <div className="mx-auto max-w-4xl">
      <BackTitle title={t("addUser")} href="/dashboard/users" />
      <section className="rounded-2xl bg-card p-5 shadow-sm">
        <h2 className="mb-4 font-extrabold">{t("addUserHint")}</h2>
        <UserForm />
      </section>
    </div>
  );
}
