/**
 * Single source of truth for languages. Everything else (routing, `dir`,
 * sitemap, switcher, tests) reads from here.
 */
export const locales = ["ar", "en", "ku"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "ar";

type LocaleMeta = {
  /** Name written in its own language, shown in the switcher. */
  label: string;
  dir: "rtl" | "ltr";
  /**
   * Tag used with `Intl`. `/ku` is Sorani (`ckb`), not Latin-script Kurmanji.
   * `-u-nu-latn` keeps digits as 0-9, matching translated messages; remove it
   * for Arabic-Indic digits.
   */
  intl: string;
  /** Open Graph locale. */
  og: string;
};

export const localeMeta: Record<Locale, LocaleMeta> = {
  ar: { label: "العربية", dir: "rtl", intl: "ar-IQ-u-nu-latn", og: "ar_IQ" },
  en: { label: "English", dir: "ltr", intl: "en-US", og: "en_US" },
  ku: { label: "کوردی", dir: "rtl", intl: "ckb-IQ-u-nu-latn", og: "ckb_IQ" },
};

export function getDirection(locale: Locale) {
  return localeMeta[locale].dir;
}
