// Shared pieces for the 3D campus map and the 3D garden: camera, light, flat
// shapes, model buildings, illustrated trees and benches.
// In the 3D scenes x is east, z is south and y is up, in map units.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { centre, cos, sin, flat, rise } from "./projection.js";

// Colours come from the app's own design variables.
export function theme() {
  const css = getComputedStyle(document.documentElement);
  const read = (name) => css.getPropertyValue("--" + name).trim();
  return {
    ink: read("ink"),
    green: read("green"),
    orange: read("orange"),
    apricot: read("apricot"),
    mint: read("mint"),
    line: read("line"),
  };
}
// Greens and path colour of the existing Rongyuan illustration.
export const leaves = ["#679462", "#749c59", "#83a962", "#90af65", "#a6bf8f"];
export const sand = "#efe4c9";

export const random = (seed) => () =>
  (seed = (seed * 16807) % 2147483647) / 2147483647;
export const pairs = (list) => {
  const out = [];
  for (let i = 0; i < list.length; i += 2)
    out.push(new THREE.Vector2(list[i], list[i + 1]));
  return out;
};
export function within(x, y, outline) {
  let inside = false;
  outline.forEach((a, i) => {
    const b = outline[(i || outline.length) - 1];
    if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x)
      inside = !inside;
  });
  return inside;
}

// Light falls from the top left of the screen, as in the illustration.
const right = new THREE.Vector3(cos, 0, -sin),
  down = new THREE.Vector3(sin, 0, cos);
export const sun = new THREE.Vector3()
  .addScaledVector(right, -0.62)
  .addScaledVector(down, -0.3)
  .add(new THREE.Vector3(0, 0.95, 0))
  .normalize();
// Moves something towards the viewer. It stays at the same place on screen, but
// is drawn over what was in front of it.
export const forward = ({ x, y, up }, by) => ({
  x: x + sin * rise * by,
  y: y + cos * rise * by,
  up: up + flat * by,
});
export const facesViewer = (n) => n.dot(down) * rise > 0.03;

export function createStage(reach) {
  const canvas = document.createElement("canvas");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  // Nothing that casts a shadow moves, so shadows are drawn once.
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const scene = new THREE.Scene();
  // In full light a surface shows exactly its own colour.
  scene.add(new THREE.AmbientLight("#f4f8ee", Math.PI * 0.76));
  const lamp = new THREE.DirectionalLight("#fff8ec", (Math.PI * 0.26) / sun.y);
  lamp.position.copy(sun).multiplyScalar(reach * 2);
  lamp.castShadow = true;
  // Phones get a smaller shadow picture, to save memory.
  const fine = matchMedia("(pointer: coarse)").matches ? 3072 : 4096;
  lamp.shadow.mapSize.setScalar(Math.min(fine, renderer.capabilities.maxTextureSize));
  Object.assign(lamp.shadow.camera, {
    left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: reach * 4,
  });
  lamp.shadow.radius = 2.5;
  lamp.shadow.bias = -0.0006;
  lamp.shadow.normalBias = reach / 1800;
  scene.add(lamp);
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, reach * 8);
  camera.position.copy(down).multiplyScalar(rise).add(new THREE.Vector3(0, flat, 0)).multiplyScalar(reach * 4);
  camera.lookAt(0, 0, 0);
  let last = null;
  const stage = {
    canvas,
    scene,
    render() {
      if (last) renderer.render(scene, camera);
    },
    // Shows the same window onto the tilted view as the svg's viewBox.
    look(x, y, w, h) {
      last = true;
      camera.left = x - centre.x;
      camera.right = x + w - centre.x;
      camera.top = centre.y - y;
      camera.bottom = centre.y - y - h;
      camera.updateProjectionMatrix();
      stage.render();
    },
    resize(width, height) {
      if (width && height) renderer.setSize(width, height, false);
    },
  };
  canvas.addEventListener("webglcontextrestored", () => {
    renderer.shadowMap.needsUpdate = true;
    stage.render();
  });
  return stage;
}

// Collects triangles with their own colours, to draw many shapes in one go.
export function builder() {
  const position = [], normal = [], colour = [];
  const tint = new THREE.Color(), a = new THREE.Vector3(), b = new THREE.Vector3();
  const self = {
    triangle(p, q, r, n, c) {
      // Turn each triangle to face the way its normal points.
      a.subVectors(q, p);
      b.subVectors(r, p);
      const list = a.cross(b).dot(n) < 0 ? [p, r, q] : [p, q, r];
      tint.set(c);
      for (const v of list) {
        position.push(v.x, v.y, v.z);
        normal.push(n.x, n.y, n.z);
        colour.push(tint.r, tint.g, tint.b);
      }
    },
    flat(outline, up, c, holes = []) {
      const ring = THREE.ShapeUtils.isClockWise(outline) ? [...outline].reverse() : outline,
        inner = holes.map((h) => (THREE.ShapeUtils.isClockWise(h) ? h : [...h].reverse()));
      const all = [ring, ...inner].flat().map((p) => new THREE.Vector3(p.x, up, p.y));
      for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(ring, inner))
        self.triangle(all[i], all[j], all[k], THREE.Object3D.DEFAULT_UP, c);
    },
    walls(outline, from, to, c, shade = c, hole = false) {
      const turnOut = THREE.ShapeUtils.area(outline) > 0 !== hole ? 1 : -1;
      outline.forEach((p, i) => {
        const q = outline[(i + 1) % outline.length],
          n = new THREE.Vector3((q.y - p.y) * turnOut, 0, (p.x - q.x) * turnOut).normalize();
        const v = [[p, from], [q, from], [q, to], [p, to]].map(([s, y]) => new THREE.Vector3(s.x, y, s.y));
        const side = n.dot(right) > 0.5 ? shade : c;
        self.triangle(v[0], v[1], v[2], n, side);
        self.triangle(v[0], v[2], v[3], n, side);
      });
    },
    // A road or path: a band along a line, with round corners and ends.
    band(line, wide, up, c, closed = false) {
      const r = wide / 2, list = closed ? [...line, line[0]] : line;
      list.forEach((p, i) => {
        if (i) {
          const q = list[i - 1], d = new THREE.Vector2().subVectors(p, q).normalize().multiplyScalar(r);
          self.flat(
            [
              new THREE.Vector2(q.x - d.y, q.y + d.x), new THREE.Vector2(p.x - d.y, p.y + d.x),
              new THREE.Vector2(p.x + d.y, p.y - d.x), new THREE.Vector2(q.x + d.y, q.y - d.x),
            ], up, c);
        }
        self.disc(p, r, up, c, wide > 3 ? 14 : 8);
      });
    },
    disc(p, r, up, c, steps = 14) {
      self.flat(Array.from({ length: steps }, (_, i) =>
        new THREE.Vector2(p.x + r * Math.cos((i / steps) * 6.2832), p.y + r * Math.sin((i / steps) * 6.2832))), up, c);
    },
    mesh(material, { cast = false, receive = true } = {}) {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
      g.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
      g.setAttribute("color", new THREE.Float32BufferAttribute(colour, 3));
      const mesh = new THREE.Mesh(g, material);
      mesh.castShadow = cast;
      mesh.receiveShadow = receive;
      return mesh;
    },
  };
  return self;
}
export const paper = (more) => new THREE.MeshLambertMaterial({ vertexColors: true, ...more });

// The outline moved inwards, for the low rim around a flat roof. Returns null
// where a shape is too narrow for it.
export function inset(outline, by) {
  const n = outline.length, sign = THREE.ShapeUtils.area(outline) > 0 ? 1 : -1;
  const out = outline.map((p, i) => {
    const a = outline[(i + n - 1) % n], b = outline[(i + 1) % n];
    const d = new THREE.Vector2().subVectors(p, a).normalize(), e = new THREE.Vector2().subVectors(b, p).normalize();
    // Along the middle of the corner, so both edges move by the same amount.
    const k = (by * sign) / Math.max(0.3, 1 + d.dot(e));
    return new THREE.Vector2(p.x - (d.y + e.y) * k, p.y + (d.x + e.x) * k);
  });
  const ratio = THREE.ShapeUtils.area(out) / THREE.ShapeUtils.area(outline);
  return ratio > 0.35 && ratio < 1 && out.every((p) => within(p.x, p.y, outline)) ? out : null;
}

// Leaves are shaded in soft steps, like the overlapping circles of the
// Rongyuan illustration, rather than with realistic light.
export function leafMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { sun: { value: sun } },
    vertexShader: `
      varying vec3 vTint; varying vec3 vN;
      void main() {
        vTint = instanceColor;
        vN = normalize(mat3(instanceMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 sun; varying vec3 vTint; varying vec3 vN;
      float stepAt(float at, float d) { float w = fwidth(d) + 0.012; return smoothstep(at - w, at + w, d); }
      void main() {
        float d = dot(normalize(vN), sun);
        vec3 c = mix(vTint * vec3(0.75, 0.85, 0.8), vTint, stepAt(0.12, d));
        c = mix(c, mix(vTint, vec3(0.62, 0.74, 0.28), 0.34), stepAt(0.62, d));
        c = mix(c, mix(vTint, vec3(0.72, 0.82, 0.38), 0.52), stepAt(0.87, d));
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
}
// blobs: { x, y (south), up, r, high, colour }
export function foliage(blobs, detail = 14) {
  const mesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(1, detail, Math.round(detail * 0.7)), leafMaterial(), blobs.length);
  const m = new THREE.Matrix4(), c = new THREE.Color();
  blobs.forEach((b, i) => {
    m.makeScale(b.r, b.high ?? b.r * 0.86, b.r).setPosition(b.x, b.up, b.y);
    mesh.setMatrixAt(i, m);
    mesh.setColorAt(i, c.set(b.colour));
  });
  mesh.castShadow = true;
  mesh.frustumCulled = false;
  return mesh;
}
// One tree: a few overlapping round crowns on a short trunk.
export function tree(x, y, r, rand, blobs, trunks) {
  const c = Math.floor(rand() * 4), stem = r * 0.75;
  blobs.push({ x, y, up: stem + r * 0.75, r, colour: leaves[c] });
  for (let i = 0, a = rand() * 6; i < 2; i++, a += 2.3 + rand())
    blobs.push({
      // In front of the main crown, so each one shows as a whole circle.
      ...forward({ x: x + Math.cos(a) * r * 0.6, y: y + Math.sin(a) * r * 0.6, up: stem + r * (0.45 + rand() * 0.5) }, r * (0.6 + i * 0.4)),
      r: r * (0.6 + rand() * 0.15), colour: leaves[(c + 1 + i) % 5],
    });
  trunks.push({ x, y, r: r * 0.13, high: stem + r * 0.3 });
}
export function trunkMesh(trunks, colour = "#a98a63") {
  const mesh = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.75, 1.15, 1, 7).translate(0, 0.5, 0),
    new THREE.MeshLambertMaterial({ color: colour }), trunks.length);
  const m = new THREE.Matrix4();
  trunks.forEach((t, i) => mesh.setMatrixAt(i, m.makeScale(t.r, t.high, t.r).setPosition(t.x, t.base || 0, t.y)));
  mesh.castShadow = true;
  mesh.frustumCulled = false;
  return mesh;
}
const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const wood = () => new THREE.MeshLambertMaterial({ color: "#c08d59" }),
  iron = () => new THREE.MeshLambertMaterial({ color: "#58645e" });
// A slatted bench, 1 unit long, centred on the ground.
export function bench() {
  const group = new THREE.Group();
  const slats = [-0.13, 0, 0.13].map((z) => box(1, 0.045, 0.1, 0, 0.24, z));
  const back = [0.38, 0.51].map((y) => box(1, 0.09, 0.04, 0, y, -0.23));
  const legs = [-0.38, 0.38].flatMap((x) => [box(0.05, 0.24, 0.34, x, 0.12, 0), box(0.05, 0.36, 0.05, x, 0.38, -0.2)]);
  group.add(new THREE.Mesh(mergeGeometries([...slats, ...back]), wood()), new THREE.Mesh(mergeGeometries(legs), iron()));
  group.children.forEach((m) => (m.castShadow = true));
  return group;
}
