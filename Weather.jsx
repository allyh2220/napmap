import React from "react";
import { CloudRain, ThermometerSun, Wind } from "lucide-react";
import "./weather.css";

const signs = [
  { id: "rain", icon: CloudRain, name: ["下雨中", "Raining"] },
  { id: "wind", icon: Wind, name: ["風大", "Windy"] },
  { id: "hot", icon: ThermometerSun, name: ["天氣炎熱", "Very hot"] },
];
// A small label. In calm weather there is none.
export function WeatherSign({ now, t }) {
  const list = signs.filter((s) => now?.[s.id]);
  if (!list.length) return null;
  return (
    <div className="weatherSign">
      {list.map(({ id, icon: Icon }) => (
        <Icon key={id} aria-hidden="true" />
      ))}
      <span>
        {list.map((s) => t(...s.name)).join(t("、", ", "))}
        {now.temp != null && " · " + now.temp + " °C"}
        {now.demo && " · " + t("模擬", "Demo")}
      </span>
    </div>
  );
}

// One small, pale drawing in the corner of the outdoor map, under the pins.
const drawings = {
  rain: (
    <>
      <path className="drops" d="M24 42l-2 6M36 42l-2 6M48 42l-2 6" />
      <path className="cloud" d="M20 37a9.500 9.500 0 0 1-1-18.900A14 14 0 0 1 45.500 15 11 11 0 0 1 50 37Z" />
    </>
  ),
  wind: <path className="gust" d="M10 24h30q7 0 7-5.500T41 13M18 33h34M10 42h22q6 0 6 4.500T33 51" />,
  hot: (
    <>
      <circle className="halo" cx="34" cy="30" r="20" />
      <circle className="sun" cx="34" cy="30" r="12" />
    </>
  ),
};
export function WeatherScene({ now }) {
  const list = signs.filter((s) => now?.[s.id]);
  if (!list.length) return null;
  return (
    <div className="weather" aria-hidden="true">
      {list.map(({ id }) => (
        <svg key={id} className={"sky " + id} viewBox="0 0 68 60">
          {drawings[id]}
        </svg>
      ))}
    </div>
  );
}
