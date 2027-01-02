import { storage } from "./demo.js";
// Anonymous counts for the semester report. An entry holds what happened,
// where, and the hour. Never a name, avatar, faculty, location or free text.
// Entries stay on this device until the team connects a shared database.
import spaces from "./spaces.json";
import { campusAt, places } from "./campus.js";

const key = "napmap-usage";
const empty = { share: null, entries: [] };
const read = () => {
  try {
    return { ...empty, ...JSON.parse(storage.getItem(key)) };
  } catch {
    return empty;
  }
};
const write = (usage) => {
  try {
    storage.setItem(key, JSON.stringify(usage));
  } catch {
    // Private mode or full storage: skip counting.
  }
  return usage;
};
export const readUsage = read;
// Turning sharing off also deletes what was counted on this device.
export const setSharing = (share) =>
  write({ share, publicCheckIns: share, entries: share ? read().entries : [] });

// Taiwan date and hour, such as "2026-12-15T13". No minutes.
export const hourOf = (ms) => new Date(ms + 8 * 3600000).toISOString().slice(0, 13);
export function count(kind, detail = {}, now = Date.now()) {
  const usage = read();
  if (usage.share)
    write({ ...usage, entries: [...usage.entries, { kind, at: hourOf(now), ...detail }] });
}
// Rounded to 5 minutes. Over 4 hours means the check-out was forgotten.
export const stayed = (from, to = Date.now()) => {
  const minutes = Math.round((to - from) / 300000) * 5;
  return minutes <= 240 ? { minutes } : {};
};

// Rooms with a floor plan belong to a place on the campus map.
export function placeOf(id) {
  const room = spaces.find((s) => s.id === id);
  return places.find((p) => p.id === (room ? (room.floor ? "pd" : "garden") : id));
}
const semester = (ym) => {
  const [y, m] = ym.split("-").map(Number);
  return m >= 8 ? [y - 1911, 1] : m >= 2 ? [y - 1912, 2] : [y - 1912, 1];
};
// "115-1" runs from August to January, "115-2" from February to July.
export const semesterOf = (at) => semester(at.slice(0, 7)).join("-");

export const slots = [[0, 8], [8, 10], [10, 12], [12, 14], [14, 16], [16, 18], [18, 20], [20, 24]];
export const least = 5;

// Everything the report shows, calculated from the entries.
export function summarise(entries) {
  const of = (kind) => entries.filter((e) => e.kind === kind);
  const mean = (list) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : null);
  const facts = (list) => {
    const feedback = list.filter((e) => e.kind === "feedback"),
      felt = feedback.filter((e) => e.feel),
      stars = feedback.filter((e) => e.score).map((e) => e.score),
      stays = list.filter((e) => e.kind === "leave" && e.minutes != null).map((e) => e.minutes);
    return {
      arrivals: list.filter((e) => e.kind === "arrive").length,
      views: list.filter((e) => e.kind === "view").length,
      timers: list.filter((e) => e.kind === "timer").length,
      stays: stays.length,
      minutes: mean(stays),
      ratings: stars.length,
      rating: mean(stars),
      felt: felt.length,
      cool: felt.filter((e) => e.feel === 1).length,
      warm: felt.filter((e) => e.feel === 3).length,
    };
  };
  const group = (id) => {
    const map = new Map();
    for (const e of entries) {
      const k = e.space && id(e.space);
      if (k) map.set(k, [...(map.get(k) || []), e]);
    }
    return [...map]
      .map(([id, list]) => ({ id, ...facts(list) }))
      .sort((a, b) => b.arrivals - a.arrivals || b.views - a.views);
  };
  const tally = (list) => {
    const n = {};
    for (const k of list) n[k] = (n[k] || 0) + 1;
    return Object.entries(n).sort((a, b) => b[1] - a[1]);
  };
  const arrivals = of("arrive"),
    searches = of("search"),
    misses = searches.filter((e) => e.missing);
  return {
    ...facts(entries),
    places: group((id) => placeOf(id)?.id),
    rooms: group((id) => (spaces.some((s) => s.id === id && s.floor) ? id : null)),
    hours: slots.map(
      ([from, to]) => arrivals.filter((e) => +e.at.slice(11) >= from && +e.at.slice(11) < to).length,
    ),
    months: tally(arrivals.map((e) => e.at.slice(0, 7))).sort((a, b) => (a[0] < b[0] ? -1 : 1)),
    searches: searches.length,
    misses: misses.length,
    missing: tally(misses.flatMap((e) => (e.missing.length ? e.missing : ["mix"]))),
    safety: of("safety").length,
    safetyByCampus: tally(of("safety").map((e) => e.campus)),
    ideas: of("idea").length,
    ideasByCampus: tally(of("idea").map((e) => e.campus)),
  };
}
export const campusOf = (at) => (at && campusAt(at)?.id) || "other";
