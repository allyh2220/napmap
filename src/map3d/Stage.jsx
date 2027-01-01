import React, { useEffect, useLayoutEffect, useRef, useState } from "react";

// Shows a 3D scene behind the pins. Each scene is made once and kept, with its
// own canvas, which moves in and out of the page with the screen.
const makers = {
  campus: () => import("./campusScene.js").then((m) => m.createCampus()),
  // Needs the campus first, to know where the paths and obstacles are.
  strollers: () =>
    Promise.all([prepare("campus"), import("./strollers.js")]).then(([campus, m]) =>
      m.createStrollers(campus.ground),
    ),
  garden: () => import("./gardenScene.js").then((m) => m.createGarden()),
};
const made = {};
export const prepare = (name) =>
  (made[name] ??= makers[name]().then((scene) => (made[name].scene = scene)));

// box: the window onto the scene, as [x, y, width, height]. marks: what to
// highlight. onState tells the screen "ready", or "failed" without WebGL.
export default function Stage({ name, box, marks, onState }) {
  const holder = useRef(null);
  const [scene, set] = useState(() => made[name]?.scene || null);
  const window_ = useRef(box);
  window_.current = box;
  useEffect(() => {
    let here = true;
    prepare(name).then(
      (s) => here && (set(s), onState?.("ready")),
      (e) => {
        console.warn("3D map unavailable, showing the flat map.", e);
        if (here) onState?.("failed");
      },
    );
    return () => {
      here = false;
    };
  }, []);
  useLayoutEffect(() => {
    if (!scene) return;
    const el = holder.current;
    el.append(scene.canvas);
    const fit = () => {
      scene.resize(el.clientWidth, el.clientHeight);
      scene.view(...window_.current);
    };
    fit();
    scene.start?.();
    const watch = new ResizeObserver(fit);
    watch.observe(el);
    return () => {
      watch.disconnect();
      scene.stop?.();
      scene.canvas.remove();
    };
  }, [scene]);
  const mark = JSON.stringify(marks || null);
  useLayoutEffect(() => {
    if (marks) scene?.mark?.(marks.places, marks.found);
  }, [scene, mark]);
  // Drawn in the same moment as the pins, so they never drift apart.
  useLayoutEffect(() => {
    scene?.view(...box);
  }, [scene, ...box]);
  return <div className={"stage " + name + (scene ? " ready" : "")} ref={holder} aria-hidden="true" />;
}
