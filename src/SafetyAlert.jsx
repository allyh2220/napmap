import React from "react";
export function gardenReminder(floor, h, t) {
  return !floor && h >= 18
    ? t("榕園 18:00 後請注意自身安全，建議結伴同行。", "After 18:00, take care in Banyan Garden and consider going with a friend.")
    : "";
}

export default function SafetyAlert({ s, h, reports, t }) {
  const night = gardenReminder(s.floor, h, t);
  const last = reports.find((r) => r.id === s.id && r.safety);
  return night || last ? (
    <aside>
      {night}{" "}
      {last &&
        t("未核實安全回報", "Unverified safety report") +
          " · " +
          last.note +
          " " +
          new Date(last.at).toLocaleString()}
    </aside>
  ) : null;
}
