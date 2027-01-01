// Where the animals on the campus map can walk: points along the campus paths
// that are clear of buildings, trees and water, and in full view. A path that
// runs behind a building or under a tree is left out, so an animal never
// seems to walk through one.
import { flat, rise, cos, sin } from "./projection.js";
import { height, storeys } from "./landmarks.js";

const area = { x: 195, y: 255, w: 620, h: 750 };
const hidden = rise / flat; // Ground hidden behind something one unit high.

export function walkways({ geo, slab, crowns, trunks }) {
  // 1. Paint everything that is in the way onto a plan, one pixel per unit.
  const plan = document.createElement("canvas");
  plan.width = area.w;
  plan.height = area.h;
  const g = plan.getContext("2d", { willReadFrequently: true });
  g.translate(-area.x, -area.y);
  const shape = (outline, dx = 0, dy = 0) => {
    for (let i = 0; i < outline.length; i += 2)
      g[i ? "lineTo" : "moveTo"](outline[i] + dx, outline[i + 1] + dy);
    g.closePath();
  };
  const tall = (outline, up) => {
    for (let t = 0; ; t = Math.min(up * hidden, t + 0.7)) {
      g.beginPath();
      shape(outline, -t * sin, -t * cos);
      g.fill();
      if (t >= up * hidden) return;
    }
  };
  for (const b of geo.buildings) tall(b.outline, height(storeys(b)));
  for (const b of geo.around) tall(b.outline, Math.min(12, height(b.levels ?? 2)) * 0.8);
  for (const a of geo.areas)
    if (/water|pool/.test(a.kind)) {
      g.beginPath();
      shape(a.outline);
      g.fill();
    }
  const spot = (x, y, r) => {
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
  };
  for (const c of crowns) spot(c.x - (c.up - slab) * hidden * sin, c.y - (c.up - slab) * hidden * cos, c.r);
  for (const t of trunks) spot(t.x, t.y, t.r + 0.8);

  // 2. How far each point is from the nearest obstacle.
  const { w, h } = area, pixels = g.getImageData(0, 0, w, h).data, room = new Float32Array(w * h);
  for (let i = 0; i < room.length; i++) room[i] = pixels[i * 4 + 3] > 60 ? 0 : 99;
  const pass = (i, list) => {
    for (const [d, far] of list) if (room[i + d] + far < room[i]) room[i] = room[i + d] + far;
  };
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) pass(y * w + x, [[-1, 1], [-w, 1], [-w - 1, 1.41], [-w + 1, 1.41]]);
  for (let y = h - 2; y > 0; y--)
    for (let x = w - 2; x > 0; x--) pass(y * w + x, [[1, 1], [w, 1], [w + 1, 1.41], [w - 1, 1.41]]);
  const clear = (x, y) => {
    const px = Math.round(x - area.x), py = Math.round(y - area.y);
    return px < 1 || py < 1 || px >= w - 1 || py >= h - 1 ? 0 : room[py * w + px];
  };

  // 3. Points every two units along the paths, joined where paths meet.
  const nodes = [], cells = new Map();
  const cell = (x, y) => Math.floor(x / 3) + "," + Math.floor(y / 3);
  const link = (a, b) => {
    if (a === b || a.next.includes(b)) return;
    a.next.push(b);
    b.next.push(a);
  };
  [...geo.paths, ...geo.lanes].forEach((line, n) => {
    let before = null;
    for (let i = 2; i < line.length; i += 2) {
      const [ax, ay, bx, by] = [line[i - 2], line[i - 1], line[i], line[i + 1]];
      const steps = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / 2));
      for (let k = i === 2 ? 0 : 1; k <= steps; k++) {
        const x = ax + ((bx - ax) * k) / steps, y = ay + ((by - ay) * k) / steps, c = clear(x, y);
        if (c < 1.4) {
          before = null;
          continue;
        }
        const node = { x, y, clear: c, line: n, next: [] };
        if (before) link(before, node);
        before = node;
        nodes.push(node);
        const key = cell(x, y);
        cells.set(key, [...(cells.get(key) || []), node]);
      }
    }
  });
  for (const a of nodes)
    for (let dx = -3; dx <= 3; dx += 3)
      for (let dy = -3; dy <= 3; dy += 3)
        for (const b of cells.get(cell(a.x + dx, a.y + dy)) || [])
          if (b.line !== a.line && Math.hypot(a.x - b.x, a.y - b.y) < 2.4) link(a, b);
  return { nodes, clear };
}
