import React from "react";
import { Thermometer, Volume1, Eye, Timer, Clock, X } from "lucide-react";
import { levels } from "./SpaceCard";
import { sliders } from "./profile";
import { clock } from "./schedule";

// The rows of the space details, turned into sliders.
export default function Needs({ t, needs, set }) {
  const level = (n) => levels(t)[n];
  const rows = [
    ["temp", Thermometer, t("溫度", "Temperature"), (n) => n + " °C"],
    ["noise", Volume1, t("噪音", "Noise"), level],
    ["privacy", Eye, t("隱私程度", "Privacy"), level],
    ["minutes", Timer, t("睡多久", "Nap length"), (n) => n + t(" 分鐘", " min")],
    ["at", Clock, t("通常幾點睡", "Usual time"), (n) => clock(n * 60)],
  ];
  return rows.map(([id, Icon, name, show]) => {
    const { start, ...range } = sliders[id],
      chosen = needs[id] != null,
      value = needs[id] ?? start;
    const choose = (e) => set({ ...needs, [id]: Number(e.target.value) });
    return (
      <div className={"need" + (chosen ? "" : " any")} key={id}>
        <div className="line">
          <Icon size={17} />
          <label htmlFor={"need-" + id}>{name}</label>
          <output htmlFor={"need-" + id}>
            {chosen ? show(value) : t("不限", "Any")}
          </output>
          {chosen && (
            <button
              className="reset"
              aria-label={t("清除" + name, "Clear " + name.toLowerCase())}
              onClick={() => set({ ...needs, [id]: undefined })}
            >
              <X />
            </button>
          )}
        </div>
        <input
          id={"need-" + id}
          type="range"
          {...range}
          value={value}
          aria-valuetext={chosen ? show(value) : t("不限", "Any")}
          style={{
            "--fill":
              ((value - range.min) / (range.max - range.min)) * 100 + "%",
          }}
          onChange={choose}
          // A tap on the resting position counts as a choice too.
          onPointerUp={choose}
        />
      </div>
    );
  });
}
