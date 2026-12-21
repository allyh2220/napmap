import { eventTime } from "./events";
import classes from "./classes.json";
export const days = (t) =>
  t("日一二三四五六".split(""), "Sun Mon Tue Wed Thu Fri Sat".split(" "));
export function schedule(space, day, minute, upcoming = []) {
  const rows = classes.filter((r) => r.room === space.room);
  const event = upcoming.find(
    (e) =>
      e.startAt < 1440 &&
      e.rooms.includes(space.room) &&
      (space.floor === 5 || space.floor === 6),
  );
  if (!rows.length && !space.classroom && !event) return space;
  const today = rows
    .filter((r) => r.day === day && r.end > minute)
    .sort((a, b) => a.start - b.start);
  const lesson = today.find((r) => !r.possibleRoom);
  const next =
    event &&
    (!lesson || event.startAt <= lesson.start || minute >= event.startAt - 20)
      ? { event, start: event.startAt }
      : lesson;
  const review = today.find((r) => r.possibleRoom);
  const reviewIn = review ? Math.max(0, review.start - 20 - minute) : null;
  return {
    ...space,
    rows,
    reviewIn,
    next,
    blocked:
      next && minute >= next.start - 20
        ? minute >= next.start
          ? "class"
          : "leave"
        : null,
    remaining: next ? next.start - minute - 20 : 1440 - minute,
  };
}
export const clock = (m) =>
  [Math.floor(m / 60), m % 60].map((n) => String(n).padStart(2, "0")).join(":");
export function notice(s, t) {
  if (s?.blocked && s.next.event) {
    const e = s.next.event;
    return (
      t(...e.title) +
      " · " +
      eventTime(e) +
      " · " +
      (s.blocked === "leave"
        ? t(
            "活動前 20 分鐘，請收拾物品並離場。",
            "Event within 20 min. Please leave now.",
          )
        : t("場地已保留，暫停休憩。", "Reserved for the event."))
    );
  }
  return s?.blocked
    ? s.room +
        " · " +
        clock(s.next.start) +
        " " +
        s.next.code +
        t("", " · " + s.next.titleEn) +
        " · " +
        (s.blocked === "class"
          ? t("上課中，請勿使用", "Class in progress")
          : t(
              "上課前 20 分鐘，請收拾物品並離場",
              "Class within 20 min. Please leave now.",
            ))
    : "";
}
