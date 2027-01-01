import { test, expect } from "@playwright/test";
import { signIn, openCampus } from "./helpers.js";

// The 3D campus map and garden. Software rendering, so it runs anywhere.
test.use({
  channel: "chrome",
  launchOptions: { args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] },
});
async function start(page, size, profile = {}) {
  await page.setViewportSize(size);
  await page.clock.install({ time: new Date("2026-12-15T06:00:00Z") });
  await signIn(page, profile);
  await page.goto("http://127.0.0.1:5173");
  await openCampus(page);
  await expect(page.locator(".stage.ready canvas")).toBeVisible({ timeout: 20000 });
}
const open = ["library", "knowledge", "future", "activity", "lake", "kf-sports", "tc-sports"];

for (const size of [{ width: 390, height: 844 }, { width: 360, height: 800 }]) {
  test("a chosen place stays visible above the panel at " + size.width, async ({ page }) => {
    test.setTimeout(90000);
    await start(page, size);
    for (const id of open) {
      await page.locator(`[data-place="${id}"]`).focus();
      await page.keyboard.press("Enter");
      const pin = page.locator(`[data-place="${id}"]`);
      await expect(pin).toHaveClass(/best/);
      await page.waitForTimeout(1300);
      const p = await pin.locator(".pinDot").boundingBox(),
        name = await pin.locator(".placeName").boundingBox(),
        panel = await page.locator(".restPanel").boundingBox(),
        where = await page.locator(".where").boundingBox();
      expect(p.y, id).toBeGreaterThan(where.y + where.height);
      expect(name.y + name.height, id).toBeLessThan(panel.y);
      expect(p.x, id).toBeGreaterThan(0);
      expect(p.x + p.width, id).toBeLessThan(size.width);
    }
    expect(await page.evaluate(() => document.body.scrollWidth)).toBe(size.width);
  });
}

test("pins never cover each other, at any scale", async ({ page }) => {
  await start(page, { width: 390, height: 844 });
  const plus = page.getByRole("button", { name: "放大" }),
    minus = page.getByRole("button", { name: "縮小" });
  while (await minus.isEnabled()) {
    await minus.click();
    await page.waitForTimeout(500);
  }
  for (let i = 0; i < 6; i++) {
    const pins = await page.locator(".pinDot").evaluateAll((all) =>
      all.map((c) => {
        const b = c.getBoundingClientRect();
        return { x: b.x + b.width / 2, y: b.y + b.height / 2, r: b.width / 2, id: c.closest("[data-place]").dataset.place };
      }),
    );
    for (const [n, a] of pins.entries())
      for (const b of pins.slice(n + 1))
        if (a.r > 9 && b.r > 9)
          expect(Math.hypot(a.x - b.x, a.y - b.y), a.id + "/" + b.id).toBeGreaterThan(a.r + b.r - 5);
    if (!(await plus.isEnabled())) break;
    await plus.click();
    await page.waitForTimeout(500);
  }
});

test("buttons and pins are easy to tap", async ({ page }) => {
  await start(page, { width: 390, height: 844 });
  for (const b of await page.locator(".mapControls button").all()) {
    const { width, height } = await b.boundingBox();
    expect(Math.min(width, height)).toBeGreaterThanOrEqual(44);
  }
  const hit = await page.locator('[data-place="library"] .hit').boundingBox();
  expect(hit.width).toBeGreaterThanOrEqual(42);
});

test("two fingers zoom the map", async ({ page }) => {
  await start(page, { width: 390, height: 844 });
  const wide = async () => +(await page.locator(".campusMap").getAttribute("viewBox")).split(" ")[2];
  const before = await wide();
  await page.evaluate(() => {
    const el = document.querySelector(".campusMap");
    const send = (type, id, x, y, on = window) =>
      on.dispatchEvent(new PointerEvent(type, { pointerId: id, clientX: x, clientY: y, bubbles: true, isPrimary: id === 11 }));
    send("pointerdown", 11, 170, 320, el);
    send("pointerdown", 12, 220, 320, el);
    for (let i = 1; i <= 8; i++) {
      send("pointermove", 11, 170 - i * 6, 320);
      send("pointermove", 12, 220 + i * 6, 320);
    }
    send("pointerup", 11, 122, 320);
    send("pointerup", 12, 268, 320);
  });
  await expect.poll(wide).toBeLessThan(before * 0.6);
});

test("the garden opens in 3D with its pins, without figures or animals", async ({ page }) => {
  await start(page, { width: 390, height: 844 });
  await page.locator('[data-place="garden"]').focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".outside .stage.ready canvas")).toBeVisible({ timeout: 20000 });
  await expect(page.locator(".pin")).toHaveCount(2);
  await expect(page.locator(".walker, .strollers")).toHaveCount(0);
  await page.locator(".pin").filter({ hasText: "樹下長椅" }).click();
  await expect(page.locator("dialog article")).toContainText("樹下長椅");
});

test("without WebGL, a flat map and the drawn garden take over", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    const real = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...rest) {
      return /webgl/.test(kind) ? null : real.call(this, kind, ...rest);
    };
  });
  await signIn(page);
  await page.goto("http://127.0.0.1:5173");
  await openCampus(page);
  await expect(page.locator(".campusMap .block")).toHaveCount(8);
  await page.locator('[data-place="garden"]').focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".plan svg use")).toHaveCount(1);
});
