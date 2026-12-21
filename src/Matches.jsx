import React from "react";
import { ArrowRight } from "lucide-react";
import { levels } from "./SpaceCard";
export default function Matches({ result, t, place, choose, back }) {
  const { rooms, p, ai, fallback } = result;
  return (
    <div className="matches">
      <small>
        {ai
          ? "OpenAI"
          : fallback
            ? t("AI 無法使用，改用本機推薦", "AI unavailable · Local")
            : t("本機推薦", "Local match")}{" "}
        · {p.minutes} {t("分鐘 · 模擬資料", "min · Demo data")}
      </small>
      {!rooms.length && (
        <p>
          {t(
            "目前沒有符合條件的空間，請調整地點或時間。",
            "No matches. Try a different location or time.",
          )}
        </p>
      )}
      {rooms.map((s, i) => (
        <button key={s.id} className="match" onClick={() => choose(s)}>
          <small>
            {s.free == null
              ? t("空位待確認", "Unverified")
              : i
                ? t("其他選擇", "Alternative")
                : t("最推薦", "Best match")}{" "}
            · {place(s.floor)}
          </small>
          <b>
            {t(...s.name)} <ArrowRight />
          </b>
          <strong>
            {s.free == null
              ? t("請先確認現場", "Check on site")
              : t(
                  "預估空位 " + s.free + " / " + s.seats + " 席",
                  s.free + " of " + s.seats + " seats free",
                )}
          </strong>
          <span>
            {t("噪音", "Noise")} {levels(t)[s.noise]} · {t("隱私", "Privacy")}{" "}
            {levels(t)[s.privacy]} · {s.temp} °C
          </span>
          {i === 0 && (
            <span>
              {p.need === "study" ? t("可寫作業 · ", "Study space · ") : ""}
              {s.next
                ? t("請於 ", "Leave by ") +
                  clock(s.next.start - 20) +
                  t(" 前離場", "")
                : t("時段內無已知課程衝突", "No known class conflict")}
            </span>
          )}
        </button>
      ))}
      <button onClick={back}>{t("調整需求", "Edit preferences")}</button>
    </div>
  );
}
import { clock } from "./schedule";
