import { expect, test, type Page } from "@playwright/test";

/**
 * Runs the website against a real, freshly seeded Trilingo-Api. Skipped unless
 * the sign-in details are given:
 *
 *   API_URL=... API_KEY=... npm run build
 *   API_URL=... API_KEY=... E2E_PASSWORD=... npm run test:e2e -- api.spec
 */
const password = process.env.E2E_PASSWORD ?? "";
const admin = process.env.E2E_EMAIL ?? "admin@example.com";

test.skip(!password, "needs a running API (set E2E_PASSWORD)");
// One account and one database: run in order.
test.describe.configure({ mode: "serial" });

async function signIn(page: Page, email: string, secret = password) {
  await page.goto("/en/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(secret);
  await page.getByRole("button", { name: "Sign in" }).click();
}

test("the dashboard needs a sign-in", async ({ page }) => {
  await page.goto("/en/dashboard");
  await expect(page).toHaveURL(/\/en\/login$/);

  await signIn(page, admin, "not-the-password");
  await expect(page.getByText("Wrong email or password.")).toBeVisible();
});

test("shows the account and figures from the database", async ({ page }) => {
  await signIn(page, admin);
  await expect(page).toHaveURL(/\/en\/dashboard$/);

  await expect(page.locator("[data-source]")).toHaveAttribute(
    "data-source",
    "api",
  );
  // Next keeps the previous page hidden, so ask for the visible banner.
  await expect(page.getByRole("banner")).toContainText("Demo admin");
  await expect(page.locator("[data-stat]").first()).toContainText(
    "362,800,000",
  );

  // Tokens are not readable by page scripts.
  expect(await page.evaluate(() => document.cookie)).not.toContain("token");
});

test("pages, sorts and searches on the server", async ({ page }) => {
  await signIn(page, admin);
  await expect(page).toHaveURL(/dashboard$/);
  const rows = page.locator("[data-row]");

  await page.goto("/en/dashboard/orders");
  await expect(rows).toHaveCount(8);
  await expect(page.getByText(/Showing 1–8 of \d{3}/)).toBeVisible();
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByText(/Showing 9–16 of/)).toBeVisible();

  await page.goto("/en/dashboard/products?sort=price&dir=desc");
  await expect(rows.first()).toContainText("Gaming laptop");
  await page.getByRole("searchbox").fill("mouse");
  await expect(rows).toHaveCount(1);

  await page.goto("/ar/dashboard/products?q=" + encodeURIComponent("فأرة"));
  await expect(rows.first()).toContainText("فأرة لاسلكية");
});

test("adds, changes and deletes a user in the database", async ({ page }) => {
  await signIn(page, admin);
  await expect(page).toHaveURL(/dashboard$/);

  await page.goto("/en/dashboard/users/new");
  await page.getByLabel("Full name").fill("Browser Tester");
  await page.getByLabel("Email").fill("browser.tester@example.com");
  await page.getByLabel("Password", { exact: true }).fill("a-long-password");
  await page.getByLabel("Role").selectOption("editor");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page).toHaveURL(/dashboard\/users$/);

  const find = async () => {
    await page.goto("/en/dashboard/users?q=browser.tester");
    return page.locator("[data-row]");
  };
  let rows = await find();
  await expect(rows.first()).toContainText("Editor");

  await rows.first().getByRole("button", { name: "Change status" }).click();
  await expect(rows.first()).toContainText("Inactive");
  rows = await find();
  await expect(rows.first()).toContainText("Inactive");

  await rows.first().getByRole("button", { name: "Delete" }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Delete" })
    .click();
  await expect(page.getByText("Deleted.")).toBeVisible();
  await expect(rows).toHaveCount(0);
  rows = await find();
  await expect(rows).toHaveCount(0);
});

test("an expired access token is renewed quietly", async ({
  page,
  context,
}) => {
  await signIn(page, admin);
  await expect(page).toHaveURL(/dashboard$/);

  await context.clearCookies({ name: "access_token" });
  await page.goto("/en/dashboard/products");

  await expect(page.locator("[data-row]")).toHaveCount(8);
  const names = (await context.cookies()).map((cookie) => cookie.name);
  expect(names).toContain("access_token");
});

test("roles are enforced and signing out ends the session", async ({
  page,
}) => {
  await signIn(page, "noor@example.com");
  await expect(page).toHaveURL(/dashboard$/);

  await page.goto("/en/dashboard/users");
  await expect(page.getByText("Your role does not allow this.")).toBeVisible();

  await page.getByRole("button", { name: "Profile" }).click();
  await page.getByRole("menuitem", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/en\/login$/);

  await page.goto("/en/dashboard");
  await expect(page).toHaveURL(/\/en\/login$/);
});
