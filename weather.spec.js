import { test, expect } from "@playwright/test";
import { signIn, openCampus } from "./helpers.js";

test.use({
  channel: "chrome",
  viewport: { width: 390, height: 844 },
  launchOptions: { args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] },
});
const calm = { temperature_2m: 24.4, apparent_temperature: 25, precipitation: 0, weather_code: 1, wind_speed_10m: 9, wind_gusts_10m: 20 };
async function start(page, now) {
  const asked = [];
  await page.route("https://api.open-meteo.com/**", (r) => {
    asked.push(r.request().url());
    return now ? r.fulfill({ json: { current: { ...calm, ...now } }, headers: { "access-control-allow-origin": "*" } }) : r.abort();
  });
  await page.clock.install({ time: new Date("2026-12-15T06:00:00Z") });
  await signIn(page);
  await page.goto("http://127.0.0.1:5173");
  await openCampus(page);
  await expect(page.locator(".restPanel")).toBeVisible();
  return asked;
}
for (const [name, now, parts, text] of [
  ["rain", { precipitation: 0.6, weather_code: 61 }, ".cloud", "下雨中 · 24 °C"],
  ["wind", { wind_speed_10m: 34 }, ".gust", "風大 · 24 °C"],
  ["heat", { temperature_2m: 34.6, apparent_temperature: 39 }, ".sun", "天氣炎熱 · 35 °C"],
])
  test(name + " shows on the campus map and in the garden, not indoors", async ({ page }) => {
    await start(page, now);
    await expect(page.locator(".weatherSign")).toHaveText(text);
    await expect(page.locator(".weather " + parts).first()).toBeAttached();
    await expect(page.locator(".mapNote")).toContainText("Open-Meteo");
    await page.locator('[data-place="garden"]').focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(".outside .weatherSign")).toHaveText(text);
    // The pins can still be tapped.
    await page.locator(".pin").filter({ hasText: "樹下長椅" }).click();
    await expect(page.locator("dialog article")).toBeVisible();
    await page.getByLabel("Close").click();
    await page.getByRole("button", { name: "校園地圖" }).click();
    await page.locator('[data-place="pd"]').focus();
    await page.keyboard.press("Enter");
  await page.getByRole("button", {name:"看樓層圖"}).click();
    await expect(page.locator(".floorView .pin").first()).toBeVisible();
    await expect(page.locator(".weather, .weatherSign")).toHaveCount(0);
  });

test("calm weather and no connection show nothing; the request holds no position", async ({ page, context }) => {
  await context.grantPermissions(["geolocation"]);
  await context.setGeolocation({ latitude: 23.0004, longitude: 120.2162 });
  const asked = await start(page, {});
  await expect.poll(() => asked.length).toBe(1);
  expect(asked[0]).toContain("latitude=22.999&longitude=120.219&");
  await page.waitForTimeout(500);
  await expect(page.locator(".weather, .weatherSign")).toHaveCount(0);
});

test("offline, the map works and the demo weather can be chosen", async ({ page }) => {
  await start(page, null);
  await expect(page.locator(".weather, .weatherSign")).toHaveCount(0);
  await page.locator('[data-place="garden"]').focus();
  await page.keyboard.press("Enter");
  await page.locator(".map-options summary").click();
  await page.getByLabel("天氣").selectOption("rain");
  await expect(page.locator(".weatherSign")).toHaveText("下雨中 · 模擬");
  await page.getByRole("button", { name: "校園地圖" }).click();
  await expect(page.locator(".weather .cloud")).toHaveCount(1);
});
