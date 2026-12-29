import React, { useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

// 240 × 176 pixel grid. Keep the forecourt at (120, 137) clear for a future sprite.
export function draw(canvas, extended = false) {
  const g = canvas.getContext("2d");
  const dark = "#163e36",
    light = "#fff4cc",
    path = "#f4d6a0",
    shade = "#66985e";
  let seed = 5152;
  const rand = (n) =>
    Math.floor(((seed = (seed * 16807) % 2147483647) / 2147483647) * n);
  function box(x, y, w, h, c) {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  }
  function disc(x, y, r, c, h = r) {
    for (let i = -h; i <= h; i++) {
      const a = Math.round(r * Math.sqrt(1 - (i * i) / h / h));
      box(x - a, y + i, a * 2 + 1, 1, c);
    }
  }
  function tree(x, y, r) {
    disc(x + 3, y, r + 2, shade, 4);
    box(x - 2, y - 10, 5, 12, dark);
    box(x - 1, y - 9, 2, 10, "#ad6740");
    const green = rand(2)
      ? ["#266451", "#429058", "#78b95c", "#b7d963"]
      : ["#205546", "#318466", "#58ab66", "#91ce6a"];
    for (const [dx, dy, size] of [
      [0, -r - 2, r],
      [-r * 0.45, -r - 3, r * 0.7],
      [r * 0.45, -r - 4, r * 0.68],
      [0, -r * 1.6 - 3, r * 0.7],
    ]) {
      let a = x + Math.round(dx),
        b = y + Math.round(dy),
        s = Math.round(size);
      disc(a, b, s + 1, dark);
      disc(a, b, s, green[0]);
      disc(a, b - 2, s - 1, green[1]);
      disc(a - 1, b - 3, s - 3, green[2]);
      for (let i = 0; i < s; i++)
        box(a - rand(s) + 2, b - rand(s) + 1, 2, 1, green[3]);
    }
  }
  function bench(x, y) {
    box(x + 1, y + 3, 16, 5, shade);
    box(x, y, 15, 7, dark);
    for (let i = 0; i < 3; i++)
      box(x + 1, y + i * 2, 13, 1, i ? "#dc7744" : "#ffc470");
    box(x + 2, y + 7, 2, 2, dark);
    box(x + 11, y + 7, 2, 2, dark);
  }

  box(0, 0, 240, 176, "#acd878");
  for (let i = 0; i < 1200; i++)
    box(rand(240), rand(176), rand(3) + 1, 1, rand(2) ? "#cbe78b" : "#8ac567");
  for (const x of [32, 197, 108]) {
    box(x - 2, 0, 16, 176, shade);
    box(x, 0, 12, 176, path);
  }
  for (const y of [12, 120]) {
    box(0, y, 240, 15, shade);
    box(0, y, 240, 13, path);
    box(0, y, 240, 1, light);
  }
  box(89, 111, 62, 38, path);
  for (let y = 113; y < 149; y += 5)
    for (let x = 91 + (y % 2) * 4; x < 148; x += 9)
      box(x, y, 8, 4, rand(3) ? "#fbe4b4" : "#efd09b");
  box(0, 148, 240, 28, "#658180");
  box(0, 148, 240, 3, light);
  box(0, 151, 240, 2, dark);
  for (let x = 0; x < 240; x += 18) box(x, 164, 9, 1, "#ffda8f");
  for (let x = 103; x < 138; x += 5) box(x, 154, 3, 22, light);
  for (let x = -4; x < 259; x += 18) tree(x, rand(6) + 10, 9);
  for (let y = 29; y < 124; y += 18) {
    tree(18, y, 11);
    tree(223, y, 12);
  }
  // Recessed windows and a stepped, sunlit rooftop.
  function wing(x, y, w, depth, floors) {
    const top = y + depth,
      bottom = top + floors * 11 + 3;
    box(x + 6, y + 7, w + 2, bottom - y - 1, shade);
    box(x, y, w, bottom - y, dark);
    box(x + 1, top, w - 2, bottom - top - 1, "#b85b3d");
    for (let j = 0; j < floors; j++) {
      const b = top + j * 11;
      box(x + 1, b, w - 2, 2, "#ffca86");
      box(x + 1, b + 2, w - 2, 1, "#8c4735");
      for (let k = x + 4; k < x + w - 8; k += 10) {
        box(k, b + 3, 8, 7, dark);
        box(k + 1, b + 4, 6, 5, "#40767b");
        box(k + 1, b + 5, 3, 4, "#8cd5be");
        box(k + 1, b + 5, 1, 2, light);
        box(k + 5, b + 4, 1, 5, dark);
        box(k - 1, b + 10, 10, 1, "#ec925e");
      }
    }
    box(x + 1, y + 1, w - 2, depth - 2, light);
    box(x + 4, y + 4, w - 8, depth - 7, "#ce9464");
    box(x + 5, y + 6, w - 10, depth - 10, "#eabf88");
    for (let k = x + 8; k < x + w - 6; k += 8)
      box(k, y + 6, 1, depth - 10, "#dbab79");
    for (const k of [x + 7, x + w - 17]) {
      box(k + 2, y + 9, 11, 7, "#b88865");
      box(k, y + 7, 10, 7, dark);
      box(k + 1, y + 8, 8, 4, light);
      box(k + 3, y + 9, 4, 2, "#69928a");
    }
  }
  wing(54, 21, 132, 25, 6);
  wing(49, 42, 36, 18, 5);
  wing(155, 42, 36, 18, 5);
  box(95, 97, 50, 19, dark);
  box(98, 101, 44, 14, "#367376");
  for (let x = 100; x < 142; x += 7) {
    box(x, 103, 5, 12, "#79b9ac");
    box(x, 103, 1, 12, light);
  }
  box(111, 104, 18, 12, dark);
  box(120, 105, 1, 10, "#4a8b83");
  box(90, 92, 60, 12, dark);
  box(91, 93, 58, 2, light);
  [
    "111011101110110",
    "010010000100101",
    "010010000100101",
    "010010000100101",
    "111011101110110",
  ].forEach((row, i) =>
    [...row].forEach((v, k) => {
      if (v === "1") box(105 + k * 2, 96 + i, 2, 1, light);
    }),
  );
  for (let i = 0; i < 3; i++) {
    box(97 - i, 116 + i * 2, 46 + 2 * i, 2, "#c39470");
    box(97 - i, 116 + i * 2, 46 + 2 * i, 1, light);
  }
  for (const x of [58, 167]) bench(x, 137);
  for (const x of [40, 79, 161, 200]) tree(x, 118, 10);
  for (const x of [7, 25, 44, 86, 155, 196, 215, 237]) tree(x, 148, 8);
  for (const x of [0, 22, 44, 68, 170, 194, 219, 240]) tree(x, 188, 13);
  for (const x of [52, 171])
    for (let i = 0; i < 16; i++)
      box(x + rand(18), 116 + rand(4), 2, 2, rand(2) ? light : "#ff7439");
  for (const x of [95, 144]) {
    box(x, 128, 2, 12, dark);
    box(x - 2, 125, 6, 6, dark);
    box(x - 1, 126, 4, 4, "#ffe889");
    box(x - 3, 124, 8, 1, dark);
  }
  if (extended) {
    box(0, 176, 240, 74, "#aad878");
    for (let i = 0; i < 650; i++)
      box(rand(240), 176 + rand(74), 2, 1, rand(2) ? "#cbe78b" : "#8ac567");
    box(103, 176, 35, 74, path);
    box(0, 231, 240, 10, path);
    wing(16, 184, 68, 17, 3);
    for (const [x, y] of [
      [164, 204],
      [211, 205],
      [184, 217],
      [191, 195],
      [224, 231],
      [154, 231],
    ])
      tree(x, y, 16);
    for (let x = 0; x < 255; x += 16) tree(x, 254, 9);
  }
}
export default function Campus({ go, t }) {
  const canvas = useRef(null);
  useEffect(() => {
    draw(canvas.current);
  }, []);
  return (
    <main className="welcome campus">
      <section className="entry poster">
        <div className="campusHeading">
          <button
            onClick={() => go(-1)}
            aria-label={t("返回封面", "Back to cover")}
          >
            <ArrowLeft />
          </button>
          <div>
            <small>NCKU × ICID</small>
            <h1>{t("規劃設計大樓", "Planning & Design")}</h1>
          </div>
        </div>
        <div className="campusScene">
          <canvas
            ref={canvas}
            width="240"
            height="176"
            role="img"
            aria-label={t(
              "創產所大樓與入口廣場像素俯瞰圖",
              "Pixel overview of the ICID building and plaza",
            )}
          />
          <svg
            className="catBeacon"
            viewBox="0 0 24 27"
            shapeRendering="crispEdges"
            aria-hidden="true"
          >
            <path
              fill="#103e31"
              d="M2 0H22V2H24V20H22V22H16V24H14V26H10V24H8V22H2V20H0V2H2Z"
            />
            <path fill="#fff5d4" d="M2 2H22V20H14V22H10V20H2Z" />
            <path
              fill="#ff7636"
              d="M5 5H7V7H9V8H15V7H17V5H19V16H17V18H7V16H5Z"
            />
            <path fill="#103e31" d="M7 12H11V14H7ZM13 12H17V14H13Z" />
          </svg>
        </div>
        <div className="campusFoot">
          <small>
            {t("成大創產所 · 校園示意", "ICID · Campus illustration")}
          </small>
          <button className="begin" onClick={() => go(0)}>
            {t("確認進入", "Enter building")}
            <ArrowRight />
          </button>
        </div>
      </section>
    </main>
  );
}
