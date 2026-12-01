import { describe, expect, it } from "vitest";
import { defaultLocale, locales } from "@/i18n/config";
import ar from "@/messages/ar.json";
import en from "@/messages/en.json";
import ku from "@/messages/ku.json";

const messages = { ar, en, ku };

function flatten(value: object, prefix = ""): [string, string][] {
  return Object.entries(value).flatMap(([key, child]) =>
    typeof child === "string"
      ? [[`${prefix}${key}`, child] as [string, string]]
      : flatten(child, `${prefix}${key}.`),
  );
}

const keys = (value: object) =>
  flatten(value)
    .map(([key]) => key)
    .sort();

describe("translation files", () => {
  it("exist for every locale", () => {
    expect(Object.keys(messages).sort()).toEqual([...locales].sort());
    expect(locales).toContain(defaultLocale);
  });

  it.each(locales)("%s has the same keys as en", (locale) => {
    expect(keys(messages[locale])).toEqual(keys(en));
  });

  it.each(locales)("%s has no empty strings", (locale) => {
    const empty = flatten(messages[locale]).filter(([, text]) => !text.trim());
    expect(empty).toEqual([]);
  });
});
