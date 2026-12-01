import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { siteConfig } from "@/config/site";
import { localeMeta, locales } from "@/i18n/config";
import type en from "@/messages/en.json";
import { buildAlternates } from "./urls";

type MetaKey = Exclude<keyof typeof en.meta, "siteDescription">;

export async function pageMetadata(
  key: MetaKey,
  path: string,
  options?: { index?: boolean },
): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations("meta");
  const title = t(key);
  const description = t("siteDescription");
  const alternates = buildAlternates(locale, path);

  return {
    title,
    description,
    alternates,
    robots: options?.index === false ? { index: false } : undefined,
    openGraph: {
      title,
      description,
      url: alternates.canonical,
      siteName: siteConfig.name,
      type: "website",
      locale: localeMeta[locale].og,
      alternateLocale: locales
        .filter((item) => item !== locale)
        .map((item) => localeMeta[item].og),
    },
  };
}
