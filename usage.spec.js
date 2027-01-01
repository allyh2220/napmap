import { test, expect } from "@playwright/test";
import { signIn, openCampus, openBuilding } from "./helpers.js";

test.use({ channel: "chrome", viewport: { width: 390, height: 844 } });

// 14:00 in Taiwan. share: true, false, or undefined if never asked.
async function start(page, share, needs = {}) {
  await page.clock.install({ time: new Date("2026-12-15T06:00:00Z") });
  await signIn(page, { needs });
  if (share != null)
    await page.addInitScript(
      (share) =>
        localStorage.getItem("napmap-usage") ||
        localStorage.setItem("napmap-usage", JSON.stringify({ share, entries: [] })),
      share,
    );
  await page.goto("http://127.0.0.1:5173");
}
const entries = (page) =>
  page.evaluate(() => JSON.parse(localStorage["napmap-usage"] || "{}").entries || []);
const button = (page, name) => page.getByRole("button", { name, exact: true });
async function rest(page) {
  await page.locator(".pin").filter({ hasText: "5152" }).click();
  await button(page, "設定休息計時器").click();
  await page.locator('[name="minutes"]').fill("20");
  await button(page, "開始計時").click();
  await page.getByLabel("Close").click();
  await page.clock.fastForward("12:00");
  await page.locator(".live").getByRole("button", { name: "我已離開" }).click();
  await page.getByText("4", { exact: true }).click();
  await page.locator('[name="feel"]').selectOption("1");
  await button(page, "送出回饋").click();
}

test("a rest is counted without personal details", async ({ page }) => {
  await start(page, true);
  await openBuilding(page);
  await rest(page);
  const space = "a004-5152",
    at = "2026-12-15T14";
  expect(await entries(page)).toEqual([
    { kind: "search", at },
    { kind: "view", at, space },
    { kind: "arrive", at, space },
    { kind: "timer", at, space, minutes: 20 },
    { kind: "leave", at, space, minutes: 10 },
    { kind: "feedback", at, space, score: 4, feel: 1 },
  ]);
});

for (const share of [undefined, false])
  test("nothing is counted if the answer is " + share, async ({ page }) => {
    await start(page, share);
    await openBuilding(page);
    await rest(page);
    expect(await entries(page)).toEqual([]);
  });

test("unmet needs, safety reports and suggestions are counted", async ({ page }) => {
  // No space is as cold as 18 °C.
  await start(page, true, { temp: 18, noise: 0 });
  await openBuilding(page);
  await button(page, "5F").click();
  await page.locator(".pin").filter({ hasText: "5152" }).click();
  await button(page, "回報狀況").click();
  await page.getByLabel(/安全回報/).check();
  await page.locator('[name="note"]').fill("樓梯燈壞了");
  await button(page, "儲存模擬回報").click();
  const list = await entries(page);
  expect(list[0]).toEqual({ kind: "search", at: "2026-12-15T14", missing: ["temp"] });
  expect(list.at(-1)).toEqual({ kind: "safety", at: "2026-12-15T14", campus: "KF" });
  expect(JSON.stringify(list)).not.toContain("樓梯");
});

test("the report fills itself from the entries", async ({ page }) => {
  await start(page, true);
  await openBuilding(page);
  await rest(page);
  await button(page, "我的選單").click();
  await page.locator(".menuPanel button").filter({ hasText: "分享匿名統計" }).click();
  await button(page, "看看報告的樣子").click();
  // Starts with this phone's entries once there are some.
  const row = page.locator(".report tr").filter({ hasText: "規劃設計大樓" });
  await expect(page.locator(".reportNote")).toContainText("這支手機");
  await expect(row.locator("td")).toHaveText(["1", "10 分", "4.0", "100%", "0%", "1"]);
  await button(page, "範例資料").click();
  await expect(page.locator(".reportNote")).toContainText("模擬");
  await expect(page.locator(".report tr").filter({ hasText: "總圖書館" })).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  const file = page.waitForEvent("download");
  await button(page, "下載紀錄（CSV）").click();
  expect((await file).suggestedFilename()).toBe("napmap-115-1-sample.csv");
});

test("sharing can be turned off, which deletes the entries", async ({ page }) => {
  await start(page, true);
  await openCampus(page);
  expect(await entries(page)).toHaveLength(1);
  await button(page, "我的選單").click();
  await page.locator(".menuPanel button").filter({ hasText: "分享匿名統計" }).click();
  await button(page, "不分享").click();
  expect(await entries(page)).toEqual([]);
  await page.getByLabel("Close").click();
  await page.locator('[data-place="library"]').click();
  expect(await entries(page)).toEqual([]);
});
