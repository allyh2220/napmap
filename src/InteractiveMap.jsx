import React, { useState } from "react";
import {
  Plus,
  Minus,
  Maximize,
  Armchair,
  Trees,
  BookOpen,
  Users,
  Lock,
} from "lucide-react";
import { available } from "./model";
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
}) {
  const [z, zoom] = useState(1);
  return (
    <div className="scene">
      <div className="scroll">
        <div
          className="plan"
          style={{ width: z * 100 + "%", height: z * 100 + "%" }}
        >
          {floor > 2 ? (
            <StudyPlan floor={floor} t={t} />
          ) : floor ? (
            <GroundPlan t={t} />
          ) : (
            <Garden />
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
            const walkers =
              occupied == null ? 0 : Math.min(3, Math.ceil(occupied / 2));
            return (
              <button
                key={s.id}
                className={
                  "pin " +
                  (s.blocked
                    ? "reserved"
                    : s.reviewIn === 0 || s.free == null
                      ? "pending"
                      : available(s, h)
                        ? s.free <= 2
                          ? "low"
                          : ""
                        : "full") +
                  (selected === s.id ? " active" : "")
                }
                style={{ left: s.x + "%", top: s.y + "%" }}
                aria-label={`${t(...s.name)} · ${
                  occupied == null
                    ? t("人數待確認", "occupancy unverified")
                    : occupied + " " + t("人", "people")
                }`}
                onClick={() => onSelect(s.id)}
              >
                {walkers > 0 && (
                  <span className="walkers" aria-hidden="true">
                    {Array.from({ length: walkers }, (_, i) => (
                      <svg
                        key={i}
                        className="walker"
                        viewBox="0 0 16 22"
                        style={{ "--walker-delay": `${i * -0.22}s` }}
                      >
                        <circle cx="8" cy="4" r="3" />
                        <path d="M8 8v5m0-4-4 3m4-3 4 3M8 13l-3 6m3-6 4 6" />
                      </svg>
                    ))}
                  </span>
                )}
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
      <div className="zoom">
        {[Plus, Minus, Maximize].map((Icon, i) => (
          <button
            key={i}
            aria-label={["Zoom in", "Zoom out", "Reset"][i]}
            onClick={() =>
              zoom(i === 2 ? 1 : Math.max(1, Math.min(2, z + (i ? -0.5 : 0.5))))
            }
          >
            <Icon size={17} />
          </button>
        ))}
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
      <text
        x={x + w / 2}
        y={y + h / 2 + 6}
        textAnchor="middle"
        fill="#516764"
        fontSize="18"
      >
        {label}
      </text>
    </g>
  );
  return (
    <svg viewBox="0 0 800 520" preserveAspectRatio="none">
      <defs>
        <pattern id="steps" width="10" height="8" patternUnits="userSpaceOnUse">
          <rect width="10" height="8" fill="#ffdab1" />
          <path d="M0 0H10" stroke="#ef8652" strokeWidth="2" />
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
      {box(105, 20, 289, 50, "WC", "#e9eee1")}
      {box(394, 20, 113, 50, t("電梯", "Lift"), "#e9eee1")}
      {box(507, 20, 178, 50, t("茶水間", "Pantry"), "#e9eee1")}
      {box(105, 70, 305, 49, t("樓梯", "Stairs"), "url(#steps)")}
      {box(510, 70, 175, 113, t("樓梯", "Stairs"), "url(#steps)")}
      {five ? (
        <>
          <Sofa x={126} y={135} />
          <Sofa x={128} y={224} a={-90} />
          {[165, 210, 413, 460].map((x) => (
            <rect
              key={x}
              x={x}
              y={196}
              width="31"
              height="30"
              rx="8"
              fill="#aec5b0"
              stroke="#819e89"
            />
          ))}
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
          {box(551, 403, 142, 91, t("樓梯", "Stairs"), "url(#steps)")}
          {box(337, 459, 188, 44, "", "url(#steps)")}
        </>
      )}
    </svg>
  );
}
function Sofa({ x, y, a = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${a})`}>
      <rect width="110" height="38" rx="7" fill="#799882" />
      {[7, 39, 71].map((x) => (
        <rect
          key={x}
          x={x}
          y="9"
          width="31"
          height="28"
          rx="4"
          fill="#acc7ad"
        />
      ))}
    </g>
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
          {[30, 90, 150, 210, 270].map((x) => (
            <g key={x}>
              {[30, 78, 126].map((y) => (
                <g key={y}>
                  <rect
                    x={x + 9}
                    y={y + 12}
                    width="22"
                    height="18"
                    rx="5"
                    fill="#9eb6b3"
                  />
                  <rect
                    x={x}
                    y={y}
                    width="41"
                    height="17"
                    rx="4"
                    fill="#dab98e"
                  />
                </g>
              ))}
            </g>
          ))}
        </g>
      ))}
      <g fontSize="21" textAnchor="middle" fill="#48645b">
        <text x="197" y="58">
          WC
        </text>
        <text x="361" y="58">
          {t("樓梯", "Stairs")}
        </text>
        <text x="573" y="58">
          {t("電梯", "Lift")}
        </text>
        <text x="571" y="248">
          {t("走廊", "Hall")}
        </text>
        <text x="389" y="484">
          {t("樓梯", "Stairs")}
        </text>
      </g>
    </svg>
  );
}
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
      <rect width="800" height="520" fill="url(#grass)" />
      <path
        d="M-15 142Q160 -22 535 80T841 39M-30 334Q380 618 840 330"
        fill="none"
        stroke="#efe4c9"
        strokeWidth="50"
      />
      {Array.from({ length: 19 }, (_, i) => (
        <Tree
          key={i}
          x={(i * 103) % 810}
          y={i % 2 ? 501 : 12}
          r={29 + (i % 4) * 8}
        />
      ))}
      <ellipse cx="364" cy="244" rx="245" ry="157" fill="#47603833" />
      {Array.from({ length: 28 }, (_, i) => {
        const a = i * 2.4,
          r = i < 17 ? 1 : 0.55;
        return (
          <g
            key={i}
            transform={`translate(${345 + Math.cos(a) * 181 * r} ${227 + Math.sin(a) * 104 * r})`}
          >
            <circle
              r={63 + (i % 5)}
              fill={["#679462", "#749c59", "#90af65", "#83a962"][i % 4]}
            />
            <circle cx="-10" cy="-13" r="47" fill="#c0d780" opacity=".33" />
          </g>
        );
      })}
      {Array.from({ length: 12 }, (_, i) => (
        <path
          key={i}
          d={`M350 229 Q${300 + 60 * Math.cos(i)} ${220 + 60 * Math.sin(i)} ${350 + 169 * Math.cos(i * 2.4)} ${230 + 107 * Math.sin(i * 2.4)}`}
          stroke="#476239"
          opacity=".28"
          strokeWidth="7"
          fill="none"
        />
      ))}
      <use href="#bench" transform="translate(546 330) rotate(-12)" />
    </svg>
  );
}
