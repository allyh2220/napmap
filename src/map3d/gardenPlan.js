// The layout of the Rongyuan drawing, in its 800 × 520 units. Shared by the
// drawing in InteractiveMap.jsx and the 3D garden.
export const paths = [
  "M-600 640Q-225 339 -15 142Q160 -22 535 80T841 39T1500 -60",
  "M-600 0Q-358 107 -30 334Q380 618 840 330Q1200 105 1500 0",
];
export const bench = { x: 546, y: 330 };
// The lawn and trees continue past the drawing, so any screen shape is filled
// without stretching it.
export const woods = [];
for (let y = -640, n = 0; y < 1200; y += 118)
  for (let x = -640; x < 1460; x += 131, n++) {
    const at = { x: x + ((n * 47) % 60), y: y + ((n * 29) % 50), r: 30 + ((n * 7) % 5) * 5 };
    if (at.x < -60 || at.x > 860 || at.y < -50 || at.y > 575) woods.push(at);
  }
export const edge = Array.from({ length: 19 }, (_, i) => ({
  x: (i * 103) % 810,
  y: i % 2 ? 501 : 12,
  r: 29 + (i % 4) * 8,
}));
export const trees = [...woods, ...edge];
export const canopy = Array.from({ length: 28 }, (_, i) => {
  const a = i * 2.4,
    r = i < 17 ? 1 : 0.55;
  return { i, inner: i >= 17, x: 345 + Math.cos(a) * 181 * r, y: 227 + Math.sin(a) * 104 * r };
});
