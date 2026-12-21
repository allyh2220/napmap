// Local Taiwan dates, end exclusive. Only the listed venues are reserved.
export const events = [
  {
    title: ["碩士論文計畫書提報", "Master’s thesis proposals"],
    rooms: ["5152", "5154"],
    venues: ["5F 5152、5154 中央開放空間", "5F 5152 & 5154 Open Space"],
    start: "2026-12-18T13:30",
    end: "2026-12-18T16:00",
    note: [
      "14:50–15:00 中場休息，場地仍保留。",
      "Rooms remain reserved during the 14:50–15:00 break.",
    ],
  },
  {
    title: ["期末展覽", "Final exhibition"],
    rooms: ["5152", "5153", "5154", "meeting"],
    venues: [
      "5F 5152、5153、5154 中央開放空間 · 6F 會議室",
      "5F 5152, 5153, 5154 Open Space · 6F Meeting Room",
    ],
    start: "2027-01-05T14:00",
    end: "2027-01-06T13:00",
    note: [
      "含布展與復原。1/6 09:20 前於中央開放空間報到並完成布展，09:30–12:00 導覽。",
      "Includes setup and cleanup. Jan 6: check in at Open Space and finish setup by 09:20. Tours 09:30–12:00.",
    ],
  },
];
export const dayNumber = (date) => Date.parse(date + "T00:00Z") / 86400000;
export const dayString = (n) =>
  new Date(n * 86400000).toISOString().slice(0, 10);
const offset = (stamp, date) =>
  (Date.parse(stamp + "Z") - Date.parse(date + "T00:00Z")) / 60000;
export function bookings(date, minute) {
  return events
    .map((e) => ({
      ...e,
      startAt: offset(e.start, date),
      endAt: offset(e.end, date),
    }))
    .filter((e) => e.endAt > minute);
}
export function eventTime(e) {
  const fmt = (stamp) => stamp.replaceAll("-", "/").replace("T", " ");
  return (
    fmt(e.start) +
    " – " +
    (e.start.slice(0, 10) === e.end.slice(0, 10) ? e.end.slice(11) : fmt(e.end))
  );
}
