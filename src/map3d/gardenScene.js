// Rongyuan up close, in the style and layout of the drawn illustration it
// replaces. Positions come from that 800 × 520 drawing, so the pins, which are
// placed in percent of it, still stand where they did.
import * as THREE from "three";
import { centre, rise, unproject } from "./projection.js";
import { bench, builder, createStage, foliage, forward, leaves, paper, random, sand, tree, trunkMesh } from "./kit.js";
import { bench as seat, canopy, paths, trees } from "./gardenPlan.js";

// One unit here is one unit of the drawing. put() finds the ground point that
// is seen at a point of the drawing, for something that stands up high.
const put = (x, y, up = 0) => unproject({ x: x - 400 + centre.x, y: y - 260 + centre.y + up * rise });

export function createGarden() {
  const stage = createStage(1000), { scene } = stage, rand = random(29);
  const model = new THREE.Group();
  model.position.set(-centre.x, 0, -centre.y);
  scene.add(model);
  const V = ({ x, y }) => new THREE.Vector2(x, y);

  const ground = builder();
  ground.flat([[-900, -900], [1700, -900], [1700, 1500], [-900, 1500]].map(([x, y]) => V(put(x, y))), -0.4, "#c9dda9");
  // The lawn is lightest in the middle, in broad soft rings.
  const rings = 26, from = new THREE.Color("#c9dda9"), to = new THREE.Color("#e1ebbd");
  for (let i = 0; i < rings; i++) {
    const r = 560 * (1 - i / rings), c = from.clone().lerp(to, (i + 1) / rings);
    ground.flat(Array.from({ length: 48 }, (_, k) => V(put(400 + Math.cos(k / 7.6394) * r * 1.35, 260 + Math.sin(k / 7.6394) * r))), i * 0.01, c);
  }
  // Paths follow the curves of the drawing.
  const curve = document.createElementNS("http://www.w3.org/2000/svg", "path");
  for (const [n, d] of paths.entries()) {
    curve.setAttribute("d", d);
    const long = curve.getTotalLength(), line = [];
    for (let s = 0; s <= long; s += 14) {
      const p = curve.getPointAtLength(s);
      line.push(V(put(p.x, p.y)));
    }
    ground.band(line, 62, 0.5 + n * 0.05, "#e4d8b8");
    ground.band(line, 56, 0.7 + n * 0.05, sand);
  }
  model.add(ground.mesh(paper()));

  // Smaller trees around the clearing, where the drawing has them.
  const blobs = [], trunks = [];
  for (const t of trees) {
    const p = put(t.x, t.y, t.r * 1.2);
    tree(p.x, p.y, t.r * 0.86, rand, blobs, trunks);
  }
  // The old banyan: many crowns on one trunk, with hanging roots.
  const crowns = [], shade = [];
  const up = 92, root = put(352, 262, 0);
  for (const b of canopy) {
    const high = up + (b.inner ? 34 : 0) + (b.i % 3) * 5, p = put(b.x, b.y, high);
    const crown = { x: p.x, y: p.y, up: high, r: 64 + (b.i % 5), high: 58, colour: leaves[[0, 1, 3, 2][b.i % 4]] };
    shade.push(crown);
    // Each crown lies over the one before, as in the drawing.
    crowns.push({ ...crown, ...forward(crown, b.i * 11) });
  }
  const over = foliage(crowns, 40);
  over.castShadow = false;
  // The shadow comes from the crowns at their true height.
  const under = foliage(shade, 20);
  under.material.colorWrite = under.material.depthWrite = false;
  model.add(foliage(blobs, 30), trunkMesh(trunks), over, under);
  const wood = [{ x: root.x, y: root.y, r: 20, high: up }];
  for (let i = 0; i < 9; i++) wood.push({ x: root.x + Math.cos(i * 0.7) * 24, y: root.y + Math.sin(i * 0.7) * 20, r: 7 + (i % 3) * 2, high: up * 0.9 });
  for (let i = 0; i < 22; i++) {
    const a = i * 2.4, d = 60 + ((i * 37) % 90);
    wood.push({ x: root.x + Math.cos(a) * d * 1.05, y: root.y + Math.sin(a) * d * 0.75, r: 2 + (i % 3) * 0.8, high: up });
  }
  model.add(trunkMesh(wood, "#a5875f"));

  const b = bench(), p = put(seat.x, seat.y + 12);
  b.scale.setScalar(108);
  b.position.set(p.x, 0.5, p.y);
  b.rotation.y = 0.12;
  model.add(b);

  // Tufts and small flowers on the lawn.
  const tufts = [];
  for (let i = 0; i < 70; i++) {
    const x = rand() * 1000 - 100, y = rand() * 760 - 120, q = put(x, y);
    tufts.push({ x: q.x, y: q.y, up: 1, r: 4 + rand() * 4, high: 2.5, colour: i % 7 ? "#b9d28f" : "#f6dcae" });
  }
  const low = foliage(tufts, 7);
  low.castShadow = false;
  model.add(low);

  return {
    canvas: stage.canvas,
    resize: stage.resize,
    // The window is given in units of the drawing.
    view: (x, y, w, h) => stage.look(x - 400 + centre.x, y - 260 + centre.y, w, h),
  };
}
