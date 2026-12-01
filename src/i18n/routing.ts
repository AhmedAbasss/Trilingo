import { defineRouting } from "next-intl/routing";
import { defaultLocale, locales } from "./config";

export const routing = defineRouting({
  locales,
  defaultLocale,
  localePrefix: "always",
  // hreflang links are emitted by `lib/seo.ts` and the sitemap instead.
  alternateLinks: false,
  localeCookie: { maxAge: 60 * 60 * 24 * 365 },
});
