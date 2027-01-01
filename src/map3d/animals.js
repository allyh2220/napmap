// Small walking versions of the five profile animals in Avatar.jsx, with the
// same colours. Each is 1 unit tall, stands on the ground and faces +z.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { sun } from "./kit.js";

const ink = "#103e31";
// Shaded in the same soft steps as the trees.
const soft = new THREE.ShaderMaterial({
  uniforms: { sun: { value: sun } },
  vertexColors: true,
  vertexShader: `
    varying vec3 vTint; varying vec3 vN;
    void main() {
      vTint = color;
      vN = normalize(mat3(modelMatrix) * normal);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: `
    uniform vec3 sun; varying vec3 vTint; varying vec3 vN;
    float stepAt(float at, float d) { float w = fwidth(d) + 0.05; return smoothstep(at - w, at + w, d); }
    void main() {
      float d = dot(normalize(vN), sun);
      vec3 c = mix(vTint * vec3(0.76, 0.76, 0.78), vTint, stepAt(-0.1, d));
      c = mix(c, mix(vTint, vec3(1.0, 0.95, 0.82), 0.2), stepAt(0.72, d));
      gl_FragColor = vec4(c, 1.0);
      #include <colorspace_fragment>
    }`,
});
const paint = (g, colour) => {
  const c = new THREE.Color(colour), n = g.attributes.position.count, list = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) c.toArray(list, i * 3);
  g.setAttribute("color", new THREE.BufferAttribute(list, 3));
  return g;
};
const ball = (colour, x, y, z, a, b = a, c = a, fine = 18) =>
  paint(new THREE.SphereGeometry(1, fine, Math.round(fine * 0.7)).scale(a, b, c).translate(x, y, z), colour);
const cone = (colour, r, h, place) => paint(place(new THREE.ConeGeometry(r, h, 14)), colour);
const both = (make) => [make(-1), make(1)];
const mesh = (...parts) => new THREE.Mesh(mergeGeometries(parts.flat()), soft);

const eyes = (y, x = 0.105, z = 0.245) =>
  both((s) => [
    ball(ink, s * x, y, z, 0.036, 0.05, 0.022, 10),
    ball("#fffdf4", s * x - 0.01, y + 0.018, z + 0.018, 0.012, 0.012, 0.01, 6),
  ]).flat();
const head = (colour) => ball(colour, 0, 0.66, 0, 0.285, 0.25, 0.255, 24);
const torso = (colour) => ball(colour, 0, 0.29, 0, 0.18, 0.21, 0.165);
const arms = (colour) => both((s) => ball(colour, s * 0.175, 0.33, 0.04, 0.05, 0.095, 0.055, 10));

const looks = {
  cat: () => ({
    fixed: mesh(
      head("#ff7636"), torso("#ff7636"), arms("#ff7636"), eyes(0.66),
      both((s) => cone("#ff7636", 0.105, 0.2, (g) => g.rotateZ(-s * 0.3).translate(s * 0.17, 0.9, 0))),
      both((s) => cone("#ff9659", 0.06, 0.12, (g) => g.rotateZ(-s * 0.3).translate(s * 0.168, 0.89, 0.052))),
      ball("#ffb48c", 0, 0.27, 0.075, 0.115, 0.14, 0.105),
    ),
    foot: "#e9652a",
    tail: mesh([0, 1, 2, 3, 4].map((i) => ball("#ff7636", 0, 0.02 + i * 0.075, -0.03 - Math.sin(i * 0.75) * 0.075, 0.048, 0.055, 0.048, 10))),
    tailAt: [0, 0.18, -0.15],
  }),
  heron: () => ({
    fixed: mesh(
      head("#b0552f"), torso("#b0552f"), eyes(0.65, 0.13, 0.225),
      ball("#1c302b", 0, 0.725, -0.03, 0.278, 0.212, 0.247, 24),
      cone("#1c302b", 0.07, 0.24, (g) => g.rotateX(-1.15).translate(0, 0.87, -0.2)),
      cone("#e9b949", 0.06, 0.2, (g) => g.rotateX(1.75).translate(0, 0.585, 0.32)),
      both((s) => ball("#8f4426", s * 0.165, 0.31, -0.02, 0.045, 0.14, 0.12, 12)),
      ball("#dba27c", 0, 0.27, 0.07, 0.11, 0.14, 0.105),
    ),
    foot: "#e9b949",
  }),
  squirrel: () => ({
    fixed: mesh(
      head("#b8602f"), torso("#b8602f"), arms("#b8602f"), eyes(0.69),
      both((s) => cone("#8f431d", 0.07, 0.18, (g) => g.rotateZ(-s * 0.25).translate(s * 0.165, 0.91, 0))),
      ball("#ffe9c9", 0, 0.575, 0.15, 0.16, 0.105, 0.125),
      ball(ink, 0, 0.625, 0.27, 0.028, 0.02, 0.02, 8),
      ball("#ffe9c9", 0, 0.27, 0.07, 0.115, 0.15, 0.11),
    ),
    foot: "#8f431d",
    tail: mesh(
      ball("#e39a5b", 0, 0.12, -0.05, 0.1, 0.15, 0.09), ball("#e39a5b", 0, 0.33, -0.1, 0.125, 0.17, 0.11),
      ball("#e39a5b", 0, 0.52, -0.05, 0.11, 0.1, 0.12), ball("#f0b77f", 0, 0.55, 0.0, 0.07, 0.07, 0.08, 12),
    ),
    tailAt: [0, 0.1, -0.15],
  }),
  dog: () => ({
    fixed: mesh(
      head("#ffdc9a"), torso("#ffdc9a"), arms("#ffdc9a"), eyes(0.69, 0.11),
      ball("#f6bd68", 0.1, 0.715, 0.03, 0.195, 0.2, 0.19),
      both((s) => ball("#a9572b", s * 0.275, 0.63, 0.0, 0.065, 0.165, 0.105, 14)),
      ball("#fff6e2", 0, 0.575, 0.17, 0.135, 0.095, 0.12),
      ball(ink, 0, 0.625, 0.275, 0.042, 0.03, 0.03, 10),
      ball("#fff6e2", 0, 0.27, 0.07, 0.115, 0.14, 0.11),
    ),
    foot: "#f6bd68",
    tail: mesh([0, 1, 2].map((i) => ball("#f6bd68", 0, 0.03 + i * 0.065, -0.03 - i * 0.03, 0.045, 0.055, 0.045, 10))),
    tailAt: [0, 0.27, -0.14],
  }),
  butterfly: () => ({
    fixed: mesh(
      ball("#ffd07a", 0, 0.62, 0, 0.215, 0.205, 0.2, 22), ball("#f3bd5c", 0, 0.33, -0.01, 0.11, 0.17, 0.105), eyes(0.625, 0.08, 0.185),
      both((s) => [
        ball(ink, s * 0.07, 0.85, 0.02, 0.012, 0.075, 0.012, 8), ball(ink, s * 0.09, 0.93, 0.02, 0.028, 0.028, 0.028, 8),
      ]).flat(),
    ),
    wing: (s) => mesh(
      ball("#5f93c9", s * 0.23, 0.12, 0, 0.21, 0.2, 0.03), ball("#8fb9e2", s * 0.17, -0.12, 0, 0.145, 0.14, 0.028),
      ball("#ffdf9b", s * 0.27, 0.16, 0.022, 0.065, 0.065, 0.016, 10), ball("#ffdf9b", s * 0.27, 0.16, -0.022, 0.065, 0.065, 0.016, 10),
    ),
  }),
};

export const kinds = ["cat", "dog", "squirrel", "butterfly", "heron"];
export function animal(kind) {
  const look = looks[kind](), body = new THREE.Group(), model = new THREE.Group();
  model.add(body);
  body.add(look.fixed);
  const feet = look.foot
    ? [-1, 1].map((s) => {
        const f = mesh(ball(look.foot, 0, 0, 0.025, 0.07, 0.05, 0.1, 12));
        f.position.set(s * 0.09, 0.05, 0);
        model.add(f);
        return f;
      })
    : [];
  if (look.tail) {
    look.tail.position.set(...look.tailAt);
    body.add(look.tail);
  }
  const wings = look.wing
    ? [-1, 1].map((s) => {
        const w = look.wing(s);
        w.position.set(s * 0.05, 0.42, -0.08);
        body.add(w);
        return w;
      })
    : [];
  return {
    model,
    // step: how far along its walk, in paces. going: 0 standing, 1 walking.
    pose(step, going, time) {
      const swing = Math.sin(step * Math.PI);
      feet.forEach((f, i) => {
        const s = (i ? -1 : 1) * swing;
        f.position.z = s * 0.085 * going;
        f.position.y = 0.05 + Math.max(0, Math.cos(step * Math.PI) * (i ? -1 : 1)) * 0.035 * going;
      });
      const breath = Math.sin(time * 1.7) * 0.006;
      body.position.y = (wings.length ? 0.1 + Math.sin(time * 1.3) * 0.02 : 0) + Math.abs(swing) * 0.014 * going + breath;
      body.rotation.z = swing * 0.035 * going;
      if (look.tail) look.tail.rotation.z = Math.sin(time * 1.5) * 0.16;
      wings.forEach((w, i) => (w.rotation.y = (i ? 1 : -1) * (0.35 + Math.sin(time * 3.4) * 0.3)));
    },
  };
}
