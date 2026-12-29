import { test, expect } from "@playwright/test";

test.use({ channel: "chrome" });

test("opens to the map with estimated users and room reviews", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.install({ time: new Date("2026-12-15T06:00:00Z") });
  await page.goto(process.env.NAP_URL || "http://127.0.0.1:5173");
  await page.locator(".begin").click();
  await page.locator(".journey .primary").click();
  await page.locator(".beacon").first().click();

  await expect(page.locator(".scene")).toBeVisible();
  await expect(page.locator(".welcome")).toHaveCount(0);
  await expect(page.locator(".walkers").first()).toBeVisible();
  expect(
    await page.evaluate(() => document.body.scrollWidth),
  ).toBeLessThanOrEqual(390);

  await page.locator(".pin").filter({ hasText: "5154 Open Space" }).click();
  await expect(page.locator("dialog")).toContainText("5154");
  await page.locator(".rating").click();
  await expect(page.locator("dialog .reviews")).toBeVisible();
  await expect(page.locator("dialog .reviewItem").first()).toBeVisible();
});
