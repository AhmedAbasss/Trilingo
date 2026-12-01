import type { MetadataRoute } from "next";
import { publicPaths } from "@/config/site";
import { locales } from "@/i18n/config";
import { buildAlternates, localeUrl } from "@/lib/urls";

export default function sitemap(): MetadataRoute.Sitemap {
  return publicPaths.flatMap((path) =>
    locales.map((locale) => ({
      url: localeUrl(locale, path),
      alternates: { languages: buildAlternates(locale, path).languages },
    })),
  );
}
