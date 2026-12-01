// Regenerates docs/screenshots. Start the app first: npm run build && npm start
import { chromium } from "@playwright/test";

const base = process.env.BASE_URL ?? "http://localhost:3000";
const shots = [
  ["home-ar-light", "/ar", "light"],
  ["home-en-dark", "/en", "dark"],
  ["home-ku-light", "/ku", "light"],
  ["dashboard-ar-dark", "/ar/dashboard", "dark"],
  ["dashboard-ar-light", "/ar/dashboard", "light"],
  ["users-en-light", "/en/dashboard/users", "light"],
  ["products-ar-light", "/ar/dashboard/products", "light"],
  ["design-ar-light", "/ar/dashboard/design", "light"],
];

const browser = await chromium.launch({ channel: "chrome" });

for (const [name, path, colorScheme] of shots) {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    colorScheme,
  });
  await page.goto(base + path, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  // Let the chart animations finish.
  await page.waitForTimeout(2000);
  await page.screenshot({ path: `docs/screenshots/${name}.png` });
  await page.close();
}

await browser.close();
