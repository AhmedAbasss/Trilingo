import { describe, expect, it } from "vitest";
import { siteConfig } from "@/config/site";
import { JsonLd } from "@/components/shared/json-ld";
import { getDirection } from "@/i18n/config";
import { buildAlternates, localeUrl } from "@/lib/urls";

describe("direction", () => {
  it("is right-to-left for Arabic and Kurdish only", () => {
    expect(getDirection("ar")).toBe("rtl");
    expect(getDirection("ku")).toBe("rtl");
    expect(getDirection("en")).toBe("ltr");
  });
});

describe("urls", () => {
  it("has no trailing slash on the home page", () => {
    expect(localeUrl("en", "/")).toBe(`${siteConfig.url}/en`);
  });

  it("lists every language and x-default", () => {
    const { canonical, languages } = buildAlternates("ku", "/about");

    expect(canonical).toBe(`${siteConfig.url}/ku/about`);
    expect(Object.keys(languages).sort()).toEqual([
      "ar",
      "en",
      "ku",
      "x-default",
    ]);
    expect(languages["x-default"]).toBe(`${siteConfig.url}/ar/about`);
  });
});

describe("structured data", () => {
  it("cannot close its own script tag", () => {
    const element = JsonLd({ data: { name: "</script><b>" } });
    const html: string = element.props.dangerouslySetInnerHTML.__html;

    expect(html).not.toContain("<");
    expect(JSON.parse(html)).toEqual({ name: "</script><b>" });
  });
});
