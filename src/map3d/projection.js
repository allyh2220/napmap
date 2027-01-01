// The campus map is seen by one fixed, tilted camera without perspective.
// project() turns map units (x east, y south, up = height) into positions on
// that tilted view; unproject() turns a view position back into a map point on
// the ground. The 3D model, the pins and the GPS dot all use these, so they
// always line up.
const turn = (18 * Math.PI) / 180, // Clockwise, so two sides of a building show.
  tilt = (52 * Math.PI) / 180; // 90° would be straight down.
export const centre = { x: 500, y: 620 };
export const cos = Math.cos(turn),
  sin = Math.sin(turn),
  flat = Math.sin(tilt), // How much the ground is shortened.
  rise = Math.cos(tilt); // How far one unit of height moves up the screen.

export function project({ x, y }, up = 0) {
  const dx = x - centre.x,
    dy = y - centre.y;
  return {
    x: centre.x + dx * cos - dy * sin,
    y: centre.y + (dx * sin + dy * cos) * flat - up * rise,
  };
}
export function unproject({ x, y }) {
  const a = x - centre.x,
    b = (y - centre.y) / flat;
  return { x: centre.x + a * cos + b * sin, y: centre.y - a * sin + b * cos };
}
// Around an outline in map units: the box it takes up on the tilted view.
export function bounds(points, margin = 0) {
  const all = points.map((p) => project(p)),
    xs = all.map((p) => p.x),
    ys = all.map((p) => p.y);
  const x = Math.min(...xs) - margin,
    y = Math.min(...ys) - margin;
  return { x, y, w: Math.max(...xs) + margin - x, h: Math.max(...ys) + margin - y };
}
