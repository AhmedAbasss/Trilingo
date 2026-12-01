import { siteConfig } from "@/config/site";
import { defaultLocale, locales, type Locale } from "@/i18n/config";

/** Absolute URL of a page (`path` has no locale prefix). */
export function localeUrl(locale: Locale, path: string) {
  return `${siteConfig.url}/${locale}${path === "/" ? "" : path}`;
}

/** `canonical` plus hreflang entries for every language. */
export function buildAlternates(locale: Locale, path: string) {
  return {
    canonical: localeUrl(locale, path),
    languages: {
      ...Object.fromEntries(
        locales.map((item) => [item, localeUrl(item, path)]),
      ),
      "x-default": localeUrl(defaultLocale, path),
    },
  };
}
