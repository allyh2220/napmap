// Shared by the browser tests.
// Skips the first-use questions by saving a profile before the app loads.
export const student = {
  animal: "cat",
  faculty: "design",
  icid: true,
  needs: {},
};
export const signIn = (page, part = {}) =>
  page.addInitScript(
    (p) =>
      localStorage.getItem("napmap-profile") ||
      localStorage.setItem("napmap-profile", JSON.stringify(p)),
    { ...student, ...part },
  );
export const openCampus = (page) =>
  page.getByRole("button", { name: "由此進入" }).click();
// Intro → campus map → Planning & Design building.
export async function openBuilding(page) {
  await openCampus(page);
  await page.locator('[data-place="pd"]').focus();
  await page.keyboard.press("Enter");
  await page.getByRole("button", {name:"看樓層圖"}).click();
}
