import { expect, test, type Page } from "@playwright/test";

/** Every page, loaded and navigated, must stay free of console errors. */

const routes = [
  "",
  "/about",
  "/services",
  "/contact",
  "/login",
  "/register",
  "/forgot-password",
  "/dashboard",
  "/dashboard/products",
  "/dashboard/orders?tab=unpaid",
  "/dashboard/users?page=2",
  "/dashboard/users/new",
  "/dashboard/settings",
  "/dashboard/design",
];

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") {
      errors.push(`${page.url()}: ${message.text()}`);
    }
  });
  page.on("pageerror", (error) =>
    errors.push(`${page.url()}: ${error.message}`),
  );
  return errors;
}

// Browser extensions (Grammarly here) change <body> before React starts.
async function imitateExtension(page: Page) {
  await page.addInitScript(() => {
    new MutationObserver((_, observer) => {
      if (!document.body) return;
      document.body.setAttribute("data-gr-ext-installed", "");
      observer.disconnect();
    }).observe(document, { childList: true, subtree: true });
  });
}

for (const locale of ["ar", "en", "ku"]) {
  test(`/${locale} pages load without errors`, async ({ page }) => {
    // Fourteen page loads in one test.
    test.slow();
    const errors = collectErrors(page);
    await imitateExtension(page);

    for (const route of routes) {
      await page.goto(`/${locale}${route}`, { waitUntil: "networkidle" });
    }

    expect(errors).toEqual([]);
  });
}

test("labels reach their own field after navigating", async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto("/en/login");
  await page.getByRole("link", { name: "Create account" }).click();
  await expect(page).toHaveURL(/register$/);

  // The login form is still in the document, hidden.
  await page.locator("label:visible", { hasText: /^Email$/ }).click();
  await expect(page.locator("input[type=email]:visible")).toBeFocused();

  const duplicates = await page.evaluate(() => {
    const ids = [...document.querySelectorAll("input[id]")].map((el) => el.id);
    return ids.filter((id, index) => ids.indexOf(id) !== index);
  });
  expect(duplicates).toEqual([]);
  expect(errors).toEqual([]);
});

test("the Back button closes menus and drawers", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/en");
  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("dialog").getByRole("link", { name: "About" }).click();
  await expect(page).toHaveURL(/about$/);

  await page.getByRole("button", { name: "Menu" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.goBack();

  await expect(page.getByRole("dialog")).toBeHidden();
  // The page underneath can be used again.
  await page.getByRole("button", { name: "Language" }).click();
  await expect(page.getByRole("menu")).toBeVisible();
  await page.goForward();
  await expect(page.getByRole("menu")).toBeHidden();
});
