// The animals that stroll over the campus map. They are decoration only: they
// stand for nobody, and know nothing about people, places or free spots.
// Drawn on a small layer of their own between the model and the pins, so the
// large model is never redrawn for them.
import * as THREE from "three";
import { centre, cos, flat, project, rise, sin } from "./projection.js";
import { animal, kinds } from "./animals.js";
import { walkways } from "./walkways.js";

const rest = 1 / 30; // 30 pictures a second is plenty for a slow walk.
const mix = (a, b, k) => a + (b - a) * k;
const limit = (n, a, b) => Math.min(b, Math.max(a, n));
const turnBy = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

export function createStrollers(ground) {
  const paths = walkways(ground), { nodes } = paths, up = ground.slab + 0.3;
  const canvas = document.createElement("canvas");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 6000);
  camera.position.set(sin * rise, flat, cos * rise).multiplyScalar(3000);
  camera.lookAt(0, 0, 0);
  // Leaning back a little shows more of the face from this high up.
  const lean = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(cos, 0, -sin), -0.46);
  const yaw = new THREE.Quaternion(), upright = new THREE.Vector3(0, 1, 0), front = Math.atan2(sin, cos);

  const herd = kinds.map((kind, i) => {
    const { model, pose } = animal(kind);
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: "#103e31", transparent: true, opacity: 0.2, depthWrite: false }),
    );
    shadow.renderOrder = -1;
    const holder = new THREE.Group();
    holder.add(model, shadow);
    holder.visible = false;
    scene.add(holder);
    return {
      kind, model, shadow, holder, pose,
      pace: [0.34, 0.42, 0.5, 0.38, 0.28][i], // Body lengths a second.
      calm: [5, 7, 4, 9, 6][i], // Seconds between pauses, on average.
      from: null, to: null, along: 0, heading: 0, look: 0, going: 0, step: i, wait: 0, until: 0, show: 0, leaving: false, away: i * 0.5,
    };
  });

  let view = [200, 300, 450, 800], wide = 390, high = 700, blocked = [], time = 0, still = false;
  const unit = () => view[2] / wide; // Map units in one screen pixel.
  // On screen they grow a little as the map comes closer: 21 to 38 pixels.
  const pixels = () => limit(mix(38, 21, (view[2] - 130) / 480), 21, 38);
  const wanted = () => (view[2] > 560 ? 5 : view[2] > 240 ? 4 : 3);
  // Room an animal needs beside it, so that it doesn't brush past walls.
  const elbow = () => limit(pixels() * unit() * 0.17, 1.5, 3.6);
  const screen = (p) => {
    const v = project(p, up);
    return { x: (v.x - view[0]) / unit(), y: (v.y - view[1]) / unit() };
  };
  // Is this spot free of pins, names, buttons and panels, and on the screen?
  function open(p, spare = 0) {
    const s = screen(p), size = pixels(), half = size * 0.36 + spare;
    if (s.x < half || s.x > wide - half || s.y < size + spare || s.y > high - spare - 4) return false;
    return !blocked.some((b) => s.x + half > b.x0 && s.x - half < b.x1 && s.y + 4 + spare > b.y0 && s.y - size - spare < b.y1);
  }
  const position = (a) => ({ x: mix(a.from.x, a.to.x, a.along), y: mix(a.from.y, a.to.y, a.along) });
  const gapTo = (a, p) => {
    if (!a.from) return Infinity;
    const s = screen(position(a)), q = screen(p);
    return Math.hypot(s.x - q.x, s.y - q.y);
  };
  function next(a, node, before) {
    const need = elbow(), list = node.next.filter((n) => n !== before && n.clear >= need && open(n, 3));
    const others = herd.filter((o) => o !== a && o.from && !o.leaving);
    const free = list.filter((n) => others.every((o) => gapTo(o, n) > pixels() * 1.1 || gapTo(o, n) > gapTo(o, node)));
    if (!free.length) return null;
    // Mostly straight on; now and then a gentle turn onto another path.
    const weight = free.map((n) => Math.exp(-Math.abs(turnBy(a.heading, Math.atan2(n.x - node.x, n.y - node.y))) * 1.8) + 0.02);
    let pick = Math.random() * weight.reduce((x, y) => x + y, 0);
    return free.find((n, i) => (pick -= weight[i]) <= 0) || free[0];
  }
  function appear(a) {
    const need = elbow();
    for (let i = 0; i < 90; i++) {
      const n = nodes[Math.floor(Math.random() * nodes.length)];
      if (n.clear < need || !open(n, 8) || herd.some((o) => o !== a && gapTo(o, n) < Math.min(wide, high) * 0.17)) continue;
      a.heading = Math.random() * 6.28;
      const to = next(a, n, null);
      if (!to) continue;
      Object.assign(a, { from: n, to, along: 0, leaving: false, wait: Math.random() * 1.5, until: 2 + Math.random() * a.calm });
      a.heading = a.look = Math.atan2(to.x - n.x, to.y - n.y);
      return;
    }
    a.away = 0.6;
  }
  function move(a, dt) {
    const size = pixels() * unit();
    if (a.wait > 0) {
      a.wait -= dt;
      a.going = Math.max(0, a.going - dt * 3.5);
      return;
    }
    if ((a.until -= dt) < 0) {
      a.wait = 1.2 + Math.random() * 2.8;
      a.until = a.calm * (0.6 + Math.random());
      // Sometimes it changes its mind and goes back.
      if (Math.random() < 0.25) [a.from, a.to, a.along] = [a.to, a.from, 1 - a.along];
      return;
    }
    a.going = Math.min(1, a.going + dt * 2);
    let far = a.pace * size * a.going * dt;
    a.step += (a.pace * a.going * dt) / 0.2;
    while (far > 0) {
      const long = Math.hypot(a.to.x - a.from.x, a.to.y - a.from.y) || 0.01, left = (1 - a.along) * long;
      if (far < left) {
        a.along += far / long;
        break;
      }
      far -= left;
      const on = next(a, a.to, a.from);
      if (!on) {
        // The end of the way, or something ahead: pause, then turn round.
        a.wait = 0.8 + Math.random() * 1.6;
        [a.from, a.to, a.along] = [a.to, a.from, 0];
        if (!open(a.to)) a.leaving = true;
        break;
      }
      [a.from, a.to, a.along] = [a.to, on, 0];
    }
    const to = Math.atan2(a.to.x - a.from.x, a.to.y - a.from.y);
    a.heading += turnBy(a.heading, to) * Math.min(1, dt * 3);
  }
  function tick(dt) {
    time += dt;
    let busy = herd.filter((a) => a.from && !a.leaving).length;
    for (const a of herd) {
      if (!a.from) {
        if ((a.away -= dt) <= 0 && busy < wanted()) {
          appear(a);
          if (a.from) busy++;
        }
        continue;
      }
      const p = position(a);
      if (!a.leaving && (busy > wanted() || !open(p) || a.from.clear < elbow() * 0.8)) {
        a.leaving = true;
        busy--;
      }
      if (!a.leaving && !still) move(a, dt);
      a.show = limit(a.show + (a.leaving ? -dt * 4 : dt * 2.5), 0, 1);
      if (a.leaving && !a.show) {
        a.from = null;
        a.away = 0.5 + Math.random() * 1.5;
      }
    }
  }
  function draw() {
    const [x, y, w, h] = view, size = pixels() * unit();
    camera.left = x - centre.x;
    camera.right = x + w - centre.x;
    camera.top = centre.y - y;
    camera.bottom = centre.y - y - h;
    camera.updateProjectionMatrix();
    for (const a of herd) {
      a.holder.visible = !!a.from && a.show > 0;
      if (!a.holder.visible) continue;
      const p = position(a), k = size * a.show ** 0.5;
      a.holder.position.set(p.x - centre.x, up, p.y - centre.y);
      a.model.scale.setScalar(k);
      // Turned a little towards the viewer, so its face can be seen.
      const glance = a.wait > 0 ? Math.sin(time * 0.9 + a.step) * 0.35 : 0;
      a.look += turnBy(a.look, front + turnBy(front, a.heading) * 0.68 + glance) * 0.16;
      a.model.quaternion.copy(lean).multiply(yaw.setFromAxisAngle(upright, a.look));
      a.shadow.scale.set(k * 0.27, 1, k * 0.2);
      a.shadow.rotation.y = front;
      a.shadow.position.set(cos * k * 0.06, 0, -sin * k * 0.06);
      a.shadow.material.opacity = 0.2 * a.show;
      a.pose(a.step, a.going, time);
    }
    renderer.render(scene, camera);
  }

  let loop = 0, last = 0, watching = 0;
  // Pins, names, buttons and panels, measured where they are on the screen.
  function measure() {
    const home = canvas.getBoundingClientRect(), map = canvas.closest(".campusView");
    if (!map || !home.width) return;
    blocked = [...map.querySelectorAll(".campusMap .zone, .campusMap .pinDot, .campusMap text, .campusMap .me .dot, .campusMap .newPin, .mapSearch, .where, .restPanel, .mapControls, .notYours, .weatherSign")]
      .map((el) => el.getBoundingClientRect())
      .filter((b) => b.width && b.right > home.left && b.left < home.right)
      .map((b) => ({ x0: b.left - home.left - 3, x1: b.right - home.left + 3, y0: b.top - home.top - 3, y1: b.bottom - home.top + 3 }));
  }
  function frame(now) {
    loop = requestAnimationFrame(frame);
    const dt = (now - last) / 1000;
    if (dt < rest * 0.9 || document.hidden) return;
    last = now;
    if ((watching += dt) > 0.2) {
      watching = 0;
      measure();
    }
    tick(Math.min(dt, 0.1));
    draw();
  }
  // For the tests: where everyone is.
  canvas.look = () => ({
    nodes: nodes.length,
    wanted: wanted(),
    herd: herd.filter((a) => a.from && !a.leaving && a.show > 0.9).map((a) => {
      const p = position(a), s = screen(p);
      return { kind: a.kind, x: p.x, y: p.y, clear: paths.clear(p.x, p.y), sx: s.x, sy: s.y, size: pixels() };
    }),
  });
  return {
    canvas,
    resize(w, h) {
      if (!w || !h) return;
      [wide, high] = [w, h];
      renderer.setSize(w, h, false);
    },
    // Follows the map while it is moved or zoomed.
    view(...box) {
      view = box;
      if (loop) draw();
    },
    start() {
      still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      measure();
      last = performance.now();
      cancelAnimationFrame(loop);
      loop = requestAnimationFrame(frame);
    },
    stop() {
      cancelAnimationFrame(loop);
      loop = 0;
    },
  };
}
