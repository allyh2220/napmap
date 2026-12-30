import React from "react";
import "./avatar.css";

// Five sleeping animals in the style of the napmap cat: flat shapes, closed
// eyes, one part that moves a little. `awake` opens the eyes; `alive` also lets
// it blink and yawn now and then.
export const animals = [
  { id: "cat", name: ["貓", "Cat"] },
  { id: "heron", name: ["地瓜鳥", "地瓜 bird"] },
  { id: "squirrel", name: ["松鼠", "Squirrel"] },
  { id: "butterfly", name: ["蝴蝶", "Butterfly"] },
  { id: "dog", name: ["狗", "Dog"] },
];

function Eyes({ y, l = 22, r = 42, w = 5 }) {
  const lid = (x) => `M${x - w} ${y}q${w} ${w * 1.3} ${w * 2} 0`;
  return (
    <>
      <path className="lids" d={lid(l) + lid(r)} strokeWidth={w * 0.66} />
      <g className="pupils">
        {[l, r].map((x) => (
          <g key={x}>
            <ellipse cx={x} cy={y + 1} rx={w * 0.76} ry={w * 1.05} />
            <circle cx={x - w * 0.2} cy={y - w * 0.3} r={w * 0.27} fill="#fffdf4" />
          </g>
        ))}
      </g>
    </>
  );
}
// The open mouth of a yawn: x, y and size.
const mouths = {
  cat: [32, 46, 7],
  heron: [32, 47, 6],
  squirrel: [28, 52, 5.6],
  butterfly: [32, 46.5, 5],
  dog: [32, 52, 5.8],
};
function Mouth({ kind }) {
  const [x, y, r] = mouths[kind] || mouths.cat;
  return (
    <g className="yawn">
      {kind === "heron" && (
        <path d="M32 34L42 47L32 60L22 47Z" fill="#e9b949" stroke="#e9b949" strokeWidth="3" strokeLinejoin="round" />
      )}
      <ellipse cx={x} cy={y} rx={r} ry={r * 1.15} fill="#5a1d14" />
      <ellipse cx={x} cy={y + r * 0.62} rx={r * 0.62} ry={r * 0.42} fill="#ff9a8a" />
    </g>
  );
}
const both = (shape) => (
  <>
    {shape}
    <g transform="matrix(-1 0 0 1 64 0)">{shape}</g>
  </>
);

const drawings = {
  cat: (
    <>
      <path
        fill="#ff7636"
        d="M9 32L11 12Q12 9 15 12L26 19Q32 18 38 19L49 12Q53 9 53 15L55 32Q59 55 32 56Q5 55 9 32"
      />
      <path className="moves ear" fill="#ff9659" d="M14 16L22 21Q17 23 13 29Z" />
      <Eyes y={35} />
    </>
  ),
  heron: (
    <>
      <path className="moves crest" fill="#1c302b" d="M30 15Q36 1 52 5Q47 9 47 13Q42 20 34 21Z" />
      <path fill="#b0552f" d="M9 37Q9 12 32 12Q55 12 55 37Q55 58 32 58Q9 58 9 37" />
      <path fill="#1c302b" d="M9.5 32Q11 11 32 11Q53 11 54.500 32Q44 19 32 26Q20 19 9.500 32" />
      <path fill="#e9b949" d="M26 39Q32 35 38 39L33.500 54Q32 57 30.500 54Z" />
      <path d="M32 40v11" stroke="#a87a1e" strokeWidth="1.6" strokeLinecap="round" />
      <Eyes y={35} l={19} r={45} w={4.6} />
    </>
  ),
  squirrel: (
    <>
      <path
        className="moves tail"
        fill="#e39a5b"
        d="M44 54Q66 52 62 28Q59 8 43 9Q35 10 37 17Q51 15 50 32Z"
      />
      <path fill="#8f431d" d="M10 24L8 7Q18 9 24 18ZM46 24L48 7Q38 9 32 18Z" />
      <path fill="#b8602f" d="M7 38Q7 16 28 16Q49 16 49 38Q49 58 28 58Q7 58 7 38" />
      <path fill="#ffe9c9" d="M28 42Q33 36 39 40Q46 46 39 53Q34 58 28 58Q22 58 17 53Q10 46 17 40Q23 36 28 42" />
      <path fill="#103e31" d="M25 41.500h6l-3 3.600z" stroke="#103e31" strokeWidth="1.400" strokeLinejoin="round" />
      <path fill="#fff" d="M25.700 48.500h4.600v4.500q0 1-1 1h-2.600q-1 0-1-1z" />
      <Eyes y={33} l={18} r={38} w={4.600} />
    </>
  ),
  butterfly: (
    <>
      {both(
        <g className="moves wing">
          <path fill="#5f93c9" d="M32 33Q20 5 7 9Q-1 13 4 28Q8 40 32 40Z" />
          <path fill="#8fb9e2" d="M32 38Q12 36 9 47Q8 58 19 58Q28 57 32 44Z" />
          <circle cx="12" cy="20" r="4.200" fill="#ffdf9b" />
          <circle cx="18" cy="49" r="3" fill="#fff6db" />
        </g>,
      )}
      <path d="M28 25Q26 13 20 9M36 25Q38 13 44 9" fill="none" stroke="#103e31" strokeWidth="2.400" strokeLinecap="round" />
      <circle cx="20" cy="9" r="2.400" fill="#103e31" />
      <circle cx="44" cy="9" r="2.400" fill="#103e31" />
      <ellipse cx="32" cy="38" rx="14" ry="15" fill="#ffd07a" />
      <path d="M29.500 45q2.500 2.500 5 0" fill="none" stroke="#103e31" strokeWidth="2" strokeLinecap="round" />
      <Eyes y={37} l={26} r={38} w={3.700} />
    </>
  ),
  dog: (
    <>
      <path fill="#ffdc9a" d="M11 34Q10 10 32 10Q54 10 53 34Q54 57 32 57Q10 57 11 34" />
      <path fill="#f6bd68" d="M32 10Q54 10 53 34Q47 42 38 36Q30 26 32 10" />
      {both(
        <path className="moves flop" fill="#a9572b" d="M19 11Q3 10 3 32Q3 47 11 47Q18 45 17 32Q16 20 22 13Z" />,
      )}
      <ellipse cx="32" cy="46" rx="11" ry="8.500" fill="#fff6e2" />
      <path fill="#103e31" d="M28.500 40.500h7l-3.500 4z" stroke="#103e31" strokeWidth="2" strokeLinejoin="round" />
      <path d="M32 45v2.500q-3 3-5 .5M32 47.500q3 3 5 .5" fill="none" stroke="#103e31" strokeWidth="1.800" strokeLinecap="round" />
      <Eyes y={32} l={23.500} r={40.500} w={4.600} />
    </>
  ),
};

export default function Avatar({ kind, awake = false, alive = false, ...rest }) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={"avatar " + kind + (awake || alive ? " awake" : "") + (alive ? " alive" : "")}
      {...rest}
    >
      <g className="breath">
        {drawings[kind] || drawings.cat}
        {alive && <Mouth kind={kind} />}
      </g>
    </svg>
  );
}
