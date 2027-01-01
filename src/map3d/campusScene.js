// The campus as a small architectural model. Built once and kept, so opening
// the map again is instant. view() moves the window; mark() colours places.
import * as THREE from "three";
import geo from "./campusGeo.json";
import { campuses } from "../campus.js";
import { centre } from "./projection.js";
import { landmarks, storeys, height } from "./landmarks.js";
import {
  bench, builder, createStage, facesViewer, foliage, inset, leaves, pairs, paper,
  random, sand, theme, tree, trunkMesh, within,
} from "./kit.js";

const slab = 1.1; // Thickness of the plates the campuses stand on.
const fade = (from, to, w) => Math.min(1, Math.max(0, (from - w) / (from - to)));

export function createCampus() {
  const stage = createStage(470),
    { scene } = stage,
    c = theme(),
    rand = random(5152);
  const model = new THREE.Group();
  model.position.set(-centre.x, 0, -centre.y);
  scene.add(model);
  // Parts that appear as you zoom in: near for buildings, close for one place.
  const near = [], close = [];
  const reveal = (list, object) => {
    list.push(object);
    model.add(object);
    return object;
  };

  // ---- Ground, roads and paths ----
  const ground = builder();
  const wide = 900;
  ground.flat(pairs([centre.x - wide, centre.y - wide, centre.x + wide, centre.y - wide, centre.x + wide, centre.y + wide, centre.x - wide, centre.y + wide]), 0, "#e7eee0");
  for (const { wide, line } of geo.roads) ground.band(pairs(line), wide, 0.06, "#d3deca");
  const plates = builder();
  const blocks = campuses.map((k) => ({ ...k, outline: k.poly.map(([x, y]) => new THREE.Vector2(x, y)) }));
  for (const b of blocks) {
    plates.flat(b.outline, slab, "#fffdf5");
    plates.walls(b.outline, 0, slab, "#eef0df", "#dfe5d0");
  }
  model.add(plates.mesh(paper(), { cast: true }));
  const onCampus = (p) => blocks.some((b) => within(p.x, p.y, b.outline));
  const floorAt = (p) => (onCampus(p) ? slab : 0);

  const areas = geo.areas.map((a) => ({ ...a, outline: pairs(a.outline), holes: (a.holes || []).map(pairs) }));
  const looks = {
    park: "#cfe0ac", grass: "#d6e5b8", plaza: "#f4ead3", water: "#a9cfc0", pool: "#b9dccd", track: "#f3c9a4",
  };
  const middle = (list) => list.reduce((s, p) => s.add(p), new THREE.Vector2()).divideScalar(list.length);
  for (const a of areas) {
    const m = middle(a.outline), up = floorAt(a.outline[0]) || floorAt(m), sport = a.kind.startsWith("p-");
    const level = up + (a.kind === "park" ? 0.05 : a.kind === "track" || sport ? 0.14 : 0.1);
    if (a.kind === "water") {
      ground.band(a.outline, 2.2, level, "#c3d9a2", true);
      ground.flat(a.outline, level + 0.03, "#8fbbab", a.holes);
      const pool = inset(a.outline, 0.8);
      ground.flat(pool || a.outline, level + 0.06, looks.water, a.holes);
      for (const h of a.holes) {
        ground.flat(h, level + 0.12, "#bdd598");
        ground.band(h, 0.8, level + 0.1, "#efe4c9", true);
      }
    } else {
      ground.flat(a.outline, level, sport ? (/tennis|basket|volley/.test(a.kind) ? "#e3ecd0" : "#c6dba6") : looks[a.kind]);
      if (a.kind === "track") for (const h of a.holes) ground.flat(h, level + 0.05, "#c6dba6");
      if (sport) ground.band(a.outline, 0.45, level + 0.05, "#fffdf5", true);
    }
  }
  const softWays = builder();
  for (const l of geo.lanes) ground.band(pairs(l), 3, slab + 0.18, sand);
  for (const l of geo.paths) softWays.band(pairs(l), 1.7, slab + 0.2, "#f3e6c8");
  model.add(ground.mesh(paper()));
  reveal(near, softWays.mesh(paper({ transparent: true })));

  // ---- Buildings ----
  const around = builder();
  for (const b of geo.around) {
    const o = pairs(b.outline), m = middle(o);
    // The city stays low and quiet, whatever its real height.
    const up = Math.min(12, height(b.levels ?? 2)) * 0.8;
    if (onCampus(m)) continue;
    around.flat(o, up, "#f1f3e6");
    around.walls(o, 0, up, "#e2e7d6", "#d8dfcc");
  }
  model.add(around.mesh(paper(), { cast: true }));

  const rest = builder(), special = {}, windows = builder(), doors = builder(), edges = [], floors = [];
  const named = Object.fromEntries(Object.entries(landmarks).filter(([, l]) => l.building).map(([id, l]) => [l.building, id]));
  for (const b of geo.buildings) {
    const o = pairs(b.outline), m = middle(o),
      holes = (b.holes || []).map(pairs).filter((h) => h.every((p) => within(p.x, p.y, o))),
      base = floorAt(m), n = storeys(b), top = base + height(n), id = named[b.name];
    const into = id ? (special[id] ??= builder()) : rest;
    const rim = n > 1 && !holes.length && inset(o, 0.75);
    into.flat(o, top, "#fffef9", holes);
    if (rim) into.flat(rim, top + 0.03, "#fbf9f0");
    into.walls(o, base, top, "#fffdf5", "#efeee2");
    for (const h of holes) {
      into.walls(h, base, top, "#faf7ec", "#eeece0", true);
    }
    // Outlines, storeys and windows, only on the sides that can be seen.
    const out = THREE.ShapeUtils.area(o) > 0 ? 1 : -1, tall = height(n) / (n + 0.35);
    o.forEach((p, i) => {
      const q = o[(i + 1) % o.length], long = p.distanceTo(q);
      edges.push(p.x, top + 0.04, p.y, q.x, top + 0.04, q.y);
      const face = new THREE.Vector3((q.y - p.y) * out, 0, (p.x - q.x) * out).normalize();
      if (!facesViewer(face) || !b.name) return;
      edges.push(p.x, base, p.y, p.x, top, p.y, q.x, base, q.y, q.x, top, q.y);
      if (long < 3.4) return;
      const count = Math.floor((long - 1) / 2.5), gap = long / count, along = new THREE.Vector2().subVectors(q, p).normalize();
      for (let f = 0; f < Math.floor(n); f++) {
        const y0 = base + tall * (f + 0.42), y1 = y0 + tall * 0.5;
        if (f) floors.push(p.x + face.x * 0.04, base + tall * f, p.y + face.z * 0.04, q.x + face.x * 0.04, base + tall * f, q.y + face.z * 0.04);
        for (let k = 0; k < count; k++) {
          const s = gap * (k + 0.5), at = (d, y) => new THREE.Vector3(p.x + along.x * (s + d) + face.x * 0.05, y, p.y + along.y * (s + d) + face.z * 0.05);
          const w = gap * 0.29, v = [at(-w, y0), at(w, y0), at(w, y1), at(-w, y1)];
          windows.triangle(v[0], v[1], v[2], face, "#cfdccb");
          windows.triangle(v[0], v[2], v[3], face, "#cfdccb");
        }
      }
    });
    // Entrances that OpenStreetMap knows: a small canopy over a door.
    for (const d of pairs(b.doors || [])) {
      let best = null;
      o.forEach((p, i) => {
        const q = o[(i + 1) % o.length], e = new THREE.Vector2().subVectors(q, p), l = e.lengthSq();
        const s = Math.min(1, Math.max(0, new THREE.Vector2().subVectors(d, p).dot(e) / l)), near = p.clone().addScaledVector(e, s);
        const gap = near.distanceTo(d);
        if (!best || gap < best.gap) best = { gap, near, e: e.normalize(), n: new THREE.Vector2(e.y * out, -e.x * out) };
      });
      const { near: at, e, n: f } = best;
      const part = (w, deep) => [[-w, 0], [w, 0], [w, deep], [-w, deep]].map(([s, t]) => new THREE.Vector2(at.x + e.x * s + f.x * t, at.y + e.y * s + f.y * t));
      doors.flat(part(1.5, 1.7), base + 2.3, c.orange);
      doors.walls(part(1.5, 1.7), base + 2, base + 2.3, "#e8743c");
      doors.flat(part(0.9, 0.12), base + 1.9, c.green);
      doors.walls(part(0.9, 0.12), base, base + 1.9, c.green);
      doors.flat(part(1.5, 3), base + 0.24, "#f3e6c8");
    }
  }
  model.add(rest.mesh(paper(), { cast: true }));
  const marks = {};
  for (const [id, b] of Object.entries(special)) {
    const mesh = b.mesh(paper(), { cast: true });
    marks[id] = { mesh };
    model.add(mesh);
  }
  const lines = (list, colour, opacity) => {
    const g = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(list, 3));
    return new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: colour, transparent: true, opacity }));
  };
  model.add(lines(edges, "#a9b8a3", 0.6));
  reveal(near, windows.mesh(paper({ transparent: true })));
  reveal(near, lines(floors, "#b9c4b0", 0.7));
  reveal(near, doors.mesh(paper({ transparent: true })));

  // ---- Trees ----
  const blobs = [], trunks = [], bushes = [];
  const solid = [...geo.buildings, ...geo.around].map((b) => pairs(b.outline)).map((o) => {
    const xs = o.map((p) => p.x), ys = o.map((p) => p.y);
    return { o, x0: Math.min(...xs) - 1, x1: Math.max(...xs) + 1, y0: Math.min(...ys) - 1, y1: Math.max(...ys) + 1 };
  });
  const free = (x, y) => !solid.some((s) => x > s.x0 && x < s.x1 && y > s.y0 && y < s.y1 && within(x, y, s.o));
  const garden = areas.find((a) => a.name === "榕園"), lake = areas.find((a) => a.name === "成功湖");
  // Rows and single trees stand where OpenStreetMap has them.
  for (const row of geo.treeRows.map(pairs))
    row.slice(1).forEach((q, i) => {
      const p = row[i], n = Math.max(1, Math.round(p.distanceTo(q) / 6));
      for (let k = i ? 1 : 0; k <= n; k++) {
        const at = p.clone().lerp(q, k / n);
        if (free(at.x, at.y)) tree(at.x, at.y, 2.3 + rand() * 0.8, rand, blobs, trunks);
      }
    });
  const big = [[341, 477, 10.5], [325, 474, 7.5], [321, 454, 7], [354, 455, 6.5]];
  for (const p of pairs(geo.trees))
    if (!big.some(([x, y, r]) => Math.hypot(p.x - x, p.y - y) < r) && free(p.x, p.y))
      tree(p.x, p.y, 2.5 + rand() * 0.8, rand, blobs, trunks);
  // The banyans of Rongyuan: one wide canopy made of many crowns.
  for (const [x, y, r] of big) {
    trunks.push({ x, y, r: r * 0.16, high: r * 0.8 });
    for (let i = 0; i < 6; i++) trunks.push({ x: x + Math.cos(i) * r * 0.35, y: y + Math.sin(i) * r * 0.35, r: r * 0.035, high: r * 0.75 });
    for (let i = 0; i < 17; i++) {
      const a = i * 2.4, d = r * (i < 11 ? 0.72 : 0.34);
      blobs.push({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * 0.85, up: slab + r * (i < 11 ? 0.72 : 0.95), r: r * 0.4, high: r * 0.3, colour: leaves[i % 4] });
    }
  }
  // Planting inside mapped green areas is indicative, not surveyed.
  for (const a of areas) {
    if (!/park|grass/.test(a.kind) || a === garden) continue;
    if (areas.some((f) => /track|^p-/.test(f.kind) && within(middle(a.outline).x, middle(a.outline).y, f.outline))) continue;
    const xs = a.outline.map((p) => p.x), ys = a.outline.map((p) => p.y),
      x0 = Math.min(...xs), y0 = Math.min(...ys), step = !onCampus(middle(a.outline)) ? 15 : a.kind === "park" ? 7.5 : 9;
    for (let x = x0; x < Math.max(...xs); x += step)
      for (let y = y0; y < Math.max(...ys); y += step) {
        const px = x + rand() * step, py = y + rand() * step, p = new THREE.Vector2(px, py);
        if (within(px, py, a.outline) && !within(px, py, lake.outline) && free(px, py))
          tree(p.x, p.y, 2 + rand() * 1.1, rand, blobs, trunks);
      }
  }
  // A few low shrubs along the lake and the garden, seen up close.
  for (const [o, off] of [[lake.outline, 1.4], [garden.outline, -1.2]])
    o.forEach((p, i) => {
      const q = o[(i + 1) % o.length], n = Math.floor(p.distanceTo(q) / 3.4), out = THREE.ShapeUtils.area(o) > 0 ? 1 : -1;
      for (let k = 0; k < n; k++) {
        if (rand() < 0.35) continue;
        const at = p.clone().lerp(q, (k + rand()) / n), e = new THREE.Vector2().subVectors(q, p).normalize();
        bushes.push({ x: at.x + e.y * off * out, y: at.y - e.x * off * out, up: slab + 0.35, r: 0.6 + rand() * 0.5, colour: leaves[Math.floor(rand() * 5)] });
      }
    });
  const crowns = foliage(blobs, 12);
  model.add(crowns, trunkMesh(trunks));
  const shrubs = foliage(bushes, 9);
  shrubs.castShadow = false;
  close.push(shrubs);
  model.add(shrubs);

  // ---- Benches that OpenStreetMap has ----
  for (const p of pairs(geo.benches)) {
    const b = bench();
    b.scale.setScalar(3.4);
    b.position.set(p.x, floorAt(p) + 0.05, p.y);
    b.rotation.y = 0.5;
    b.traverse((m) => (m.castShadow = false));
    close.push(b);
    model.add(b);
  }

  // ---- The chosen place: an orange line around it ----
  for (const [id, l] of Object.entries(landmarks)) {
    const ring = builder();
    const list = l.area ? areas.filter((a) => a.name === l.area) : geo.buildings.filter((b) => b.name === l.building).map((b) => ({ outline: pairs(b.outline) }));
    for (const a of list) ring.band(a.outline, l.area ? 1.3 : 2.6, slab + 0.34, c.orange, true);
    const mesh = ring.mesh(new THREE.MeshBasicMaterial({ color: c.orange }), { receive: false });
    mesh.visible = false;
    (marks[id] ??= {}).ring = mesh;
    model.add(mesh);
  }
  // Any other building or area, coloured the same way when it is searched for.
  let extra = null;
  function find(parts) {
    if (extra) {
      model.remove(extra);
      extra.children.forEach((m) => (m.geometry.dispose(), m.material.dispose()));
      extra = null;
    }
    if (!parts) return;
    extra = new THREE.Group();
    const ring = builder(), body = builder();
    for (const name of parts)
      for (const b of [...geo.buildings, ...geo.areas].filter((g) => g.name === name)) {
        const o = pairs(b.outline), base = floorAt(middle(o));
        ring.band(o, b.kind ? 1.3 : 2.6, base + 0.34, c.orange, true);
        if (b.kind) continue;
        const holes = (b.holes || []).map(pairs).filter((h) => h.every((p) => within(p.x, p.y, o))), top = base + height(storeys(b));
        body.flat(o, top, "#ffc79f", holes);
        body.walls(o, base, top, "#fbc49b", "#ecb88f");
      }
    // Lies exactly on the building, so it is nudged towards the viewer.
    extra.add(
      ring.mesh(new THREE.MeshBasicMaterial({ color: c.orange }), { receive: false }),
      body.mesh(paper({ polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 })),
    );
    model.add(extra);
  }

  const tone = { open: new THREE.Color("#cfe6c6"), chosen: new THREE.Color("#ffc79f"), plain: new THREE.Color("#ffffff") };
  let size = 400;
  return {
    canvas: stage.canvas,
    resize: stage.resize,
    // What people can walk around, for walkways.js.
    ground: { geo, slab, crowns: blobs, trunks },
    // state: { id: { open, chosen } }. found: names of footprints, or null.
    mark(state, found = null) {
      find(found);
      for (const [id, s] of Object.entries(state)) {
        const m = marks[id];
        if (m?.mesh) m.mesh.material.color.copy(s.chosen ? tone.chosen : s.open ? tone.open : tone.plain);
        if (m?.ring) m.ring.visible = !!s.chosen;
      }
      stage.render();
    },
    view(x, y, w, h) {
      size = w;
      const n = fade(540, 420, size), z = fade(270, 190, size);
      for (const o of near) {
        o.visible = n > 0.01;
        o.material.opacity = n * (o.isLineSegments ? 0.7 : 1);
      }
      for (const o of close) {
        o.visible = z > 0.01;
        if (o === shrubs) continue;
        o.children.forEach((k) => k.scale.setScalar(z));
      }
      stage.look(x, y, w, h);
    },
  };
}
