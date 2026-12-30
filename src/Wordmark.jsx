import React, { useEffect, useState } from "react";
import "./wordmark.css";

// "napmap" with a play on its letters: the m is an n plus a road that ends in
// a sleeping map pin. With `wakes`, a tap opens the pin's eye for two seconds.
// The full name is for the intro; everywhere else only the m is shown.
const stem = "M0 0V100";
const n = "M0 42C0 12 13 0 33 0S66 12 66 42V100";
const road = "M66 46C66 13 81 0 104 0S142 13 142 46V60";
const Bowl = () => <ellipse cx="40" cy="50" rx="40" ry="50" />;
const A = ({ x }) => (
  <g transform={`translate(${x} 0)`}>
    <Bowl />
    <path d="M80 0V100" />
  </g>
);
const P = ({ x }) => (
  <g transform={`translate(${x} 0)`}>
    <Bowl />
    <path d="M0 0V146" />
  </g>
);
function RoadM({ small }) {
  return (
    <>
      <path className="wmRoad" d={road} />
      {!small && <path className="wmLine" d={road} />}
      <path d={stem + n} />
      <g className="wmPin">
        <path d="M142 113C134.600 94.600 119 79.700 119 59A23 23 0 0 1 165 59C165 79.700 149.400 94.600 142 113Z" />
        <path className="wmLid" d="M131 58q11 12.900 22 0" />
        <g className="wmEye">
          <circle cx="142" cy="60" r="11" />
          <circle cx="142" cy="60" r="6" />
        </g>
      </g>
    </>
  );
}
export function Mark() {
  return (
    <svg className="wordmark small" viewBox="-13 -13 191 128" aria-hidden="true">
      <RoadM small />
    </svg>
  );
}
export default function Wordmark({ wakes = false }) {
  const [taps, tap] = useState(0);
  useEffect(() => {
    if (!taps) return;
    const nap = setTimeout(() => tap(0), 2000);
    return () => clearTimeout(nap);
  }, [taps]);
  return (
    <svg
      className={"wordmark" + (taps ? " awake" : "")}
      viewBox="-13 -13 808 172"
      role={wakes ? "img" : undefined}
      aria-label={wakes ? "napmap" : undefined}
      aria-hidden={wakes ? undefined : true}
      onClick={wakes ? () => tap(taps + 1) : undefined}
    >
      <path d={stem + n} />
      <A x={114} />
      <P x={244} />
      <g transform="translate(374 0)">
        <RoadM />
        <A x={198} />
        <P x={328} />
      </g>
    </svg>
  );
}
