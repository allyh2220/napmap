import React, { useState, useRef, useEffect } from "react";
import {
  Menu,
  Timer,
  ChevronRight,
  Lock,
  Printer,
  Mail,
  MapPin,
} from "lucide-react";
import { draw } from "./Campus";
import { available, rank } from "./model";
export const defaults = {
  avatar: "🐱",
  role: "icid",
  need: "nap",
  minutes: 15,
};
export function Top({ t, en, lang, profile, open, timer, now }) {
  const seconds = timer && Math.max(0, Math.ceil((timer.end - now) / 1000));
  return (
    <>
      <div>
        {timer && (
          <button className="running" onClick={() => open("timer")}>
            <Timer size={18} />
            {seconds
              ? Math.floor(seconds / 60) +
                ":" +
                String(seconds % 60).padStart(2, "0")
              : t("時間到", "Done")}
          </button>
        )}
      </div>
      <div className="navActions">
        <button onClick={() => lang(!en)}>{t("EN", "繁中")}</button>
        <button aria-label={t("選單", "Menu")} onClick={() => open("menu")}>
          {profile.avatar}
          <Menu size={19} />
        </button>
      </div>
    </>
  );
}
export function Atlas({ t, list, h, profile, enter, open }) {
  const ref = useRef(null);
  useEffect(() => draw(ref.current, true), []);
  const best = rank(list, h, profile)[0];
  const icid = profile.role === "icid";
  const count = (out) =>
    list.filter((s) => !s.floor === out && available(s, h, 1)).length;
  return (
    <main className="atlas">
      <section>
        <div className="atlasTitle">
          <small>NCKU　/　NAPMAP</small>
          <h1>{t("校園地圖", "Campus map")}</h1>
        </div>
        <div className="world">
          <canvas ref={ref} width="240" height="250" />
          {[
            [50, 30, "ICID", count(false), 5],
            [
              21,
              82,
              t("研究別館", "Annex"),
              icid &&
                count(false) &&
                list.some((s) => s.floor === 6 && available(s, h, 1)),
              6,
            ],
            [78, 82, t("榕園", "Garden"), count(true), 0],
          ].map(([x, y, label, ok, f]) => (
            <button
              key={f}
              className={"beacon " + (ok ? "yes" : "no")}
              style={{ left: x + "%", top: y + "%" }}
              disabled={f === 6 && !icid}
              onClick={() => enter(f)}
            >
              {f === 6 && !icid ? <Lock size={14} /> : <i />}
              {label}
              <small>
                {f === 6 && !icid
                  ? t("限創產所", "ICID only")
                  : ok
                    ? t("有空位", "Available")
                    : t("目前無空位", "Unavailable")}
              </small>
            </button>
          ))}
          <span className="here">{profile.avatar}</span>
        </div>
      </section>
      <section className="guide">
        <small>
          <MapPin size={16} />{" "}
          {t(
            "我的位置・創產所前廣場（示意）",
            "My location · ICID plaza (demo)",
          )}
        </small>
        <h2>{t("想在哪裡歇一下？", "Where to pause?")}</h2>
        <p>
          {t(
            "點選地圖上的地點查看空間。綠燈表示有空位，紅燈表示暫無空位。",
            "Tap a destination. Green means seats available, red means none available.",
          )}
        </p>
        <button className="pref" onClick={() => open("need")}>
          {needs(t)[profile.need]} · {profile.minutes} min　✎
        </button>
        {best ? (
          <button
            className="suggest"
            onClick={() => enter(best.floor, best.id)}
          >
            <small>
              {t("符合需求", "Suggested")} ·{" "}
              {best.floor ? best.floor + "F" : t("戶外", "Outdoors")}
            </small>
            {t(...best.name)} →
          </button>
        ) : (
          <p>
            {t(
              "目前沒有符合需求的空位，可查看各樓層。",
              "No match right now. Explore the floors.",
            )}
          </p>
        )}
        <button className="primary" onClick={() => enter(5)}>
          {t("進入規劃設計大樓", "Enter Planning & Design")} →
        </button>
        <small>
          {t(
            "校園配置與空位為示意。研究別館是權限展示用的虛擬地標，連至 6F。",
            "Simulated map and seats. The fictional annex demonstrates access to 6F.",
          )}
        </small>
      </section>
    </main>
  );
}
const needs = (t) => ({
  nap: t("安靜小睡", "Quiet nap"),
  study: t("寫作業", "Study"),
  cool: t("降溫", "Cool down"),
  rest: t("短暫休息", "Quick break"),
});
export function Panel({ modal, profile, data, t, open, close, save }) {
  const [p, set] = useState(profile);
  const nav = {
    avatar: t("個人資料", "Personal profile"),
    role: t("所屬系所", "Faculty"),
    need: t("休息需求", "Needs"),
    history: t("休息紀錄", "Rest history"),
    sos: t("緊急協助", "Emergency"),
    admin: t("管理端預覽", "Admin preview"),
  };
  const name = (id) =>
    t(...(data.spaces.find((s) => s.id === id)?.name || ["未知", "Unknown"]));
  if (modal === "menu")
    return (
      <div className="journey">
        {Object.entries(nav).map(([key, label]) => (
          <button key={key} onClick={() => open(key)}>
            {label}
            <span>
              {
                {
                  avatar: p.avatar,
                  role: p.role === "icid" ? "ICID" : t("外系", "Other"),
                  need: needs(t)[p.need],
                }[key]
              }
            </span>
            <ChevronRight size={16} />
          </button>
        ))}
      </div>
    );
  if (modal === "admin") return <Report {...{ data, name, t }} />;
  if (modal === "history")
    return (
      <div className="journey">
        <small>
          {t(
            "本機計時紀錄 · 顯示設定時長",
            "Local timer history · planned durations",
          )}
        </small>
        {[...data.sessions].reverse().map((s, i) => (
          <p key={i}>
            {name(s.id)} · {s.minutes} min
            <br />
            {new Date(s.at).toLocaleString()}
          </p>
        ))}
        {!data.sessions.length && t("尚無休息紀錄", "No sessions yet")}
      </div>
    );
  if (modal === "sos")
    return (
      <div className="journey">
        <p>
          {t(
            "需要協助時，請向接線人員確認你實際所在的樓層與房號。",
            "Confirm your actual floor and room with the dispatcher.",
          )}
        </p>
        <a href="tel:119">119 · {t("消防與救護", "Fire / ambulance")}</a>
        <a href="tel:110">110 · {t("警察", "Police")}</a>
      </div>
    );
  if (!["setup", "avatar", "role", "need"].includes(modal)) return null;
  const setup = modal === "setup";
  function field(k, title, opts) {
    return (
      (setup || modal === k) && (
        <div>
          <b>{title}</b>
          <div className={"chips " + k}>
            {Object.entries(opts).map(([v, label]) => (
              <button
                type="button"
                key={v}
                aria-pressed={p[k] === v}
                onClick={() => set({ ...p, [k]: v })}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )
    );
  }
  return (
    <div className="journey">
      {field(
        "avatar",
        t("選擇你的角色", "Choose an avatar"),
        Object.fromEntries(["🐱", "🐶", "🐰", "🐻"].map((x) => [x, x])),
      )}
      {field("role", t("你來自哪個系所？", "Which faculty are you in?"), {
        icid: t("創產所", "ICID"),
        other: t("其他系所", "Other"),
      })}
      {field("need", t("你現在需要什麼？", "What do you need?"), needs(t))}
      {(setup || modal === "need") && (
        <label>
          {t("休息時間", "Duration")}
          <select
            value={p.minutes}
            onChange={(e) => set({ ...p, minutes: +e.target.value })}
          >
            {[10, 15, 30, 45, 60].map((m) => (
              <option key={m} value={m}>
                {m} min
              </option>
            ))}
          </select>
        </label>
      )}
      <button className="primary" onClick={() => save({ ...p, saved: true })}>
        {setup ? t("探索校園", "Explore campus") : t("儲存", "Save")} →
      </button>
    </div>
  );
}
function semester(at) {
  const d = new Date(+new Date(at) + 8 * 3600000),
    m = d.getUTCMonth() + 1;
  return (
    d.getUTCFullYear() -
    1911 -
    (m < 8 ? 1 : 0) +
    "-" +
    (m >= 2 && m < 8 ? 2 : 1)
  );
}
function Report({ data, name, t }) {
  const [term, set] = useState(semester(Date.now())),
    [mail, toggle] = useState(false);
  const items = [...data.sessions, ...data.reports, ...(data.actions || [])];
  const during = (a) => semester(a.at) === term;
  const timers = data.sessions.filter(during),
    reports = data.reports.filter(during),
    scores = reports.filter((r) => r.score > 0),
    events = (data.actions || []).filter(during);
  return (
    <div className="journey paper">
      <select
        aria-label="Semester"
        value={term}
        onChange={(e) => set(e.target.value)}
      >
        {[
          ...new Set([
            semester(Date.now()),
            ...items.map((a) => semester(a.at)),
          ]),
        ]
          .sort()
          .reverse()
          .map((x) => (
            <option key={x}>{x}</option>
          ))}
      </select>
      <article>
        <small>NAPMAP　/　NCKU　 ·　{term}</small>
        <h2>
          {mail
            ? t("校園休憩電子報", "Campus rest newsletter")
            : t("休憩空間學期摘要", "Semester overview")}
        </h2>
        {mail && (
          <p>
            {t(
              "校園管理團隊您好，以下為本學期各空間的使用概況。",
              "Dear campus team, here is this semester’s usage summary.",
            )}
          </p>
        )}
        <p>
          {t("計時次數", "Timers")}　{timers.length}　·　
          {timers.reduce((a, b) => a + b.minutes, 0)}{" "}
          {t("預計分鐘", "planned min")}
        </p>
        <p>
          {t("回報與評價", "Reports & reviews")}　{reports.length}　·　★{" "}
          {scores.length
            ? (
                scores.reduce((a, b) => a + Number(b.score), 0) / scores.length
              ).toFixed(1)
            : "—"}
        </p>
        <b>
          {t(
            "各空間 · 查看 / 到場 / 計時",
            "Space · views / arrivals / timers",
          )}
        </b>
        {data.spaces
          .filter((s) => items.some((a) => during(a) && a.id === s.id))
          .map((s) => (
            <p key={s.id}>
              {name(s.id)}　
              {["view", "arrive"]
                .map(
                  (k) =>
                    events.filter((a) => a.id === s.id && a.kind === k).length,
                )
                .join(" / ")}{" "}
              / {timers.filter((a) => a.id === s.id).length}
            </p>
          ))}
        <small>
          {t(
            "僅彙整此瀏覽器的紀錄，未寄送。示意學期為 8–1 月及 2–7 月。",
            "Local browser only · unsent. Demo terms Aug–Jan and Feb–Jul.",
          )}
        </small>
      </article>
      <button onClick={() => toggle(!mail)}>
        <Mail size={18} />
        {mail ? t("返回報表", "Report") : t("預覽電子報", "Preview newsletter")}
      </button>
      <button className="primary" onClick={() => window.print()}>
        <Printer size={18} />
        {t("列印 / 另存 PDF", "Print / Save PDF")}
      </button>
    </div>
  );
}
