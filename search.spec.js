import { test, expect } from "@playwright/test";
import { signIn, openCampus } from "./helpers.js";

// Search and strolling animals on the campus map, and the simplified plans.
test.use({
  channel: "chrome",
  viewport: { width: 390, height: 844 },
  launchOptions: { args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] },
});
async function start(page, profile = {}) {
  await page.clock.install({ time: new Date("2026-12-15T06:00:00Z") });
  await signIn(page, profile);
  await page.goto("http://127.0.0.1:5173");
  await openCampus(page);
  await expect(page.locator(".stage.campus.ready canvas")).toBeVisible({ timeout: 20000 });
}
const bar = (page) => page.getByRole("combobox");
const options = (page) => page.getByRole("option");
const inView = async (page, pin) => {
  await page.waitForTimeout(1300);
  const p = await pin.boundingBox(),
    panel = await page.locator(".restPanel").boundingBox(),
    message = await page.locator(".where").boundingBox();
  expect(p.y).toBeGreaterThan(message.y + message.height);
  expect(p.y + p.height).toBeLessThan(panel.y);
  expect(Math.abs(p.x + p.width / 2 - 195)).toBeLessThan(90);
};

test("finds places in both languages, by part of a name or abbreviation", async ({ page }) => {
  await start(page);
  for (const [typed, first] of [
    ["圖書", "總圖書館"], ["libr", "總圖書館"], ["總圖", "總圖書館"], ["K館", "新K館 KnowLEDGE"],
    ["icid", "規劃設計大樓"], ["5152", "規劃設計大樓"], ["rongyuan", "榕園"], ["lake", "成功湖"],
    ["mathem", "數學系館"], ["化工", "化學工程系館"], ["C-Hub", "成大創意基地"], ["CSIE", "資訊工程系館"],
    ["台文", "台文講堂"], ["臺文", "台文講堂"], ["光復校區", "光復校區"], ["hospital", "成大醫院"],
  ]) {
    await bar(page).fill(typed);
    await expect(options(page).first(), typed).toContainText(first);
  }
  await bar(page).fill("qqqq");
  await expect(page.locator(".mapSearch .nothing")).toBeVisible();
  await page.getByRole("button", { name: "清除搜尋" }).click();
  await expect(bar(page)).toHaveValue("");
  await expect(page.locator("#searchResults")).toHaveCount(0);
});

test("goes to an open place and on to its floor plan", async ({ page }) => {
  await start(page);
  await bar(page).fill("規劃");
  await options(page).first().click();
  const pin = page.locator('[data-place="pd"]');
  await expect(pin).toHaveClass(/best/);
  await expect(page.locator(".pickCard h2")).toHaveText("規劃設計大樓");
  await inView(page, pin.locator(".pinDot"));
  await page.getByRole("button", { name: "看樓層圖" }).click();
  await expect(page.locator(".floorView h1")).toHaveText("規劃設計大樓");
});

test("shows closed places with their real status", async ({ page }) => {
  await start(page, { faculty: "design" });
  await bar(page).fill("management");
  await expect(options(page).first()).toHaveClass(/locked/);
  await page.keyboard.press("Enter");
  const pin = page.locator('[data-place="management"]');
  await expect(pin).toHaveClass(/locked/);
  await expect(pin).toHaveClass(/found/);
  await expect(page.locator(".pickCard")).toContainText("不是你的學院");
  await expect(page.locator(".place.best")).toHaveCount(0);
  await inView(page, pin.locator(".pinDot"));
  // Closing the card ends the search and brings the suggestion back.
  await page.getByRole("button", { name: "回到推薦" }).click();
  await expect(bar(page)).toHaveValue("");
  await expect(page.locator(".place.best")).toHaveCount(1);
});

test("finds a building without resting places; another pin ends the search", async ({ page }) => {
  await start(page);
  await bar(page).fill("物理系一");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Enter");
  await expect(page.locator(".place.best .placeName")).toHaveText("物理系一館");
  await expect(page.locator(".pickCard")).toContainText("尚未收錄");
  await inView(page, page.locator(".place.best .pinDot"));
  await page.locator('[data-place="library"]').focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".pickCard h2")).toHaveText("總圖書館");
  await expect(bar(page)).toHaveValue("");
});

test("animals keep to clear paths, away from pins, names and buttons", async ({ page }) => {
  test.setTimeout(120000);
  await start(page);
  const look = () => page.evaluate(() => document.querySelector(".strollers canvas").look());
  await expect(page.locator(".stage.strollers.ready canvas")).toBeVisible({ timeout: 20000 });
  expect((await look()).nodes).toBeGreaterThan(1000);
  const before = {};
  let moved = 0, most = 0;
  for (const step of ["", "放大", "放大", "縮小", "縮小", "縮小"]) {
    if (step) await page.getByRole("button", { name: step }).click();
    await page.waitForTimeout(3500);
    for (let i = 0; i < 4; i++) {
      await page.waitForTimeout(700);
      const { herd, hits } = await page.evaluate(() => {
        const canvas = document.querySelector(".strollers canvas"), home = canvas.getBoundingClientRect(), { herd } = canvas.look();
        const hits = [];
        for (const el of document.querySelectorAll(".pinDot, .placeName, .mapControls, .restPanel, .mapSearch, .where")) {
          const b = el.getBoundingClientRect();
          for (const a of herd) {
            const x = a.sx + home.left, y = a.sy + home.top, half = a.size * 0.3;
            if (x + half > b.left && x - half < b.right && y > b.top && y - a.size * 0.9 < b.bottom) hits.push(a.kind + " on " + (el.className.baseVal ?? el.className));
          }
        }
        return { herd, hits };
      });
      expect(hits).toEqual([]);
      expect(herd.length).toBeLessThanOrEqual(5);
      most = Math.max(most, herd.length);
      for (const a of herd) {
        expect(a.clear, a.kind).toBeGreaterThan(1);
        expect(a.size).toBeLessThan(40);
        if (before[a.kind] && Math.hypot(a.x - before[a.kind].x, a.y - before[a.kind].y) > 0.3) moved++;
        before[a.kind] = a;
      }
    }
  }
  expect(most).toBeGreaterThanOrEqual(3);
  expect(moved).toBeGreaterThan(5);
});

test("animals leave taps to the map and stay off the floor plans", async ({ page }) => {
  await start(page);
  await expect(page.locator(".stage.strollers.ready")).toHaveCount(1, { timeout: 20000 });
  expect(await page.locator(".strollers").evaluate((el) => getComputedStyle(el).pointerEvents)).toBe("none");
  await page.locator('[data-place="pd"]').focus();
  await page.keyboard.press("Enter");
  await page.getByRole("button", {name:"看樓層圖"}).click();
  await expect(page.locator(".floorView")).toBeVisible();
  await expect(page.locator(".strollers")).toHaveCount(0);
});

test("floor plans have symbols and rooms, but no chairs or figures", async ({ page }) => {
  await start(page);
  await page.locator('[data-place="pd"]').focus();
  await page.keyboard.press("Enter");
  await page.getByRole("button", {name:"看樓層圖"}).click();
  for (const [floor, stairs, pins] of [["5F", 2, 6], ["6F", 3, 1], ["1F", 2, 2]]) {
    await page.getByRole("button", { name: floor }).click();
    await expect(page.locator(".pin")).toHaveCount(pins);
    await expect(page.locator(".planIcon.wc")).toHaveCount(1);
    await expect(page.locator(".planIcon.stairs")).toHaveCount(stairs);
    await expect(page.locator(".plan svg text").filter({ hasText: /WC|樓梯/ })).toHaveCount(0);
  }
  await expect(page.locator('.plan rect[width="41"]')).toHaveCount(0);
  await expect(page.locator(".floorView")).not.toContainText("小人");
});
