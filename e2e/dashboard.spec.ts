import { expect, test } from "@playwright/test";

test("users list sorts, paginates and searches", async ({ page }) => {
  await page.goto("/en/dashboard/users");
  const rows = page.locator("[data-row]");

  await expect(rows).toHaveCount(8);
  await page.getByRole("button", { name: "Name", exact: true }).click();
  await expect(rows.first()).toContainText("Aya Majid");

  await page.getByRole("button", { name: "2", exact: true }).click();
  await expect(rows).toHaveCount(3);
  // The list state lives in the URL, so it survives a reload.
  await expect(page).toHaveURL(/sort=name&dir=asc&page=2/);
  await page.reload();
  await expect(rows).toHaveCount(3);

  await page.getByRole("searchbox").fill("sara");
  await expect(rows).toHaveCount(1);
  await expect(page).toHaveURL(/q=sara/);
});

test("order tabs filter by payment", async ({ page }) => {
  await page.goto("/en/dashboard/orders");
  await page.getByRole("link", { name: /^Unpaid/ }).click();

  await expect(page).toHaveURL(/tab=unpaid/);
  await expect(page.locator("[data-row]")).toHaveCount(4);
  await expect(page.locator("[data-row]").first()).toContainText("Unpaid");
});

test("a user is deleted only after confirming", async ({ page }) => {
  await page.goto("/en/dashboard/users");
  const first = page.locator("[data-row]").first();

  await first.getByRole("button", { name: "Delete" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Sara Ahmed");
  await dialog.getByRole("button", { name: "Delete" }).click();

  await expect(page.locator("[data-row]").first()).toContainText("Omar");
});

test("sidebar sits on the right in RTL", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/ar/dashboard");
  const box = (await page.locator("aside").boundingBox())!;

  expect(box.x + box.width).toBeGreaterThan(1400);
});

test("small screens use a drawer", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/ar/dashboard");

  await expect(page.locator("aside")).toBeHidden();
  await page.getByRole("button", { name: "القائمة" }).click();
  await page.getByRole("dialog").getByRole("link", { name: "الطلبات" }).click();
  await expect(page).toHaveURL(/\/ar\/dashboard\/orders$/);
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("dark theme survives a reload", async ({ page }) => {
  await page.goto("/en");
  await page.getByRole("button", { name: "Theme" }).click();
  await page.getByRole("menuitemradio", { name: "Dark" }).click();
  await page.reload();

  await expect(page.locator("html")).toHaveClass(/dark/);
});

test("period filter changes the figures behind a card", async ({ page }) => {
  await page.goto("/en/dashboard");
  const sales = page.locator("[data-stat]").first();

  await expect(sales).toContainText("362,800,000");
  await page.getByRole("button", { name: "3 months" }).click();
  await expect(sales).toContainText("124,200,000");

  await sales.getByRole("button", { name: /Open details/ }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Matches");
  await expect(dialog.locator("li")).toHaveCount(3);
});

test("total money is explained as money in minus money out", async ({
  page,
}) => {
  await page.goto("/en/dashboard");
  await page.getByRole("button", { name: /details of Total money/ }).click();
  const dialog = page.getByRole("dialog");

  await expect(dialog).toContainText("Money in");
  await expect(dialog).toContainText("Money out");
  await expect(dialog).toContainText("Matches");
});

test("hidden chart lines are remembered", async ({ page }) => {
  await page.goto("/en/dashboard");
  const chip = page.getByRole("button", {
    name: "Total purchases",
    exact: true,
  });

  await chip.click();
  await page.reload();
  await expect(chip).toHaveAttribute("aria-pressed", "false");
});
