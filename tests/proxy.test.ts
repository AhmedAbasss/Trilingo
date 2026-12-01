import { describe, expect, it } from "vitest";
import { config } from "@/proxy";

// How Next applies the matcher: the pattern must cover the whole path.
const matches = (path: string) => new RegExp(`^${config.matcher}$`).test(path);

describe("proxy matcher", () => {
  it("covers pages, with and without a language prefix", () => {
    for (const path of ["/", "/about", "/en/dashboard", "/ku/login"]) {
      expect(matches(path), path).toBe(true);
    }
  });

  it("skips files, API routes and Next internals", () => {
    for (const path of ["/icon.svg", "/sitemap.xml", "/api/x", "/_next/x"]) {
      expect(matches(path), path).toBe(false);
    }
  });
});
