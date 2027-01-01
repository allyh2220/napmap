import React, { useState } from "react";
import { Building2, ChevronRight, Trash2, Trees } from "lucide-react";
import { restHistory } from "./history";
import "./restHistory.css";

export default function RestHistory({ t, data, open, canOpen, clear }) {
  const [asking, ask] = useState(false);
  const rests = restHistory(data)
    .map((r) => ({ ...r, space: data.spaces.find((s) => s.id === r.id) }))
    .filter((r) => r.space);
  if (!rests.length)
    return (
      <p className="noHistory">
        {t(
          "還沒有紀錄。在空間點「已到現場」或開始休息計時後，就會出現在這裡。",
          "No rests yet. Tap \"I'm here\" in a space or start the rest timer, and it will show up here.",
        )}
      </p>
    );
  const total = rests.reduce((n, r) => n + (r.minutes || 0), 0);
  const long = (m) =>
    m < 1
      ? t("不到 1 分鐘", "under 1 min")
      : m < 60
        ? m + t(" 分鐘", " min")
        : Math.floor(m / 60) + t(" 小時", " h") + (m % 60 ? " " + (m % 60) + t(" 分", " min") : "");
  const show = (at, options) =>
    new Date(at).toLocaleString(t("zh-TW", "en-GB"), { timeZone: "Asia/Taipei", ...options });
  const month = (at) => show(at, { year: "numeric", month: "long" });
  return (
    <div className="restHistory">
      <p>
        {t(
          "休息 " + rests.length + " 次 · 共 " + long(total),
          rests.length + (rests.length === 1 ? " rest" : " rests") + " · " + long(total) + " in total",
        )}
      </p>
      {rests.map((r, i) => (
        <React.Fragment key={r.at + r.id}>
          {(!i || month(rests[i - 1].at) !== month(r.at)) && <h3>{month(r.at)}</h3>}
          <button disabled={!canOpen(r.id)} onClick={() => open(r.space)}>
            <i>{r.space.floor ? <Building2 /> : <Trees />}</i>
            <span>
              {t(...r.space.name)}
              <small>
                {r.space.floor
                  ? t("規劃設計大樓", "Planning & Design") + " " + r.space.floor + "F"
                  : t("榕園", "Banyan Garden")}
              </small>
              <small>
                {show(r.at, { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false })}
              </small>
            </span>
            <b>
              {r.here
                ? t("在場中", "Here now")
                : r.minutes == null
                  ? "–"
                  : long(r.minutes)}
            </b>
            {canOpen(r.id) && <ChevronRight />}
          </button>
        </React.Fragment>
      ))}
      <div className="clearHistory">
        <small>{t("紀錄只存在這支手機。", "Your history stays on this phone.")}</small>
        {asking ? (
          <div>
            <button onClick={() => ask(false)}>{t("保留", "Keep")}</button>
            <button className="delete" onClick={clear}>
              {t("全部刪除", "Delete all")}
            </button>
          </div>
        ) : (
          <button onClick={() => ask(true)}>
            <Trash2 />
            {t("刪除紀錄", "Delete history")}
          </button>
        )}
      </div>
    </div>
  );
}
