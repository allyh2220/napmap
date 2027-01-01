// Keeps pins and names from covering each other. Positions are in screen
// pixels. The most important item comes first and never gives way: a lower one
// rises on a longer stem, then turns into a small dot. Names go below or above
// their pin, or wait until there is room.
const lifts = [0, 24, 48];
const width = (s) => [...s].reduce((n, c) => n + (c.charCodeAt(0) > 0x2e80 ? 13.5 : 7.4), 0);
const nameBox = (i, from) => {
  const w = width(i.name) / 2 + 2;
  return { x0: i.x - w, x1: i.x + w, y0: i.y + from, y1: i.y + from + 17 };
};
const apart = (a, b) =>
  a.x1 <= b.x0 || b.x1 <= a.x0 || a.y1 <= b.y0 || b.y1 <= a.y0;

const round = (p) => ({ x0: p.x - p.r, x1: p.x + p.r, y0: p.y - p.r, y1: p.y + p.r });

export function arrange(items) {
  const pins = [], names = [], out = {};
  const free = (box) =>
    names.every((n) => apart(n, box)) && pins.every((p) => apart(round(p), box));
  // Below the pin, or above it if something is in the way there.
  function label(i) {
    const spot = out[i.id],
      top = -(spot.lift + spot.r + 25),
      below = nameBox(i, 3),
      above = nameBox(i, top);
    const over = !free(below) && !i.text && free(above);
    if (!free(below) && !over && !i.keep) return;
    spot.name = over ? top + 14 : 17;
    names.push(over ? above : below);
  }
  for (const i of items) {
    if (i.fixed) {
      // The phone's own position: everything else gives way.
      pins.push({ x: i.x, y: i.y, r: i.r });
      if (i.name) names.push(nameBox(i, 28));
      continue;
    }
    if (i.text) {
      out[i.id] = { name: false, lift: 0, r: 0 };
      continue;
    }
    const clear = (lift, r) => {
      const at = { x: i.x, y: i.y - lift, r };
      return (
        pins.every((p) => Math.hypot(p.x - at.x, p.y - at.y) > p.r + r + 1) &&
        names.every((n) => apart(n, round(at)))
      );
    };
    const base = i.r + 12;
    let lift = lifts.map((l) => base + l).find((l) => clear(l, i.r)),
      small = false;
    if (lift == null) {
      small = !i.keep;
      lift = small ? 0 : base;
    }
    const r = small ? 6 : i.r;
    out[i.id] = { lift, small, r, name: false };
    // The chosen place gets room for its name before other pins are placed.
    if (i.keep) label(i);
    pins.push({ x: i.x, y: i.y - lift, r: r + (small ? 0 : 3) });
  }
  for (const i of items)
    if (!i.fixed && !i.keep && i.name && !out[i.id].small) label(i);
  return out;
}
