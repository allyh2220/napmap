import { test, expect } from "@playwright/test";
test.use({ channel: "chrome" });
for (const width of [1366, 888, 390])
  test("demo " + width, async ({ page: p }) => {
    p.setDefaultTimeout(3000);
    await p.setViewportSize({ width, height: width === 888 ? 748 : 850 });
    await p.clock.install({ time: new Date("2026-12-15T06:00:00Z") });
    await p.goto("http://127.0.0.1:5173");
    await p.getByText("由此進入").click();
    await p.getByText("確認進入").click();
    const click = (name) =>
      p.getByRole("button", { name, exact: true }).click();
    const close = () => click("Close");
    await expect(p.locator(".brand")).toContainText("napmap");
    await p.screenshot({
      animations: "disabled",
      path: test.info().outputPath("entry.png"),
    });
    await click("外系學生");
    await expect(p.getByText("6.5 樓研究室")).toHaveCount(0);
    await click("返回身分選擇");
    await click("創產所學生");
    await p.getByText(/開放空間、研討室/).click();
    await expect(p.locator(".pin.pending")).toHaveCount(0);
    await click("6F");
    await expect(p.locator("article")).toHaveCount(0);
    await click("6.5F");
    await expect(p.locator("dialog")).toContainText("8 / 10");
    await p.screenshot({
      animations: "disabled",
      path: test.info().outputPath("detail.png"),
    });
    await expect(p.locator("article")).toContainText("6.5 樓研究室");
    await close();
    await click("5F");
    await click("5154 Open Space");
    await click("回報狀況");
    await p.locator("[name=free]").fill("2");
    await click("儲存模擬回報");
    await close();
    await click("智慧推薦");
    await p.locator("[name=need]").selectOption("study");
    await click("尋找休憩空間");
    await expect(p.locator(".match")).toHaveCount(3);
    await expect(p.locator(".match").first()).toContainText("5156");
    await click("調整需求");
    await expect(p.locator("[name=destination]")).toHaveValue("5");
    await p.locator("[name=private]").check();
    await click("尋找休憩空間");
    await expect(p.locator(".match").first()).toContainText("5157");
    await expect(p.locator(".match").first()).toContainText("4 / 10");
    await close();
    await click("1F");
    await expect(p.locator(".pin")).toHaveCount(2);
    await expect(p.getByRole("button", { name: "2F" })).toHaveCount(0);
    await p.locator(".pin").filter({ hasText: "5118" }).click();
    await close();
    await p.getByLabel("Time", { exact: true }).fill("08:39");
    await p.locator(".pin").filter({ hasText: "5118" }).click();
    await expect(p.locator("article")).toContainText("08:40");
    await close();
    await p.getByLabel("Time", { exact: true }).fill("08:40");
    await p.locator(".pin").filter({ hasText: "5118" }).click();
    await expect(p.locator("article")).toContainText("離場");
    await close();
    await p.getByLabel("Time", { exact: true }).fill("10:00");
    await p.locator(".pin").filter({ hasText: "5118" }).click();
    await expect(p.locator("article")).toContainText("上課中");
    await close();
    await p.getByLabel("Time", { exact: true }).fill("12:00");
    await expect(p.locator(".reserved.pin")).toHaveCount(0);
    expect(await p.evaluate(() => document.body.scrollWidth)).toBe(width);
    await p.screenshot({
      animations: "disabled",
      path: test.info().outputPath("rest") + width + ".png",
      fullPage: true,
    });
    await p.getByLabel("Role").selectOption("other");
    await expect(p.locator(".pin")).toHaveCount(2);
    await click("1F");

    await click("新增空間");
    await p.locator("[name=name]").fill("測試座位");
    await click("儲存模擬回報");
    await click("回報狀況");
    await p.locator("[name=free]").fill("1");
    await click("儲存模擬回報");
    await p.reload();
    await p.getByText("由此進入").click();
    await p.getByText("確認進入").click();
    await click("外系學生");
    await p.getByText(/5117、5118/).click();
    await click("測試座位");
    await expect(p.locator("article")).toContainText("1 / 10");
    await click("開始休息");
    await click("開始計時");
    await click("結束計時");
    await click("使用統計");
    await expect(p.locator("dialog")).toContainText("1 / 2");
    await close();
    await click("智慧推薦");
    await p.locator("[name=env]").selectOption("out");
    await click("尋找休憩空間");
    await p.locator(".match").first().click();
    await expect(p.locator("aside")).toHaveCount(0);
    await close();
    await p.getByLabel("Time", { exact: true }).fill("17:59");
    await expect(p.locator(".night")).toHaveCount(0);
    await p.getByLabel("Time", { exact: true }).fill("18:00");
    await expect(p.locator(".night")).toContainText("注意自身安全");
    await click("榕園樹蔭");
    await expect(p.locator("aside")).toHaveText(
      "榕園 18:00 後請注意自身安全，建議結伴同行。",
    );
    await click("回報狀況");
    await p.getByRole("checkbox").check();
    await p.locator("textarea").fill("路燈");
    await click("儲存模擬回報");
    await close();
    await click("EN");
    await click("Banyan shade");
    await expect(p.locator("aside")).toContainText("Unverified");
  });
test("other location, recommendation, attendance and optional survey", async ({
  page: p,
}) => {
  p.setDefaultTimeout(4000);
  await p.setViewportSize({ width: 415, height: 748 });

  await p.clock.install({ time: new Date("2026-12-15T06:00:00Z") });
  await p.goto("http://127.0.0.1:5173");
  await p.getByText("由此進入").click();
  await p.getByText("確認進入").click();
  const click = (name) => p.getByRole("button", { name, exact: true }).click();
  await click("創產所學生");
  await p.screenshot({
    path: test.info().outputPath("options.png"),
    animations: "disabled",
  });
  await click("其他位置");
  await p.locator("[name=destination]").selectOption("6");
  await click("尋找休憩空間");
  await expect(p.locator(".match").first()).toContainText("6.5 樓研究室");
  await p.locator(".match").first().click();
  await click("已到現場");
  await click("跳過");
  await p.locator(".pin").click();
  await expect(p.locator("article")).toContainText("約 3 人");
  await click("Close");
  await p.clock.fastForward(901000);
  await expect(p.locator("dialog")).toContainText("你還在現場嗎");
  await p.locator("dialog").getByText("我還在現場", { exact: true }).click();
  await p.locator("[name=count]").fill("4");
  await click("更新人數");
  await p.reload();
  await p.getByText("由此進入").click();
  await p.getByText("確認進入").click();
  await click("創產所學生");
  await p.getByText("6.5 樓研究室", { exact: true }).click();
  await p.locator(".pin").click();
  await expect(p.locator("article")).toContainText("約 4 人");
  await click("Close");
  await click("我已離開");
  await p.getByLabel("4 ★").check();
  await p.locator("[name=feel]").selectOption("2");
  await click("送出回饋");
  await p.locator(".pin").click();
  await expect(p.locator("article")).toContainText("約 3 人");
  await p.locator(".rating").click();
  await expect(p.locator(".reviews")).toContainText("4 ★ · 舒適");
  await click("Close");
  await click("已到現場");
  await click("跳過");
  await click("我已離開");
  await click("跳過");
  await expect(p.locator(".live")).toHaveCount(0);
});
test("English classroom titles and notice", async ({ page: p }) => {
  await p.setViewportSize({ width: 415, height: 748 });
  await p.clock.install({ time: new Date("2026-12-15T06:00:00Z") });
  await p.goto("http://127.0.0.1:5173");
  await p.getByText("由此進入").click();
  await p.getByText("確認進入").click();
  await p.getByText("EN", { exact: true }).click();
  await p.getByText("ICID student", { exact: true }).click();
  await p.getByText("Rooms 5117 & 5118").click();
  await p.getByLabel("Time", { exact: true }).fill("08:40");
  await p.locator(".pin").filter({ hasText: "5118" }).click();
  await expect(p.locator("dialog [role=alert]")).toContainText(
    "Creative Product Design",
  );
  await expect(p.locator(".lesson")).toHaveText([
    /PA-003.*Creative Product Design/,
    /PA-007.*Creative Industries Experience \(I\)/,
  ]);
  expect(
    await p
      .locator("dialog")
      .evaluate((el) => el.scrollWidth <= el.clientWidth),
  ).toBeTruthy();
});
test("brand returns to cover", async ({ page: p }) => {
  await p.setViewportSize({ width: 415, height: 748 });
  await p.clock.install({ time: new Date("2026-12-15T06:00:00Z") });
  await p.goto("http://127.0.0.1:5173");
  await p.getByText("由此進入").click();
  await p.getByText("確認進入").click();
  const role = p.getByText("創產所學生", { exact: true });
  await role.click();
  await p.getByRole("button", { name: /榕園/ }).click();
  await p.locator(".brand svg").click();
  await p.getByText("由此進入").click();
  await p.getByText("確認進入").click();
  await role.click();
  await p.getByRole("button", { name: "napmap 回到首頁" }).press("Enter");
  await expect(p.getByText("由此進入")).toBeVisible();
});
test.describe("Taiwan time", () => {
  test.use({ timezoneId: "America/New_York" });
  test("midnight rollover and manual override", async ({ page: p }) => {
    await p.clock.install({ time: new Date("2026-12-15T15:59:30Z") });
    await p.setViewportSize({ width: 415, height: 748 });
    await p.goto("http://127.0.0.1:5173");
    await p.getByText("由此進入").click();
    await p.getByText("確認進入").click();
    await p.getByText("創產所學生", { exact: true }).click();
    await p.getByRole("button", { name: /榕園/ }).click();
    const time = p.getByLabel("Time", { exact: true }),
      day = p.getByLabel("Day", { exact: true });
    await expect(time).toHaveValue("23:59");
    await expect(day).toHaveValue("2");
    await expect(p.locator(".night")).toBeVisible();
    await p.clock.fastForward(60000);
    await expect(time).toHaveValue("00:00");
    await expect(day).toHaveValue("3");
    await expect(p.locator(".night")).toHaveCount(0);
    await time.fill("21:30");
    await day.selectOption("5");
    await expect(p.locator(".night")).toBeVisible();
    await p.getByText("回到現在").click();
    await expect(day).toHaveValue("3");
    await expect(time).toHaveValue("00:00");
  });
});
test("5153 Wednesday venue uncertainty and Friday class", async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 415, height: 748 });
  await p.goto("http://127.0.0.1:5173");
  await p.getByText("由此進入").click();
  await p.getByText("確認進入").click();
  await p.getByText("創產所學生", { exact: true }).click();
  await p.getByText(/開放空間、研討室/).click();
  await p.getByLabel("Day", { exact: true }).selectOption("3");
  await p.getByLabel("Time", { exact: true }).fill("09:30");
  const room = p.locator(".pin").filter({ hasText: "5153" });
  await room.click();
  await expect(p.locator(".status")).toContainText("實際教室待確認");
  await expect(p.locator(".room-note")).toContainText("5118");
  await expect(p.locator("dialog [role=alert]")).toHaveCount(0);
  await p.getByLabel("Close", { exact: true }).click();
  await p.getByLabel("Day", { exact: true }).selectOption("5");
  await room.click();
  await expect(p.locator("dialog [role=alert]")).toContainText("PA-011");
});
test("room reviews and helpful votes", async ({ page: p }) => {
  await p.setViewportSize({ width: 415, height: 748 });
  const click = (name) => p.getByRole("button", { name, exact: true }).click();
  const enter = async () => {
    await p.goto("http://127.0.0.1:5173");
    await p.getByText("由此進入").click();
    await p.getByText("確認進入").click();
    await click("創產所學生");
    await p.getByText("6.5 樓研究室", { exact: true }).click();
    await click("6.5F");
    await expect(p.locator(".reviewItem")).toHaveCount(2);
    await p.locator(".rating").click();
  };
  await enter();
  await expect(p.locator(".reviewItem")).toHaveCount(3);
  await click("有幫助 12");
  await expect(p.locator(".helpful").first()).toHaveText("有幫助 13");
  await click("寫評價");
  await click("5 ★");
  await p.locator("[name=comment]").fill("窗邊很舒服");
  await click("儲存評價");
  await expect(p.locator(".reviewItem").first()).toContainText("窗邊很舒服");
  await enter();
  await click("有幫助 13");
  await expect(p.locator(".helpful").first()).toHaveText("有幫助 12");
  await click("最新");
  await expect(p.locator(".reviewItem").first()).toContainText("窗邊很舒服");
  await click("Close");
  await expect(p.locator(".card")).toBeVisible();
});
test("6F office labels", async ({ page: p }) => {
  await p.goto("http://127.0.0.1:5173");
  await p.getByText("由此進入").click();
  await p.getByText("確認進入").click();
  await p.getByText("創產所學生", { exact: true }).click();
  await p.getByText("6.5 樓研究室", { exact: true }).click();
  for (const lang of ["zh", "en"]) {
    if (lang === "en") await p.getByText("EN", { exact: true }).click();
    await expect(
      p
        .locator(".officeLabel")
        .filter({ hasText: lang === "zh" ? "教師研究室" : "Faculty office" }),
    ).toHaveCount(7);
    await expect(p.locator(".officeLabel").first()).toContainText(
      lang === "zh" ? "會議室兼所長室" : "Director",
    );
    for (const width of [415, 888]) {
      await p.setViewportSize({ width, height: 748 });
      expect(
        await p
          .locator(".officeLabel")
          .evaluateAll((ls) =>
            ls.every(
              (l) =>
                l.scrollHeight <= l.clientHeight + 1 &&
                l.scrollWidth <= l.clientWidth + 1,
            ),
          ),
      ).toBe(true);
    }
  }
  await p.locator(".pin").click();
  await expect(p.locator("dialog")).toContainText("6.5F Study Room");
});
test("cat wakes only over its face", async ({ page: p }) => {
  await p.goto("http://127.0.0.1:5173");
  await p.getByText("由此進入").click();
  await p.getByText("確認進入").click();
  const eyes = p.locator(".eyes-awake");
  await expect(eyes).toHaveCSS("opacity", "0");
  await p.locator(".brand svg").hover();
  await expect(eyes).toHaveCSS("opacity", "1");
  await p.locator(".brand").hover({ position: { x: 75, y: 20 } });
  await expect(eyes).toHaveCSS("opacity", "0");
  await expect(p.locator(".eyes-rest")).toHaveCSS("opacity", "1");
});
test("cover to identity and back", async ({ page: p }) => {
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.goto("http://127.0.0.1:5173");
  await expect(p.locator(".choices")).toHaveCount(0);
  for (const width of [415, 888]) {
    await p.setViewportSize({ width, height: 748 });
    await expect(p.locator(".begin")).toBeInViewport({ ratio: 1 });
    await p.screenshot({ path: "previews/cover-" + width + ".png" });
  }
  await p.getByText("由此進入").click();
  await p.getByText("確認進入").click();
  await p.getByLabel("返回校園地圖").click();
  for (const width of [415, 888]) {
    await p.setViewportSize({ width, height: 748 });
    await expect(p.getByText("確認進入")).toBeInViewport({ ratio: 1 });
    await p.screenshot({ path: "previews/campus-" + width + ".png" });
  }
  await p.getByLabel("返回封面").click();
  await p.getByText("EN", { exact: true }).click();
  await p.getByText("Enter napmap").click();
  await p.getByText("Enter building").click();
  await expect(p.getByText("Which student are you?")).toBeVisible();
});

test("quick nap opens a specific room on another floor", async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 390, height: 748 });
  await p.clock.install({ time: new Date("2026-12-15T06:00:00Z") });
  await p.goto("http://127.0.0.1:5173");
  await p.getByText("由此進入").click();
  await p.getByText("確認進入").click();
  await p.getByText("創產所學生", { exact: true }).click();
  await p.getByText(/5117、5118/).click();
  await p.getByText("智慧推薦", { exact: true }).click();
  await expect(p.locator(".quick button")).toHaveCount(4);
  const nap = p.locator(".quick button").first();
  await expect(nap).toContainText("5157", { timeout: 2000 });
  await nap.click();
  await expect(p.locator("article")).toContainText("5157");
});

test("dated room bookings and release", async ({ page: p }) => {
  await p.setViewportSize({ width: 390, height: 748 });
  await p.clock.install({ time: new Date("2026-12-18T05:09:00Z") });
  await p.goto("http://127.0.0.1:5173");
  await p.getByText("由此進入").click();
  await p.getByText("確認進入").click();
  await p.getByText("創產所學生", { exact: true }).click();
  await p.getByText(/開放空間、研討室/).click();
  const date = p.getByLabel("Date", { exact: true }),
    time = p.getByLabel("Time", { exact: true });
  const held = p.locator(".pin.reserved");
  await expect(p.locator(".events")).toHaveCount(0);
  await p.getByText("5154 Open Space", { exact: true }).click();
  await expect(p.locator("dialog .events details")).toHaveCount(2);
  await p.getByLabel("Close", { exact: true }).click();
  await p.getByText("5153", { exact: true }).click();
  await expect(p.locator("dialog .events details")).toHaveCount(1);
  await expect(p.locator("dialog .events")).not.toContainText("提報");
  await p.getByLabel("Close", { exact: true }).click();
  await expect(held).toHaveCount(0);
  await time.fill("13:10");
  await expect(held).toHaveCount(2);
  await held.filter({ hasText: "5154" }).click();
  await expect(p.locator("dialog")).toContainText("活動前 20 分鐘");
  await p.getByLabel("Close", { exact: true }).click();
  await time.fill("14:55");
  await expect(held.filter({ hasText: "5152" })).toHaveCount(1);
  await time.fill("16:00");
  await expect(held).toHaveCount(0);
  await date.fill("2027-01-05");
  await expect(held).toHaveCount(3);
  await date.fill("2027-01-06");
  await time.fill("10:00");
  await expect(held).toHaveCount(3);
  await held.filter({ hasText: "Open Space" }).click();
  await expect(p.locator("dialog")).toContainText("期末展覽");
  await p.getByLabel("Close", { exact: true }).click();
  await time.fill("13:00");
  await expect(held).toHaveCount(0);
  await date.fill("2027-01-13");
  await time.fill("10:00");
  await expect(held).toHaveCount(0);
});
