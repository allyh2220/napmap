// Made-up entries that show what a full report looks like. They are created
// on the fly, always the same, and never mixed with counted entries.
import { hourOf } from "./usage.js";
const weights = {
  library: 22, future: 13, activity: 11, medicine: 8, "a004-open": 4, "a004-6.5": 2, "a004-5117": 1.6,
  "a004-5118": 1.4, "a004-5153": 1.1, "a004-5157": 0.9, "a004-5152": 0.8, "a004-5156": 0.8, "a004-5155": 0.7,
  management: 6, electrical: 5, computer: 5, social: 4, knowledge: 4, mechanical: 4, arts: 3.5, civil: 3.5,
  bio: 3, science: 2.5, lake: 1.5, "kf-sports": 0.8, "tc-sports": 0.8, "hr-07": 0.7, "banyan-bench": 0.15,
};
const chilly = { computer: 0.44, medicine: 0.4, library: 0.27, management: 0.3, electrical: 0.28, "hr-07": 0.02, lake: 0.02, "kf-sports": 0.02, "tc-sports": 0.02 };
const day = 86400000,
  first = Date.UTC(2026, 8, 7) - 8 * 3600000;
export function sampleEntries() {
  let seed = 7;
  const random = () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
  const pick = (table) => {
    const all = Object.entries(table);
    let r = random() * all.reduce((n, [, w]) => n + w, 0);
    return all.find(([, w]) => (r -= w) < 0)?.[0] ?? all[0][0];
  };
  const list = [];
  for (let d = 0; d < 110; d++) {
    const weekend = [5, 6].includes(d % 7);
    const visits = Math.round((weekend ? 4 : 17) * (0.85 + d / 250) + random() * 5);
    for (let i = 0; i < visits; i++) {
      const space = pick(weights);
      const hour = +pick({ 8: 2, 9: 3, 10: 4, 11: 6, 12: 18, 13: 15, 14: 11, 15: 9, 16: 7, 17: 7, 18: 6, 19: 6, 20: 4, 21: 3 });
      const at = hourOf(first + d * day + hour * 3600000);
      const add = (kind, detail) => list.push({ kind, at, ...detail });
      add("view", { space });
      if (random() < 0.5) add("view", { space: pick(weights) });
      add("arrive", { space });
      if (random() < 0.55) add("timer", { space, minutes: +pick({ 15: 5, 20: 4, 30: 3, 45: 1 }) });
      if (random() < 0.8) add("leave", { space, minutes: +pick({ 10: 2, 15: 5, 20: 6, 25: 4, 30: 4, 45: 2, 60: 1 }) });
      if (random() < 0.35) {
        const cold = chilly[space] ?? 0.2,
          outside = cold < 0.05;
        add("feedback", { space, score: +pick({ 2: 1, 3: 4, 4: 9, 5: 6 }), feel: +pick({ 1: cold, 2: outside ? 0.65 : 0.92 - cold, 3: outside ? 0.33 : 0.08 }) });
      }
      if (random() < 0.7)
        add("search", random() < 0.28 ? { missing: [pick({ space: 5, privacy: 8, noise: 3, temp: 4, at: 2, mix: 2 })].filter((k) => k !== "mix") } : {});
      if (random() < 0.03) add("safety", { campus: pick({ KF: 5, CK: 4, SL: 2, TC: 2, CH: 1 }) });
      if (random() < 0.02) add("idea", { campus: pick({ KF: 4, CK: 3, TN: 5, SL: 2, TC: 2 }) });
    }
  }
  return list;
}
