import { expect, test } from "@playwright/test";

const cases = [
  { locale: "ar", dir: "rtl" },
  { locale: "en", dir: "ltr" },
  { locale: "ku", dir: "rtl" },
];

for (const { locale, dir } of cases) {
  test(`/${locale} sets lang and dir`, async ({ page }) => {
    await page.goto(`/${locale}`);

    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await expect(page.locator("html")).toHaveAttribute("dir", dir);
  });
}

test("/ redirects to the browser language", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveURL(/\/en$/);
});

test("a path without a language gets one", async ({ page }) => {
  await page.goto("/about");

  await expect(page).toHaveURL(/\/en\/about$/);
});

test.describe("unsupported browser language", () => {
  test.use({ locale: "fr-FR" });

  test("falls back to Arabic", async ({ page }) => {
    await page.goto("/");

    await expect(page).toHaveURL(/\/ar$/);
  });
});

test("switching language keeps the page and query", async ({ page }) => {
  await page.goto("/en/about?ref=test");
  await page.getByRole("button", { name: "Language" }).click();
  await page.getByRole("menuitemradio", { name: "کوردی" }).click();

  await expect(page).toHaveURL(/\/ku\/about\?ref=test$/);
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
});

test("form errors are translated", async ({ page }) => {
  await page.goto("/ar/login");
  await page.getByRole("button", { name: "تسجيل الدخول" }).click();

  await expect(page.getByText("هذا الحقل مطلوب.")).toHaveCount(2);
});

test("unknown paths show the translated 404", async ({ page }) => {
  const response = await page.goto("/ar/missing");

  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading")).toHaveText("الصفحة غير موجودة");
});
