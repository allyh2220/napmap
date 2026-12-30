import { useEffect, useRef, useState } from "react";
// Pan and zoom for the campus map. The view is a window onto map units.
const area = { x: 150, y: 215, w: 705, h: 830 };
const closest = 190;
const between = (n, a, b) => Math.min(Math.max(n, a), b);

// frame: ratio is height / width of the map on screen; cover is the share of
// its height hidden behind the panel at the bottom.
const widest = ({ ratio, cover }) =>
  Math.max(area.w, area.h / (ratio * (1 - cover)));

function clamp({ cx, cy, w }, frame) {
  w = between(w, closest, widest(frame));
  const h = w * frame.ratio,
    hidden = h * frame.cover;
  const fit = (c, size, from, all) =>
    size >= all
      ? from + all / 2
      : between(c, from + size / 2, from + all - size / 2);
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
    cy: fit(cy, h, area.y, area.h + hidden),
  };
}
// Opens close in, but always wide enough to show every given point.
function around(points, frame) {
  const xs = points.map((p) => p.x),
    ys = points.map((p) => p.y);
  const x0 = Math.min(...xs),
    x1 = Math.max(...xs),
    y0 = Math.min(...ys),
    y1 = Math.max(...ys),
    open = frame.ratio * (1 - frame.cover);
  const w = Math.max(400, 400 / open, x1 - x0 + 130, (y1 - y0 + 130) / open);
  return clamp(
    {
      w,
      cx: (x0 + x1) / 2,
      cy: (y0 + y1) / 2 + (w * frame.ratio * frame.cover) / 2,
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
    touched = useRef(false);
  const zoom = (by) => {
    touched.current = true;
    set((v) => clamp({ ...v, w: v.w / by }, frame.current));
  };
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
    const down = (e) => {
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
      dragged.current = touched.current = true;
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
    const up = (e) => on.delete(e.pointerId);
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, []);
  // Measure the screen and the panel, and refit when either changes.
  useEffect(() => {
    const watch = new ResizeObserver(() => {
      const m = svg.current.getBoundingClientRect(),
        p = panel.current.getBoundingClientRect();
      const full = p.width > m.width * 0.8;
      frame.current = {
        ...frame.current,
        ratio: m.height / m.width,
        cover: full ? between(p.height / m.height, 0, 0.6) : 0,
      };
      set((v) =>
        touched.current
          ? clamp(v, frame.current)
          : around(points.current, frame.current),
      );
    });
    watch.observe(svg.current);
    watch.observe(panel.current);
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
      set(around(list, frame.current));
    },
    // Puts one point in the middle of the visible map.
    lookAt: ({ x, y }, w) => {
      touched.current = true;
      set((v) => {
        const size = w || v.w;
        return clamp(
          { w: size, cx: x, cy: y + (size * frame.current.ratio * frame.current.cover) / 2 },
          frame.current,
        );
      });
    },
    loosen: (free) => {
      frame.current.free = free;
      if (!free) set((v) => clamp(v, frame.current));
    },
    middle: { x: view.cx, y: view.cy - (h * frame.current.cover) / 2 },
    // Map position of a pointer event.
    spot: (e) => {
      const b = svg.current.getBoundingClientRect(),
        unit = view.w / b.width;
      return {
        x: view.cx + (e.clientX - b.x - b.width / 2) * unit,
        y: view.cy + (e.clientY - b.y - b.height / 2) * unit,
      };
    },
    box: [view.cx - view.w / 2, view.cy - h / 2, view.w, h].join(" "),
    // Units per pixel, so labels and pins keep their size on screen.
    size: view.w / (svg.current?.clientWidth || 390),
    closest: view.w <= closest,
    furthest: view.w >= widest(frame.current) - 0.5,
    dragged,
    touched,
  };
}
