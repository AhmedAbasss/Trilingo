import { localeMeta, type Locale } from "@/i18n/config";

// Call these from Server Components: browsers do not all ship Sorani (`ckb`)
// data, so formatting on the client could cause hydration mismatches.
export function formatNumber(
  value: number,
  locale: Locale,
  options?: Intl.NumberFormatOptions,
) {
  return new Intl.NumberFormat(localeMeta[locale].intl, options).format(value);
}

export function formatDate(isoDate: string, locale: Locale) {
  return new Intl.DateTimeFormat(localeMeta[locale].intl, {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(isoDate));
}

/** `month` is `YYYY-MM`. */
export function formatMonth(month: string, locale: Locale) {
  return new Intl.DateTimeFormat(localeMeta[locale].intl, {
    month: "short",
    timeZone: "UTC",
  }).format(new Date(`${month}-01`));
}
