import { useEffect, useRef, useState } from "react";
import { campuses } from "./campus.js";
import { bounds, project, unproject } from "./map3d/projection.js";
// Pan and zoom for the campus map. The view is a window onto the tilted map,
// see map3d/projection.js. Points go in and come out in map units.
const area = bounds(
  campuses.flatMap((c) => c.poly.map(([x, y]) => ({ x, y }))),
  25,
);
const closest = 84;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const between = (n, a, b) => Math.min(Math.max(n, a), b);

// frame: ratio is height / width of the map on screen; cover is the share of
// its height hidden behind the panel at the bottom, top the share behind the
// search and the location message. While placing a pin, top doesn't count.
const above = (frame) => (frame.free ? 0 : frame.top || 0);
const widest = (frame) =>
  Math.max(area.w, area.h / (frame.ratio * (1 - frame.cover)));

function clamp({ cx, cy, w }, frame) {
  w = between(w, closest, widest(frame));
  const h = w * frame.ratio,
    hidden = h * frame.cover,
    over = h * above(frame);
  // Keep the visible centre inside campus even when the entire map fits.
  const fit = (c, size, from, all) => {
    const margin = Math.min(size * 0.14, all * 0.18);
    return between(c, from + margin, from + all - margin);
  };
  // While placing a pin, the middle of the screen can reach every edge.
  if (frame.free)
    return {
      w,
      cx: between(cx, area.x, area.x + area.w),
      cy: between(cy, area.y + hidden / 2, area.y + area.h + hidden / 2),
    };
  return {
    w,
    cx: fit(cx, w, area.x, area.w),
    cy: fit(cy, h - hidden - over, area.y + (hidden - over) / 2, area.h),
  };
}
// Opens close in, but always wide enough to show every given point.
function around(list, frame) {
  const points = list.map((p) => project(p));
  const xs = points.map((p) => p.x),
    ys = points.map((p) => p.y);
  const x0 = Math.min(...xs),
    x1 = Math.max(...xs),
    y0 = Math.min(...ys),
    y1 = Math.max(...ys),
    open = frame.ratio * (1 - frame.cover - above(frame));
  const w = Math.max(510, 340 / open, x1 - x0 + 130, (y1 - y0 + 130) / open);
  return clamp(
    {
      w,
      cx: (x0 + x1) / 2,
      cy: (y0 + y1) / 2 + (w * frame.ratio * (frame.cover - above(frame))) / 2,
    },
    frame,
  );
}

export function useMapView(start) {
  const frame = useRef({ ratio: 1.6, cover: 0.3 });
  const [view, set] = useState(() => around(start, frame.current));
  const svg = useRef(null),
    panel = useRef(null),
    points = useRef(start),
    fingers = useRef(new Map()),
    dragged = useRef(false),
    touched = useRef(false),
    live = useRef(view),
    flight = useRef(0),
    // The place to keep centred above the panel, until the map is moved.
    held = useRef(null),
    opened = useRef(Date.now());
  live.current = view;
  // Glides to a new view. The first step is taken at once.
  function fly(to, time = 480) {
    cancelAnimationFrame(flight.current);
    const from = live.current;
    if (calm() || Date.now() - opened.current < 900) return set(to);
    const start = performance.now() - 40;
    const frameAt = (now) => {
      const k = Math.min(1, (now - start) / time),
        e = k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2,
        w = from.w * (to.w / from.w) ** e,
        // Ties panning to zooming, so the target moves in a straight line.
        s = Math.abs(to.w - from.w) > 1 ? (from.w - w) / (from.w - to.w) : e;
      set(
        k === 1
          ? to
          : { w, cx: from.cx + (to.cx - from.cx) * s, cy: from.cy + (to.cy - from.cy) * s },
      );
      if (k < 1) flight.current = requestAnimationFrame(frameAt);
    };
    frameAt(performance.now());
  }
  const land = () => {
    cancelAnimationFrame(flight.current);
    held.current = null;
  };
  // The view with one point in the middle of the visible part of the map.
  const centred = ({ x, y, up = 0 }, w) => {
    const p = project({ x, y }, up);
    return clamp(
      { w, cx: p.x, cy: p.y + (w * frame.current.ratio * (frame.current.cover - above(frame.current))) / 2 },
      frame.current,
    );
  };
  const zoom = (by) => {
    touched.current = true;
    const v = live.current,
      w = between(v.w / by, closest, widest(frame.current));
    // Zooms on the chosen place, or on the middle of the visible map.
    if (held.current) {
      held.current.w = w;
      return fly(centred(held.current, w), 260);
    }
    const hidden = (frame.current.ratio * (frame.current.cover - above(frame.current))) / 2;
    fly(clamp({ w, cx: v.cx, cy: v.cy + (w - v.w) * hidden }, frame.current), 260);
  };
  useEffect(() => () => cancelAnimationFrame(flight.current), []);
  useEffect(() => {
    const el = svg.current,
      on = fingers.current;
    const spread = () => {
      const [a, b] = [...on.values()];
      return b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
    };
    const middle = () => {
      const all = [...on.values()];
      return {
        x: all.reduce((n, p) => n + p.x, 0) / all.length,
        y: all.reduce((n, p) => n + p.y, 0) / all.length,
      };
    };
    const wheel = (e) => {
      if (!e.deltaY || on.size) return;
      e.preventDefault();
      land();
      touched.current = true;
      const box = el.getBoundingClientRect();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? box.height : 1;
      const scale = Math.exp(between(e.deltaY * unit * (e.ctrlKey ? 0.009 : 0.002), -0.5, 0.5));
      const x = (e.clientX - box.left - box.width / 2) / box.width;
      const y = (e.clientY - box.top - box.height / 2) / box.width;
      set(v => {
        const w = between(v.w * scale, closest, widest(frame.current));
        return clamp({ w, cx: v.cx + x * (v.w - w), cy: v.cy + y * (v.w - w) }, frame.current);
      });
    };
    el.addEventListener("wheel", wheel, { passive: false });
    const down = (e) => {
      if (e.button !== 0) return;
      if (!on.size) dragged.current = false;
      on.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY });
    };
    const move = (e) => {
      const p = on.get(e.pointerId);
      if (!p) return;
      if (
        !dragged.current &&
        on.size < 2 &&
        Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < 7
      )
        return;
      if (el.hasPointerCapture(e.pointerId) === false)
        el.setPointerCapture(e.pointerId);
      el.classList.add("panning");
      dragged.current = touched.current = true;
      land();
      const from = middle(),
        gap = spread();
      on.set(e.pointerId, { ...p, x: e.clientX, y: e.clientY });
      const to = middle(),
        now = spread(),
        box = el.getBoundingClientRect();
      set((v) => {
        const unit = v.w / box.width,
          w = between(
            gap && now ? (v.w * gap) / now : v.w,
            closest,
            widest(frame.current),
          ),
          next = w / box.width;
        // Keep the spot under the fingers in place while zooming.
        const px = to.x - box.left - box.width / 2,
          py = to.y - box.top - box.height / 2;
        return clamp(
          {
            w,
            cx: v.cx - (to.x - from.x) * unit + px * (unit - next),
            cy: v.cy - (to.y - from.y) * unit + py * (unit - next),
          },
          frame.current,
        );
      });
    };
    const up = (e) => {
      on.delete(e.pointerId);
      if (!on.size) el.classList.remove("panning");
    };
    const reset = () => { on.clear(); el.classList.remove("panning"); };
    window.addEventListener("blur", reset);
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      window.removeEventListener("blur", reset);
      el.removeEventListener("wheel", wheel);
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, []);
  // Measure the screen and the panel, and refit when either changes.
  useEffect(() => {
    const watch = new ResizeObserver(() => {
      if (!svg.current || !panel.current) return;
      const m = svg.current.getBoundingClientRect(),
        p = panel.current.getBoundingClientRect();
      const full = p.width > m.width * 0.8;
      // Pins stand above the ground, so they need a little more room on top.
      const heads = [...svg.current.parentElement.querySelectorAll(".mapSearch, .where")]
        .map((el) => el.getBoundingClientRect())
        .filter((b) => b.width > m.width * 0.5)
        .map((b) => (b.bottom - m.top + 34) / m.height);
      frame.current = {
        ...frame.current,
        ratio: m.height / m.width,
        top: between(Math.max(0, ...heads), 0, 0.3),
        cover: full ? between(p.height / m.height, 0, 0.6) : 0,
      };
      if (held.current) fly(centred(held.current, held.current.w), 300);
      else
        set((v) =>
          touched.current
            ? clamp(v, frame.current)
            : around(points.current, frame.current),
        );
    });
    watch.observe(svg.current);
    watch.observe(panel.current);
    const message = svg.current.parentElement.querySelector(".where");
    if (message) watch.observe(message);
    return () => watch.disconnect();
  }, []);
  const h = view.w * frame.current.ratio;
  return {
    svg,
    panel,
    zoom,
    show: (list) => {
      points.current = list;
      touched.current = false;
      land();
      fly(around(list, frame.current));
    },
    // Puts one point in the middle of the visible map.
    lookAt: (point, w) => {
      touched.current = true;
      land();
      const to = centred(point, w || live.current.w);
      live.current = to; // Several quick taps add up.
      set(to);
    },
    // Glides to a place and keeps it centred while the panel changes height.
    // exact: also moves out, if the map is closer than w.
    centre: (point, w, time, exact) => {
      land();
      touched.current = true;
      held.current = { ...point, w: exact ? w : Math.min(w, live.current.w) };
      fly(centred(point, held.current.w), time);
    },
    loosen: (free) => {
      frame.current.free = free;
      if (!free) set((v) => clamp(v, frame.current));
    },
    middle: unproject({ x: view.cx, y: view.cy - (h * frame.current.cover) / 2 }),
    // Map position of a pointer event.
    spot: (e) => {
      const b = svg.current.getBoundingClientRect(),
        unit = view.w / b.width;
      return unproject({
        x: view.cx + (e.clientX - b.x - b.width / 2) * unit,
        y: view.cy + (e.clientY - b.y - b.height / 2) * unit,
      });
    },
    window: [view.cx - view.w / 2, view.cy - h / 2, view.w, h],
    // Units per pixel, so labels and pins keep their size on screen.
    size: view.w / (svg.current?.clientWidth || 390),
    closest: view.w <= closest,
    furthest: view.w >= widest(frame.current) - 0.5,
    dragged,
    touched,
  };
}
