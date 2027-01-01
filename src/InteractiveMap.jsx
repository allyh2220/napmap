import React, { useEffect, useRef, useState } from "react";
import {
  Armchair,
  Trees,
  BookOpen,
  Users,
  Lock,
} from "lucide-react";
import { available } from "./model";
import { StatusMark, statuses } from "./Status";
import Stage from "./map3d/Stage";
import { WeatherScene, WeatherSign } from "./Weather.jsx";
import { canopy, edge, paths, woods } from "./map3d/gardenPlan.js";
function Tree({ x, y, r = 28 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 30})`}>
      <circle cx="4" cy="6" r="31" fill="#647f5425" />
      {["#90ae83", "#a6bf8f", "#bbce9e", "#ccdaaf"].map((c, i) => (
        <circle key={i} cx={i * -3} cy={-3 * i} r={30 - i * 4} fill={c} />
      ))}
      <path
        d="M0 17V-14M0 6L12 -5M0 0L-10 -8"
        stroke="#789765"
        opacity=".6"
        strokeWidth="2"
        fill="none"
      />
    </g>
  );
}
export default function InteractiveMap({
  spaces,
  selected,
  onSelect,
  floor,
  h,
  t,
  weather,
}) {
  const plan = useRef(null);
  // The plan stretches to fill the screen; keep its labels in proportion.
  useEffect(() => {
    const watch = new ResizeObserver(([{ contentRect: { width, height } }]) => {
      const x = width / 800,
        y = height / 520,
        size = Math.min(1, Math.max(0.72, x));
      plan.current?.style.setProperty("--label-x", size / x);
      plan.current?.style.setProperty("--label-y", size / y);
    });
    watch.observe(plan.current);
    return () => watch.disconnect();
  }, []);
  // The garden is a 3D scene, seen through the same window as the drawing.
  const [flat, fallBack] = useState(false),
    [view, setView] = useState(null),
    [ready, setReady] = useState(false);
  const deep = !floor && !flat;
  useEffect(() => {
    if (!deep) return;
    const fit = () => {
      if (!plan.current) return;
      const p = plan.current.getBoundingClientRect(),
        s = plan.current.closest(".scene").getBoundingClientRect(),
        unit = 800 / p.width;
      if (p.width) setView([(s.x - p.x) * unit, (s.y - p.y) * unit, s.width * unit, s.height * unit]);
    };
    const watch = new ResizeObserver(fit);
    watch.observe(plan.current);
    watch.observe(plan.current.closest(".scene"));
    return () => watch.disconnect();
  }, [deep]);
  return (
    <div className="scene">
      {deep && view && (
        <Stage name="garden" box={view} onState={(s) => (s === "failed" ? fallBack(true) : setReady(true))} />
      )}
      {/* Weather only matters outdoors. */}
      {!floor && <WeatherScene now={weather} />}
      {!floor && <WeatherSign now={weather} t={t} />}
      <div className="scroll">
        <div className="plan" ref={plan}>
          {floor > 2 ? (
            <StudyPlan floor={floor} t={t} />
          ) : floor ? (
            <GroundPlan t={t} />
          ) : (
            <>
              {flat && <Garden />}
              {deep && ready && (
                <svg className="branches" viewBox="0 0 800 520" aria-hidden="true">
                  <Branches />
                </svg>
              )}
            </>
          )}
          {floor === 6 &&
            offices.map(({ room, x, y, w, h }) => (
              <div
                className="officeLabel"
                key={room}
                style={{
                  left: x / 8 + "%",
                  top: y / 5.2 + "%",
                  width: w / 8 + "%",
                  height: h / 5.2 + "%",
                }}
              >
                <strong>{room}</strong>
                <span>
                  {room === 5165
                    ? t("會議室兼所長室", "Meeting room / Director’s office")
                    : t("教師研究室", "Faculty office")}
                </span>
              </div>
            ))}
          {spaces.map((s) => {
            const Icon =
              s.floor && s.room && s.room !== "5154"
                ? BookOpen
                : !floor
                  ? Trees
                  : [Armchair, Users, BookOpen, Armchair][
                      Number(s.id.slice(-1)) - 1
                    ] || Armchair;
            const occupied =
              s.people ??
              (s.seats != null && s.free != null
                ? Math.max(0, s.seats - s.free)
                : null);
            const status = (s.blocked
              ? "reserved"
              : s.reviewIn === 0 || s.free == null
              ? "pending"
              : available(s, h)
              ? s.free <= 2
              ? "low"
              : ""
              : "full");
            return (
              <button
                key={s.id}
                className={
                  "pin " +
                  status +
                  (selected === s.id ? " active" : "")
                }
                style={{ left: s.x + "%", top: s.y + "%" }}
                aria-label={`${t(...s.name)} · ${t(...statuses[status].name)} · ${
                  occupied == null
                    ? t("人數待確認", "occupancy unverified")
                    : occupied + " " + t("人", "people")
                }`}
                onClick={() => onSelect(s.id)}
              >
                <StatusMark status={status} />
                <i>
                  <Icon size={21} />
                </i>
                <b>
                  {s.blocked &&
                    (s.next.event
                      ? t("活動 · ", "Event · ")
                      : t("課程 · ", "Class · "))}
                  {s.access === "icid" && <Lock size={12} />}
                  {s.room && s.floor
                    ? s.room === "5154"
                      ? "5154 Open Space"
                      : s.room === "6.5"
                        ? "6.5F"
                        : s.room
                    : t(...s.name)}
                </b>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
const offices = [
  ...[5165, 5164, 5163, 5162, 5161].map((room, i) => ({
    room,
    x: 105,
    y: 119 + i * 76,
    w: 232,
    h: 76,
  })),
  ...[5168, 5167, 5166].map((room, i) => ({
    room,
    x: 408,
    y: 183 + i * 92,
    w: 117,
    h: 92,
  })),
];
// Line symbols for restrooms and stairs, as on architectural drawings. The name
// is kept for screen readers.
const symbols = {
  wc: {
    name: ["洗手間", "Restroom"],
    d: "M0-15V15M-12-9.500a3 3 0 1 0 .01 0M-15.500-1.500h7V6h-1.700v8.500h-3.600V6h-1.700ZM12-9.500a3 3 0 1 0 .01 0M10.300-1.500h3.400L17 7.500h-3v7h-4v-7H7Z",
  },
  stairs: {
    name: ["樓梯", "Stairs"],
    d: "M-16 13H16V-11H9.600V-5H3.200V1H-3.200V7H-9.600V13M-15.500 1L-3-10.500M-8.700-11H-2.500V-4.800",
  },
};
function PlanIcon({ kind, x, y, t }) {
  const { name, d } = symbols[kind];
  return (
    <g transform={`translate(${x} ${y})`}>
      <path className={"planIcon " + kind} d={d} role="img" aria-label={t(...name)} />
    </g>
  );
}
function StudyPlan({ floor, t }) {
  const five = floor === 5;
  const box = (x, y, w, h, label, color = "#d5e8dc") => (
    <g key={x + ":" + y}>
      <rect
        {...{ x, y, width: w, height: h }}
        fill={color}
        stroke="#567669"
        strokeWidth="3"
      />
      {React.isValidElement(label) ? (
        React.cloneElement(label, { x: x + w / 2, y: y + h / 2 })
      ) : (
        <text
          x={x + w / 2}
          y={y + h / 2 + 6}
          textAnchor="middle"
          fill="#516764"
          fontSize="18"
        >
          {label}
        </text>
      )}
    </g>
  );
  return (
    <svg viewBox="0 0 800 520" preserveAspectRatio="none">
      <defs>
        <pattern id="steps" width="10" height="8" patternUnits="userSpaceOnUse">
          <rect width="10" height="8" fill="#ffdab1" />
          <path d="M0 0H10" stroke="#ef8652" strokeOpacity=".6" strokeWidth="2" />
        </pattern>
      </defs>
      <rect width="800" height="520" fill="#e6eddf" />
      <rect
        x="103"
        y="18"
        width="584"
        height="487"
        rx="8"
        fill="#fffdf6"
        stroke="#758982"
        strokeWidth="6"
      />
      {box(105, 20, 289, 50, <PlanIcon kind="wc" t={t} />, "#e9eee1")}
      {box(394, 20, 113, 50, t("電梯", "Lift"), "#e9eee1")}
      {box(507, 20, 178, 50, t("茶水間", "Pantry"), "#e9eee1")}
      {box(105, 70, 305, 49, <PlanIcon kind="stairs" t={t} />, "url(#steps)")}
      {box(510, 70, 175, 113, <PlanIcon kind="stairs" t={t} />, "url(#steps)")}
      {five ? (
        <>
          {box(105, 239, 305, 104)}
          {box(105, 343, 305, 104)}
          {box(
            105,
            447,
            305,
            56,
            t("5151 行政辦公室", "5151 Office"),
            "#cddfc7",
          )}
          {[183, 282, 381].map((y) => box(510, y, 175, 99))}
          {box(410, 480, 275, 23, "", "url(#steps)")}
        </>
      ) : (
        <>
          {offices.map(({ x, y, w, h }) => box(x, y, w, h, "", "#e9e7df"))}
          {box(551, 183, 142, 220, "", "#cddfc7")}
          {box(551, 403, 142, 91, <PlanIcon kind="stairs" t={t} />, "url(#steps)")}
          {box(337, 459, 188, 44, "", "url(#steps)")}
        </>
      )}
    </svg>
  );
}
function GroundPlan({ t }) {
  return (
    <svg viewBox="0 0 800 520" preserveAspectRatio="none">
      <rect width="800" height="520" fill="#e7eedc" />
      <rect
        x="100"
        y="16"
        width="570"
        height="488"
        rx="5"
        fill="#fffdf6"
        stroke="#81918c"
        strokeWidth="6"
      />
      <path d="M110 105V450" stroke="#dcdfc9" strokeWidth="60" />
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(142 ${90 + i * 177})`}>
          <rect
            width="340"
            height="177"
            fill={i ? "#f9ecd4" : "#dbe9e8"}
            stroke="#82948d"
            strokeWidth="5"
          />
          <path d="M340 110v46" stroke="#fffdf6" strokeWidth="7" />
        </g>
      ))}
      <g fontSize="21" textAnchor="middle" fill="#48645b">
        <text x="573" y="58">
          {t("電梯", "Lift")}
        </text>
        <text x="571" y="248">
          {t("走廊", "Hall")}
        </text>
      </g>
      <PlanIcon kind="wc" x={197} y={51} t={t} />
      <PlanIcon kind="stairs" x={361} y={51} t={t} />
      <PlanIcon kind="stairs" x={389} y={477} t={t} />
    </svg>
  );
}
// The banyan's limbs, seen through its leaves.
const Branches = () =>
  Array.from({ length: 12 }, (_, i) => (
    <path
      key={i}
      d={`M350 229 Q${300 + 60 * Math.cos(i)} ${220 + 60 * Math.sin(i)} ${350 + 169 * Math.cos(i * 2.4)} ${230 + 107 * Math.sin(i * 2.4)}`}
      stroke="#476239"
      opacity=".28"
      strokeWidth="7"
      strokeLinecap="round"
      fill="none"
    />
  ));
// Shown instead of the 3D garden on phones without WebGL.
function Garden() {
  return (
    <svg viewBox="0 0 800 520" preserveAspectRatio="none">
      <defs>
        <radialGradient id="grass">
          <stop stopColor="#e1ebbd" />
          <stop offset="1" stopColor="#b8d29e" />
        </radialGradient>
        <g id="bench">
          <rect
            x="-48"
            y="-12"
            width="96"
            height="37"
            rx="6"
            fill="#47664044"
          />
          {[-37, 32].map((x) => (
            <rect key={x} x={x} y="-20" width="6" height="40" fill="#58645e" />
          ))}
          {[-17, -5, 7].map((y) => (
            <rect
              key={y}
              x="-46"
              y={y}
              width="92"
              height="10"
              rx="2"
              fill="#ba8653"
              stroke="#8b5d34"
            />
          ))}
        </g>
      </defs>
      <rect x="-700" y="-700" width="2200" height="1920" fill="url(#grass)" />
      <path
        d={paths.join("")}
        fill="none"
        stroke="#efe4c9"
        strokeWidth="50"
      />
      {woods.map((tree) => (
        <Tree key={tree.x + ":" + tree.y} {...tree} />
      ))}
      {edge.map((tree, i) => (
        <Tree key={i} {...tree} />
      ))}
      <ellipse cx="364" cy="244" rx="245" ry="157" fill="#47603833" />
      {canopy.map(({ i, x, y }) => {
        return (
          <g
            key={i}
            transform={`translate(${x} ${y})`}
          >
            <circle
              r={63 + (i % 5)}
              fill={["#679462", "#749c59", "#90af65", "#83a962"][i % 4]}
            />
            <circle cx="-10" cy="-13" r="47" fill="#c0d780" opacity=".33" />
          </g>
        );
      })}
      <Branches />
      <use href="#bench" transform="translate(546 330) rotate(-12)" />
    </svg>
  );
}
