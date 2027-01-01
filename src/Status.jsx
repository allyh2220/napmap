import React from "react";
import { CalendarDays, Check, Contrast, Star, X } from "lucide-react";

// Every status has its own symbol, so colour is never the only sign.
export const statuses = {
  "": { icon: Check, name: ["有空位", "Available"] },
  low: { icon: Contrast, name: ["少量空位", "Few left"] },
  full: { icon: X, name: ["客滿 / 未開放", "Full / closed"] },
  reserved: { icon: CalendarDays, name: ["課程／活動", "Class / event"] },
  pending: { icon: null, name: ["待確認", "Unknown"] },
};
export function StatusMark({ status }) {
  const Icon = statuses[status].icon;
  return (
    <span className={"statusMark " + status} aria-hidden="true">
      {Icon ? <Icon /> : "?"}
    </span>
  );
}
// The same idea for the pins on the campus map, drawn inside its svg.
export function PinMark({ best, r }) {
  const Icon = best ? Star : X;
  return (
    <g className="pinMark" transform={`translate(${r * 0.75} ${-r * 0.75})`}>
      <circle r="8.5" />
      <Icon x="-6" y="-6" width="12" height="12" />
    </g>
  );
}
