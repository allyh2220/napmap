import { test, expect } from "@playwright/test";
test.use({ channel: "chrome" });
for (const width of [390, 1200])
  test("journey " + width, async ({ page: p }, info) => {
    p.on("pageerror", (e) => console.log(e.message));
    p.setDefaultTimeout(2200);
    await p.setViewportSize({ width, height: 850 });
    await p.clock.install({ time: new Date("2026-12-15T06:00:00Z") });
    await p.goto(process.env.NAP_URL || "http://127.0.0.1:5173");
    const click = (x) => p.getByText(x, { exact: true }).first().click();
    await click("由此進入");
    await click("探索校園 →");
    await p.waitForTimeout(300);
    await p.screenshot({ path: info.outputPath("atlas.png") });
    await p.locator(".beacon").first().click();
    await p.locator(".pin").filter({ hasText: "5154" }).click();
    await click("開始休息");
    await click("開始計時");
    await click("← 校園地圖");
    await expect(p.locator(".running")).toBeVisible();
    await p.locator(".navActions button").last().click();
    await p.locator(".journey button").last().click();
    await expect(p.locator(".paper")).toContainText("15");
    await p.pdf({ path: info.outputPath("term.pdf") });
    await p.reload();
    await click("由此進入");
    await expect(p.locator("dialog")).toHaveCount(0);
  });
