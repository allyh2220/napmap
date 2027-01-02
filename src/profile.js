import { storage } from "./demo.js";
// The student's own settings: animal, faculty and nap needs.
// Kept on this device only.
const key = "napmap-profile";
export const readProfile = () => {
  try {
    const p = JSON.parse(storage.getItem(key));
    // Needs were once stored as words ("cool"); only numbers count now.
    return (
      p && {
        ...p,
        needs: Object.fromEntries(
          Object.entries(p.needs || {}).filter(([, v]) => typeof v === "number"),
        ),
      }
    );
  } catch {
    return null;
  }
};
export const saveProfile = (p) => {
  try {
    storage.setItem(key, JSON.stringify(p));
  } catch {
    // Private mode: the choice lasts until the page closes.
  }
};

export const faculties = [
  { id: "design", name: ["規劃與設計學院", "Planning & Design"] },
  { id: "arts", name: ["文學院", "Liberal Arts"] },
  { id: "science", name: ["理學院", "Sciences"] },
  { id: "engineering", name: ["工學院", "Engineering"] },
  { id: "eecs", name: ["電機資訊學院", "Electrical Eng. & Computer Science"] },
  { id: "management", name: ["管理學院", "Management"] },
  { id: "medicine", name: ["醫學院", "Medicine"] },
  { id: "social", name: ["社會科學院", "Social Sciences"] },
  { id: "bio", name: ["生物科學與科技學院", "Bioscience & Biotechnology"] },
  { id: "computing", name: ["敏求智慧運算學院", "Computing (Miin Wu School)"] },
  { id: "semiconductor", name: ["智慧半導體及永續製造學院", "Semiconductor & Sustainable Manufacturing"] },
  { id: "other", name: ["其他／不確定", "Other or not sure"] },
];

// Each need is a slider. `start` is where the slider rests until it is used.
export const sliders = {
  temp: { min: 18, max: 30, step: 1, start: 24 },
  noise: { min: 0, max: 2, step: 1, start: 1 },
  privacy: { min: 0, max: 2, step: 1, start: 1 },
  minutes: { min: 10, max: 120, step: 5, start: 20 },
  at: { min: 0, max: 23.5, step: 0.5, start: 12.5 },
};
const isOpen = (s, h, m) => h >= s.open && h + m / 60 <= s.close;
export const napLength = (needs) => needs?.minutes || 15;

// Compares one space with the student's needs. Each answer counts 0 to 1.
export function compare(s, needs = {}) {
  const parts = {};
  // Within 1 °C is a match; 6 °C away counts nothing.
  if (needs.temp != null)
    parts.temp = Math.min(1, Math.max(0, 1 - (Math.abs(s.temp - needs.temp) - 1) / 5));
  if (needs.noise != null) parts.noise = 1 - Math.max(0, s.noise - needs.noise) / 2;
  if (needs.privacy != null) parts.privacy = 1 - Math.max(0, needs.privacy - s.privacy) / 2;
  if (needs.at != null)
    parts.at = Number(isOpen(s, needs.at, Math.min(60, napLength(needs))));
  const all = Object.values(parts);
  return { parts, sum: all.reduce((a, b) => a + b, 0), met: all.filter((n) => n === 1).length, of: all.length };
}
// Distance costs one full answer per 500 m, so a close match beats a far one.
export const value = (match, away) => match.sum - (away == null ? 0 : away / 500);
