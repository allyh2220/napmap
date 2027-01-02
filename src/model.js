import { storage } from "./demo.js";
import spaces from "./spaces.json";
export const repository = {
  load: () => {
    const saved = JSON.parse(storage.getItem("hr1"));
    if (!saved) return { spaces, reports: [], sessions: [] };
    return {
      ...saved,
      spaces: [
        ...spaces.filter((a) => !saved.spaces.some((b) => b.id === a.id)),
        ...saved.spaces.map((a) => {
          const seed = spaces.find((b) => b.id === a.id);
          const seats = a.seats ?? Math.max(seed?.seats ?? 10, a.free ?? 0);
          const here = saved.visit?.id === a.id;
          const free =
            a.free ??
            Math.max(
              0,
              seats -
                (a.people ??
                  Math.max(
                    here ? 1 : 0,
                    (seed?.seats ?? 10) - (seed?.free ?? 8) + (here ? 1 : 0),
                  )),
            );
          return seed
            ? {
                ...a,
                seats,
                free,
                ...(a.source === "demo"
                  ? {
                      noise: seed.noise,
                      privacy: seed.privacy,
                      temp: seed.temp,
                    }
                  : {}),
                room: seed.room,
                name: seed.id === "a004-open" ? seed.name : a.name,
                floor: seed.floor,
                x: seed.x,
                y: seed.y,
                classroom: seed.classroom,
              }
            : { ...a, seats, free };
        }),
      ],
    };
  },
  save: (data) => storage.setItem("hr1", JSON.stringify(data)),
};
export const allowed = (s, role) => s.access === "all" || role === "icid";
const withinHours = (s, h, m) =>
  !s.blocked &&
  (s.remaining == null || m <= s.remaining) &&
  h >= s.open &&
  h < s.close &&
  Math.round(h * 60) + m <= s.close * 60;
export const available = (s, h, m = 0) => s.free > 0 && withinHours(s, h, m);
export function rank(list, h, p, unknown = false) {
  const weight = (s) =>
    s.score +
    (s.study ? 1 : 0) +
    ((s.free ?? 0) / Math.max(1, s.seats ?? 10)) * (p.need === "rest" ? 3 : 1) -
    s.noise * (p.need === "nap" ? 2 : 0.5) +
    s.privacy * (p.private ? 3 : p.need === "nap" ? 1 : 0.2) +
    (p.need === "cool" ? -Math.abs(s.temp - 24) : 0) +
    (p.minutes <= 10 && s.floor === p.floor ? 3 : 0);
  return list
    .filter(
      (s) =>
        (unknown
          ? s.free == null && withinHours(s, h, p.minutes)
          : available(s, h, p.minutes)) &&
        (s.reviewIn == null || p.minutes <= s.reviewIn) &&
        (p.need !== "study" || s.study) &&
        (!p.env || (p.env === "in") === !!s.floor),
    )
    .sort((a, b) => weight(b) - weight(a));
}
export async function personalize(list, p) {
  const candidates = list.map(
    ({ id, floor, temp, privacy, noise, score, free }) => ({
      id,
      floor,
      temp,
      privacy,
      noise,
      score,
      free,
    }),
  );
  const res = await fetch("/api/recommend", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ candidates, p }),
    signal: AbortSignal.timeout(9000),
  });
  const { id } = await res.json();
  return list.find((s) => s.id === id);
}
