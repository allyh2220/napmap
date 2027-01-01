import { test, expect } from "@playwright/test";
import { signIn, openBuilding } from "./helpers.js";

test.use({ channel: "chrome" });

async function openMap(page, width = 1100) {
  await page.setViewportSize({ width, height: 800 });
  await page.clock.install({ time: new Date("2026-12-15T06:00:00Z") });
  await signIn(page);
  await page.goto("http://127.0.0.1:5173");
  await openBuilding(page);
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

  // The same student without ICID access: ICID rooms and 6F disappear.
  await page.getByRole("button", { name: "我的選單" }).click();
  await page.locator(".menuPanel button").filter({ hasText: "學院" }).click();
  await page.getByRole("button", { name: "不是", exact: true }).click();
  await page.getByRole("button", { name: "儲存" }).click();
  await expect(page.locator(".pin").filter({ hasText: "5153" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "6F" })).toHaveCount(0);

  await page.getByRole("button", { name: "我的選單" }).click();
  await page.locator(".menuPanel button").filter({ hasText: "學院" }).click();
  await page.getByRole("button", { name: "是", exact: true }).click();
  await page.getByRole("button", { name: "儲存" }).click();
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
  await openBuilding(page);
  // 5154 is nearly full now, so the building opens on the floor of the next
  // best room.
  await expect(page.getByRole("button", { name: "6F" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "5F" }).click();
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

test("rest history lists check-ins and timers and can be deleted", async ({
  page,
}) => {
  await openMap(page, 390);
  const history = async () => {
    await page.getByRole("button", { name: "我的選單" }).click();
    await page.locator(".menuPanel button").filter({ hasText: "休息紀錄" }).click();
  };
  await history();
  await expect(page.locator("dialog")).toContainText("還沒有紀錄");
  await page.getByLabel("Close").click();

  await page.locator(".pin").filter({ hasText: "5152" }).click();
  await page.getByRole("button", { name: "已到現場" }).click();
  await page.getByRole("button", { name: "跳過" }).click();
  await history();
  await expect(page.locator(".restHistory")).toContainText("在場中");
  await page.getByLabel("Close").click();
  await page.clock.fastForward("12:00");
  await page.locator(".live").getByRole("button", { name: "我已離開" }).click();
  await page.getByRole("button", { name: "跳過" }).click();

  await page.reload();
  await openBuilding(page);
  await history();
  const rest = page.locator(".restHistory > button");
  await expect(rest).toHaveCount(1);
  await expect(rest).toContainText("5152");
  await expect(rest).toContainText("12 分鐘");
  await expect(rest).toContainText("14:00");
  await rest.click();
  await expect(page.locator("dialog.detail")).toContainText("5152");
  await page.getByLabel("Close").click();

  await history();
  await page.getByRole("button", { name: "刪除紀錄" }).click();
  await page.getByRole("button", { name: "全部刪除" }).click();
  await expect(page.locator("dialog")).toContainText("還沒有紀錄");
});

test("the rest timer counts down outside the app", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await signIn(page);
  await page.goto("http://127.0.0.1:5173");
  await openBuilding(page);
  // Any time of day: pick a moment when the rooms are open.
  await openMapOptions(page);
  await page.getByLabel("Time", { exact: true }).fill("20:30");
  await page.locator(".pin").filter({ hasText: "5152" }).click();
  await page.getByRole("button", { name: "設定休息計時器" }).click();
  await page.locator('[name="minutes"]').fill("20");
  await page.getByRole("button", { name: "開始計時" }).click();
  await page.getByLabel("Close").click();
  await page.getByRole("button", { name: "校園地圖" }).click();
  // The bar follows to the campus map, and the timer has checked in.
  await expect(page.locator(".live")).toContainText("我還在現場");
  await expect(page.locator(".headerTimer")).toHaveText(/^19:5\d$/);
  await expect(page).toHaveTitle(/^19:5\d · napmap$/);
  const player = () =>
    page.evaluate(() => navigator.mediaSession.metadata?.title);
  expect(await player()).toMatch(/^休息到 \d\d:\d\d$/);
  await page.locator('[data-place="pd"]').focus();
  await page.keyboard.press("Enter");
  await page.getByRole("button", {name:"看樓層圖"}).click();
  await page.locator(".headerTimer").click();
  await page.getByRole("button", { name: "結束計時" }).click();
  await expect(page).toHaveTitle("napmap · NCKU");
  expect(await player()).toBeUndefined();
  await page.getByRole("button", { name: "校園地圖" }).click();
  await page.locator(".live").getByRole("button", { name: "我已離開" }).click();
  await page.getByRole("button", { name: "跳過" }).click();
  await expect(page.locator(".live")).toHaveCount(0);
});

test("the phone vibrates when time is up, without ringing", async ({
  page,
}) => {
  // Pretend to be on screen or in the background, and record both signals.
  await page.addInitScript(() => {
    window.buzzed = [];
    // Headless browsers always block notifications.
    Object.defineProperty(Notification, "permission", { get: () => "granted" });
    navigator.vibrate = (p) => (window.buzzed.push("vibrate"), !!p);
    ServiceWorkerRegistration.prototype.showNotification = async (title, o) =>
      window.buzzed.push(title + (o.vibrate ? " vibrate" : ""));
    Object.defineProperty(document, "visibilityState", {
      get: () => (window.away ? "hidden" : "visible"),
    });
  });
  await openMap(page, 390);
  const rest = async (away) => {
    await page.evaluate((v) => ((window.away = v), (window.buzzed = [])), away);
    await page.locator(".pin").filter({ hasText: "5152" }).click();
    await page.getByRole("button", { name: "設定休息計時器" }).click();
    await page.locator('[name="minutes"]').fill("1");
    await page.getByRole("button", { name: "開始計時" }).click();
    await page.getByLabel("Close").click();
    await page.clock.fastForward("01:01");
    await expect(page.locator("dialog")).toContainText("休息結束");
    await page.getByRole("button", { name: "結束計時" }).click();
  };
  await rest(false);
  await expect.poll(() => page.evaluate(() => window.buzzed)).toEqual(["vibrate"]);
  await rest(true);
  await expect
    .poll(() => page.evaluate(() => window.buzzed))
    .toEqual(["休息結束！ vibrate"]);
});

test("every status has its own symbol, not only a colour", async ({ page }) => {
  await openMap(page, 390);
  const legend = page.locator("footer .statusMark");
  await expect(legend).toHaveCount(5);
  const box = await page.locator("footer").boundingBox();
  for (const mark of await legend.all())
    expect((await mark.boundingBox()).y).toBeGreaterThan(box.y);
  const drawn = await legend.evaluateAll((all) => all.map((m) => m.innerHTML));
  expect(new Set(drawn).size).toBe(5);
  // Pins use the same symbols and say the status out loud.
  const pin = page.locator(".pin").filter({ hasText: "5155" });
  await expect(pin).toHaveAttribute("aria-label", /少量空位/);
  expect(await pin.locator(".statusMark").innerHTML()).toBe(drawn[1]);
});

test("the wordmark wakes up; the logo leads back to the original map", async ({ page }) => {
  await signIn(page);
  await page.goto("http://127.0.0.1:5173");
  const mark = page.getByRole("img", { name: "napmap" });
  await mark.click();
  await expect(mark).toHaveClass(/awake/);
  await expect(mark).not.toHaveClass(/awake/, { timeout: 4000 });
  await page.getByRole("button", { name: "由此進入" }).click();
  const map = page.locator(".campusMap"),
    logo = page.getByRole("button", { name: "napmap 主地圖" });
  await page.waitForTimeout(300);
  const first = await map.getAttribute("viewBox");
  // Moved, zoomed and something selected: one tap undoes it all.
  await page.getByRole("button", { name: "放大" }).click();
  await page.locator('[data-place="lake"]').focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".pickCard h2")).toHaveText("成功湖");
  await logo.click();
  await expect(page.locator(".pickCard h2")).not.toHaveText("成功湖");
  await expect(map).toHaveAttribute("viewBox", first);
  // From inside a building it opens the campus map, never the intro.
  await page.locator('[data-place="garden"]').focus();
  await page.keyboard.press("Enter");
  await expect(map).toHaveCount(0);
  await logo.click();
  await expect(map).toBeVisible();
  await expect(mark).toHaveCount(0);
});
