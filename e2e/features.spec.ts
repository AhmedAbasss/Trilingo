import { expect, test } from "@playwright/test";

test("details open in the middle or beside the page", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/ar/dashboard/orders");
  await page.locator("[data-row]").first().click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toHaveAttribute("data-mode", "center");

  await dialog.getByRole("button", { name: "عرض كلوحة جانبية" }).click();
  await expect(dialog).toHaveAttribute("data-mode", "side");
  // Arabic puts the sidebar on the right, so the drawer is on the left.
  await expect.poll(async () => (await dialog.boundingBox())!.x).toBe(0);

  await page.reload();
  await page.locator("[data-row]").first().click();
  await expect(dialog).toHaveAttribute("data-mode", "side");
});

test("corner radius and palettes apply and persist", async ({ page }) => {
  await page.goto("/en/dashboard/design");
  const html = page.locator("html");

  const link = page.locator("aside a[aria-current=page]");
  // Each step rounds a little more than the one before.
  const sizes: number[] = [];
  for (const name of ["Square", "Slight", "Medium", "Round"]) {
    await page.getByRole("button", { name }).click();
    // The link animates its corners.
    await page.waitForTimeout(400);
    sizes.push(
      await link.evaluate((el) =>
        parseFloat(getComputedStyle(el).borderRadius),
      ),
    );
  }
  expect(sizes[0]).toBe(0);
  expect(sizes).toEqual([...sizes].sort((a, b) => a - b));
  expect(new Set(sizes).size).toBe(4);

  await page.getByRole("button", { name: "Square" }).click();
  await page.getByRole("button", { name: /Emerald/ }).click();
  await page.getByRole("button", { name: /Graphite/ }).click();
  await page.reload();

  await expect(html).toHaveAttribute("data-radius", "none");
  await expect(html).toHaveAttribute("data-light", "emerald");
  await expect(html).toHaveAttribute("data-dark", "graphite");
  await expect(html).toHaveClass(/dark/);
  const card = page.locator("section").first();
  await expect(card).toHaveCSS("border-radius", "0px");

  // The choice survives a language switch.
  await page.getByRole("button", { name: "Language" }).first().click();
  await page.getByRole("menuitemradio", { name: "العربية" }).click();
  await expect(page).toHaveURL(/\/ar\/dashboard\/design$/);
  await expect(html).toHaveAttribute("data-light", "emerald");

  await page.getByRole("button", { name: "إعادة الضبط" }).click();
  await expect(html).toHaveAttribute("data-radius", "medium");
});
