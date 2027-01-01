import { test, expect } from "@playwright/test";
import { signIn, openCampus } from "./helpers.js";

test.use({ channel: "chrome", viewport: { width: 390, height: 844 } });

// 14:00 in Taiwan unless a test says otherwise.
async function start(page, profile, time = "2026-12-15T06:00:00Z") {
  await page.clock.install({ time: new Date(time) });
  if (profile) await signIn(page, profile);
  await page.goto("http://127.0.0.1:5173");
  await openCampus(page);
}
const place = (page, id) => page.locator(`[data-place="${id}"]`);

test("asks for animal, faculty and needs once", async ({ page }) => {
  await start(page);
  const popup = page.locator(".onboarding");
  await expect(popup.locator(".animals button")).toHaveCount(5);
  await expect(popup.locator(".stepNext")).toBeDisabled();
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await expect(popup).toBeVisible();
  await popup.getByRole("button", { name: "地瓜鳥" }).click();
  await popup.locator(".stepNext").click();
  await expect(popup.locator(".stepNext")).toBeDisabled();
  await popup.getByRole("button", { name: "管理學院" }).click();
  await popup.locator(".stepNext").click();
  await expect(popup.locator(".need output")).toHaveText(Array(5).fill("不限"));
  await popup.getByLabel("溫度").fill("23");
  await popup.getByLabel("噪音").fill("0");
  await popup.getByLabel("隱私程度").fill("2");
  await popup.getByLabel("睡多久").fill("30");
  await popup.getByLabel("通常幾點睡").fill("13.5");
  await expect(popup.locator(".need output")).toHaveText([
    "23 °C", "低", "高", "30 分鐘", "13:30",
  ]);
  await popup.getByRole("button", { name: "清除隱私程度" }).click();
  await popup.locator(".stepNext").click();
  await expect(popup.locator(".stepNext")).toBeDisabled();
  await popup.getByRole("button", { name: "不分享" }).click();
  await popup.locator(".stepNext").click();
  await expect(popup).toHaveCount(0);
  await expect(page.locator(".pickCard")).toContainText("最適合你");
  expect(
    await page.evaluate(() => JSON.parse(localStorage["napmap-profile"])),
  ).toEqual({
    animal: "heron",
    faculty: "management",
    icid: null,
    needs: { temp: 23, noise: 0, minutes: 30, at: 13.5 },
  });
  await page.reload();
  await openCampus(page);
  await expect(page.locator(".restPanel")).toBeVisible();
  await expect(popup).toHaveCount(0);
});

test("other faculties are closed, shared places are open", async ({ page }) => {
  await start(page, { faculty: "management", icid: null });
  await place(page, "science").click();
  await expect(page.locator(".notYours")).toContainText("理學院");
  await expect(page.locator(".campusMap")).toBeVisible();
  await expect(place(page, "management")).not.toHaveClass(/locked/);
  for (const id of ["library", "knowledge", "future", "activity", "garden", "lake", "kf-sports", "tc-sports"])
    await expect(place(page, id)).not.toHaveClass(/locked/);
  await expect(page.locator(".place.locked")).toHaveCount(10);
  await place(page, "garden").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("h1")).toHaveText("榕園");
  await expect(page.locator(".tabs")).toHaveCount(0);
});

test("a tapped place shows its details", async ({ page }) => {
  await start(page, {});
  await place(page, "lake").click();
  await expect(page.locator(".pickCard h2")).toHaveText("成功湖");
  await expect(page.locator(".noPlan")).toBeVisible();
  await page.getByRole("button", { name: "回到推薦" }).click();
  await expect(page.locator(".pickCard")).not.toContainText("成功湖");
});

test("Planning & Design and the garden open their interior", async ({ page }) => {
  await start(page, {});
  for (const [id, title] of [["pd", "規劃設計大樓"], ["garden", "榕園"]]) {
    await place(page, id).focus();
    await page.keyboard.press("Enter");
    if (id === "pd") await page.getByRole("button", {name:"看樓層圖"}).click();
    // One headline, no zoom buttons, and the plan spans the screen.
    await expect(page.getByText(title, { exact: true })).toHaveCount(1);
    await expect(page.locator(".zoom")).toHaveCount(0);
    expect((await page.locator(".scene").boundingBox()).width).toBe(390);
    await expect(page.locator(".scene")).toBeVisible();
    // Each place only switches between its own floors.
    await expect(page.locator(".tabs button")).toHaveText(
      id === "pd" ? ["6F", "5F", "1F"] : [],
    );
    if (id === "garden") {
      const plan = await page.locator(".plan").boundingBox();
      expect(plan.width / plan.height).toBeCloseTo(800 / 520, 1);
    }
    await page.getByRole("button", { name: "校園地圖" }).click();
  }
});

test("the menu changes each choice and shows safety info", async ({ page }) => {
  await start(page, {});
  const row = async (name) => {
    await page.getByRole("button", { name: "我的選單" }).click();
    await page.locator(".menuPanel button").filter({ hasText: name }).click();
  };
  const save = () => page.getByRole("button", { name: "儲存" }).click();
  await row("頭像");
  await page.getByRole("button", { name: "狗" }).click();
  await page.getByLabel("取個名字").fill(" 麻糬 ");
  await save();
  await page.getByRole("button", { name: "我的選單" }).click();
  await expect(page.locator(".menuPanel")).toContainText("麻糬 · 狗");
  await page.keyboard.press("Escape");
  await row("休息需求");
  await page.getByLabel("溫度").fill("22");
  await save();
  await row("學院");
  await page.locator(".onboarding").getByRole("button", { name: "醫學院" }).click();
  await save();
  await expect(place(page, "medicine")).not.toHaveClass(/locked/);
  await expect(place(page, "pd")).toHaveClass(/locked/);
  await page.getByRole("button", { name: "我的選單" }).click();
  await expect(page.locator(".menuPanel")).toContainText("已設定 1 項");
  const face = page.locator(".meButton .avatar");
  await expect(face).toHaveClass(/awake/);
  await page.keyboard.press("Escape");
  await expect(page.locator(".menuPanel")).toHaveCount(0);
  await expect(face).not.toHaveClass(/awake/);
  await row("安全資訊");
  await expect(page.locator("dialog a").first()).toHaveAttribute("href", "tel:119");
  await page.getByLabel("Close").click();
  await expect(page.locator("dialog")).toHaveCount(0);
});

test("suggestions follow needs and opening times", async ({ page }) => {
  await start(page, {
    faculty: "other",
    needs: { temp: 28, noise: 2, privacy: 0, minutes: 15 },
  });
  await expect(page.locator(".pickCard")).toContainText("符合你的所有需求");
  await expect(page.locator(".pickCard h2")).not.toHaveText("總圖書館");
});

test("late at night only places that stay open are suggested", async ({
  page,
}) => {
  await start(
    page,
    { faculty: "medicine", needs: { noise: 0, minutes: 60 } },
    "2026-12-15T15:00:00Z",
  );
  await expect(page.locator(".pickCard h2")).toHaveText("新K館 KnowLEDGE");
  await expect(place(page, "library")).toHaveClass(/none/);
});

test("uses the location and prefers close places", async ({ page, context }) => {
  await context.grantPermissions(["geolocation"]);
  await context.setGeolocation({ latitude: 23.0004, longitude: 120.2162 });
  await start(page, { faculty: "other" });
  await expect(page.locator(".me")).toHaveCount(1);
  await expect(page.locator(".pickCard h2")).toHaveText("榕園");
  await page.getByRole("button", { name: "看樓層圖" }).click();
  await expect(page.locator("h1")).toHaveText("榕園");
  await page.getByRole("button", { name: "校園地圖" }).click();
  await expect(page.locator(".campusMap")).toBeVisible();
});

test("stays usable off campus and without permission", async ({
  page,
  context,
}) => {
  await start(page, {});
  await expect(page.getByRole("status")).toContainText("未開啟定位");
  await context.grantPermissions(["geolocation"]);
  await context.setGeolocation({ latitude: 23.05, longitude: 120.2162 });
  await page.getByRole("button", { name: "顯示我的位置" }).click();
  await expect(page.getByRole("status")).toContainText("公里");
  await expect(page.locator(".me")).toHaveCount(0);
});

test("opens zoomed in and can be dragged and zoomed", async ({ page }) => {
  await start(page, {});
  const map = page.locator(".campusMap");
  const box = async () =>
    (await map.getAttribute("viewBox")).split(" ").map(Number);
  const first = await box();
  expect(first[2]).toBeLessThan(520);
  // Dragging from a pin moves the map without opening the place.
  const pin = await page.locator(".place.best .pinDot").boundingBox();
  await page.mouse.move(pin.x + 10, pin.y + 10);
  await page.mouse.down();
  await page.mouse.move(pin.x + 10, pin.y - 90, { steps: 5 });
  await page.mouse.up();
  await expect(map).toBeVisible();
  expect((await box())[1]).toBeGreaterThan(first[1]);
  await page.getByRole("button", { name: "縮小" }).click();
  expect((await box())[2]).toBeGreaterThan(first[2]);
  expect(await page.evaluate(() => document.body.scrollWidth)).toBe(390);
});

test("a space can be suggested by placing a pin on the map", async ({ page }) => {
  await start(page, {});
  await page.getByRole("button", { name: "我的選單" }).click();
  await page.locator(".menuPanel button").filter({ hasText: "推薦空間" }).click();
  await expect(page.locator(".newPin")).toBeVisible();
  const map = page.locator(".campusMap"),
    b = await map.boundingBox();
  // Tapping a spot brings it under the pin; off campus can't be chosen.
  const pin = await page.locator(".newPin ellipse").boundingBox(),
    level = pin.y + pin.height / 2;
  for (let i = 0; i < 6; i++) await page.mouse.click(b.x + 5, level);
  await expect(page.getByRole("button", { name: "就是這裡" })).toBeDisabled();
  for (let i = 0; i < 2; i++) await page.mouse.click(b.x + 330, level);
  await expect(page.locator(".placing")).toContainText("光復校區");
  await page.getByRole("button", { name: "就是這裡" }).click();
  await page.getByLabel("這個地方叫什麼？").fill("三樓窗邊");
  await page.getByLabel("為什麼適合休息？").fill("下午很安靜");
  await page.getByRole("button", { name: "推薦這個空間" }).click();
  await expect(page.locator(".newPin")).toHaveCount(0);
  await expect(page.locator(".pickCard")).toContainText("三樓窗邊");
  await expect(page.locator(".place.idea")).toHaveCount(1);
  await page.reload();
  await openCampus(page);
  await page.locator(".place.idea").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".pickCard")).toContainText("下午很安靜");
  await page.getByRole("button", { name: "移除推薦" }).click();
  await expect(page.locator(".place.idea")).toHaveCount(0);
});

test("holding a spot on the map starts a suggestion there", async ({ page }) => {
  await start(page, {});
  const b = await page.locator(".campusMap").boundingBox();
  await page.mouse.move(b.x + 200, b.y + 250);
  await page.mouse.down();
  await page.clock.runFor(700);
  await page.mouse.up();
  await expect(page.locator(".newPin")).toBeVisible();
  await page.getByRole("button", { name: "取消" }).click();
  await expect(page.locator(".newPin")).toHaveCount(0);
  // Dragging is not holding.
  await page.mouse.move(b.x + 200, b.y + 250);
  await page.mouse.down();
  await page.mouse.move(b.x + 160, b.y + 200, { steps: 4 });
  await page.clock.runFor(700);
  await page.mouse.up();
  await expect(page.locator(".newPin")).toHaveCount(0);
});

test("the avatar on the map is awake and sleeps only while resting", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["geolocation"]);
  await context.setGeolocation({ latitude: 23.0004, longitude: 120.2162 });
  await start(page, {});
  const face = page.locator(".me .avatar");
  await expect(face).toHaveClass(/alive/);
  await place(page, "garden").focus();
  await page.keyboard.press("Enter");
  await page.locator(".pin").first().click();
  await page.getByRole("button", { name: "設定休息計時器" }).click();
  await page.locator('[name="minutes"]').fill("1");
  await page.getByRole("button", { name: "開始計時" }).click();
  await page.getByLabel("Close").click();
  await page.getByRole("button", { name: "校園地圖" }).click();
  await expect(face).toHaveCount(1);
  await expect(face).not.toHaveClass(/awake/);
  await page.clock.fastForward("01:01");
  await expect(face).toHaveClass(/alive/);
});
