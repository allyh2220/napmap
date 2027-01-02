// Each presentation starts fresh without modifying the regular local profile.
export const demo = typeof window !== "undefined" &&
  new URLSearchParams(window.location.search).get("demo") === "1";
const temporary = new Map();
export const storage = {
  getItem: key => demo ? temporary.get(key) ?? null : localStorage.getItem(key),
  setItem: (key, value) => demo ? temporary.set(key, value) : localStorage.setItem(key, value),
};
