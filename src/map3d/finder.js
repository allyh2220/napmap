// Where a searched building or area is: the middle of its footprint, and how
// high its roof is.
import geo from "./campusGeo.json";
import { height, storeys } from "./landmarks.js";

export function whereIs(parts) {
  const found = parts.map(
    (name) => geo.buildings.find((b) => b.name === name) || geo.areas.find((a) => a.name === name),
  );
  let area = 0, x = 0, y = 0;
  for (const { outline: o } of found)
    for (let i = 0; i < o.length; i += 2) {
      const [ax, ay, bx, by] = [o[i], o[i + 1], o[(i + 2) % o.length], o[(i + 3) % o.length]];
      const part = ax * by - bx * ay;
      area += part;
      x += (ax + bx) * part;
      y += (ay + by) * part;
    }
  const top = Math.max(...found.map((b) => (b.kind ? 0 : height(storeys(b)))));
  return { x: x / 3 / area, y: y / 3 / area, up: top + 1.1 };
}
