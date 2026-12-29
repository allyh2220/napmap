import { test, expect } from "@playwright/test";

test.use({ channel: "chrome" });

async function openMap(page, width = 1100) {
  await page.setViewportSize({ width, height: 800 });
  await page.clock.install({ time: new Date("2026-12-15T06:00:00Z") });
  await page.goto(process.env.NAP_URL || "http://127.0.0.1:5173");
  await page.locator(".begin").click();
  await page.locator(".journey .primary").click();
  await page.locator(".beacon").first().click();
  await expect(page.locator(".scene")).toBeVisible();
}

async function openMapOptions(page) {
  await page.locator(".map-options summary").click();
}

test("direct map navigation respects role and room schedules", async ({
  page,
}) => {
  await openMap(page, 390);
  expect(
    await page.evaluate(() => document.body.scrollWidth),
  ).toBeLessThanOrEqual(390);
  await expect(page.locator(".pin")).toHaveCount(6);

  await page.locator(".navActions button").last().click();
  await page.locator(".journey button").nth(1).click();
  await page.getByText("其他系所", { exact: true }).click();
  await page.locator(".journey .primary").click();
  await page.locator(".beacon").first().click();
  await expect(page.locator(".pin").filter({ hasText: "5153" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "6F" })).toHaveCount(0);

  await page.locator(".navActions button").last().click();
  await page.locator(".journey button").nth(1).click();
  await page.getByText("創產所", { exact: true }).click();
  await page.locator(".journey .primary").click();
  await page.locator(".beacon").first().click();
  await page.getByRole("button", { name: "6F" }).click();
  await page.locator(".pin").filter({ hasText: "6.5F" }).click();
  await expect(page.locator("article")).toContainText("6.5 樓研究室");
  await page.getByLabel("Close").click();

  await page.getByRole("button", { name: "1F" }).click();
  await openMapOptions(page);
  await page.getByLabel("Time", { exact: true }).fill("08:40");
  await page.locator(".pin").filter({ hasText: "5118" }).click();
  await expect(page.locator("dialog article")).toContainText("離場");
});

test("room reports update occupancy markers and persist", async ({ page }) => {
  await openMap(page);
  await page.locator(".pin").filter({ hasText: "5154 Open Space" }).click();
  await page.getByRole("button", { name: "回報狀況" }).click();
  await page.locator('[name="free"]').fill("2");
  await page.getByRole("button", { name: "儲存模擬回報" }).click();
  await expect(
    page.locator(".pin").filter({ hasText: "5154 Open Space" }),
  ).toHaveAttribute("aria-label", /8 人/);

  await page.getByLabel("Close").click();
  await page.reload();
  await page.locator(".begin").click();
  await page.locator(".beacon").first().click();
  await page.locator(".pin").filter({ hasText: "5154 Open Space" }).click();
  await expect(page.locator("article")).toContainText("2 / 10");
});

test("check-in, checkout, and room reviews remain available", async ({
  page,
}) => {
  await openMap(page, 390);
  await page.getByRole("button", { name: "6F" }).click();
  await page.locator(".pin").filter({ hasText: "6.5F" }).click();
  await page.getByRole("button", { name: "已到現場" }).click();
  await page.getByRole("button", { name: "跳過" }).click();
  await expect(page.locator(".live")).toContainText("在場中");

  await page.locator(".live").getByRole("button", { name: "我已離開" }).click();
  await page.getByRole("button", { name: "跳過" }).click();
  await expect(page.locator(".live")).toHaveCount(0);

  await page.locator(".pin").filter({ hasText: "6.5F" }).click();
  await page.locator(".rating").click();
  await expect(page.locator(".reviewItem")).toHaveCount(3);
  await page.getByRole("button", { name: "寫評價" }).click();
  await page.getByRole("button", { name: "5 ★" }).click();
  await page.locator('[name="comment"]').fill("窗邊很舒服");
  await page.getByRole("button", { name: "儲存評價" }).click();
  await expect(page.locator(".reviewItem").first()).toContainText("窗邊很舒服");
});
