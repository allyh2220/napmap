import { test, expect } from "@playwright/test";
import { openCampus } from "./helpers.js";

test.use({ channel: "chrome", isMobile: true, hasTouch: true });

for (const [width, height] of [[320, 480], [390, 645], [430, 820], [740, 350]]) {
  test(`mobile onboarding ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("http://127.0.0.1:5173");
    await openCampus(page);
    const body = page.locator(".stepBody");
    const next = page.locator(".stepNext");
    await expect(body).toBeVisible();
    expect((await body.boundingBox()).height).toBeGreaterThan(150);
    expect(await body.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    await expect(next).toBeInViewport({ ratio: 1 });
    await page.locator(".animals button").last().tap();
    await expect(next).toBeEnabled();
    await next.tap();
    await expect(page.locator(".faculties")).toBeVisible();
    await expect(next).toBeInViewport({ ratio: 1 });
  });
}
