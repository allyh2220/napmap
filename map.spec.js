import { test, expect } from "@playwright/test";
import { signIn, openBuilding } from "./helpers.js";

test.use({ channel: "chrome" });

test("reaches the floor map and room reviews", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.install({ time: new Date("2026-12-15T06:00:00Z") });
  await signIn(page);
  await page.goto("http://127.0.0.1:5173");
  await openBuilding(page);

  await expect(page.locator(".scene")).toBeVisible();
  await expect(page.locator(".welcome")).toHaveCount(0);
  // Occupancy stays in the data and the pin's name, without drawn figures.
  await expect(page.locator(".walkers, .walker, .walker-key")).toHaveCount(0);
  await expect(page.locator(".pin").filter({ hasText: "5154" })).toHaveAttribute("aria-label", /人/);
  expect(
    await page.evaluate(() => document.body.scrollWidth),
  ).toBeLessThanOrEqual(390);

  await page.locator(".pin").filter({ hasText: "5154 Open Space" }).click();
  await expect(page.locator("dialog")).toContainText("5154");
  await page.locator(".rating").click();
  await expect(page.locator("dialog .reviews")).toBeVisible();
  await expect(page.locator("dialog .reviewItem").first()).toBeVisible();
});
