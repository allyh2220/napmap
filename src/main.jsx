import { bookings, dayNumber, dayString } from "./events";
import QuickPicks from "./QuickPicks";
import { gardenReminder } from "./SafetyAlert";
import { reviewData, Reviews } from "./Reviews";
import Matches from "./Matches";
import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Map,
  Sparkles,
  ChartColumn,
  Languages,
  UserRound,
  Clock3,
  Plus,
  X,
  Building2,
  Trees,
  Timer,
} from "lucide-react";
import InteractiveMap from "./InteractiveMap";
import SpaceCard from "./SpaceCard";
import ReportForm from "./ReportForm";
import RestTimer from "./RestTimer";
import { repository, allowed, rank, personalize } from "./model";
import "./style.css";
import "./studio.css";
import { schedule, clock, days, notice } from "./schedule";
import Welcome from "./Welcome";
import { ArrowLeft } from "lucide-react";
import { updateVisit, interval } from "./visit.js";
import { CountForm, Survey } from "./Visit.jsx";
function App() {
  const [other, setOther] = useState(false);
  const [last, left] = useState(null);
  function find(elsewhere) {
    setOther(elsewhere);
    open("find");
  }
  const [step, go] = useState(-1);
  const enter = (f) => {
    level(f);
    pick(null);
    go(2);
  };
  const [data, set] = useState(repository.load),
    [en, lang] = useState(false),
    [role, user] = useState("icid"),
    [floor, level] = useState(5),
    [id, pick] = useState("a004-open"),
    [sim, simulate] = useState(null),
    [now, tick] = useState(Date.now()),
    [modal, open] = useState(""),
    [timer, time] = useState(null),
    [result, show] = useState(null),
    [busy, wait] = useState(false);
  const t = (a, b) => (en ? b : a);
  useEffect(() => {
    const i = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(i);
  }, []);
  // Taiwan Standard Time is UTC+08:00, regardless of the device timezone.
  const taipei = new Date(now + 8 * 3600000);
  const elapsed = sim
    ? sim.minute + Math.max(0, Math.floor((now - sim.at) / 60000))
    : taipei.getUTCHours() * 60 + taipei.getUTCMinutes();
  const minute = elapsed % 1440,
    dateIndex = sim
      ? sim.dateIndex + Math.floor(elapsed / 1440)
      : Math.floor(taipei.getTime() / 86400000),
    date = dayString(dateIndex),
    day = new Date(dateIndex * 86400000).getUTCDay(),
    upcoming = bookings(date, minute),
    h = minute / 60;
  const list = data.spaces
      .filter(
        (a) => a.floor !== 2 && !/^hr-0[1-6]$/.test(a.id) && allowed(a, role),
      )
      .map((a) => schedule(a, day, minute, upcoming)),
    spots = list.filter((a) => a.floor === floor),
    s = spots.find((a) => a.id === id) || spots[0];
  const place = (f) =>
    f
      ? t("規劃設計大樓", "Planning & Design") + " " + f + "F"
      : t("榕園", "Banyan Garden");
  const change = (d) => {
    repository.save(d);
    set(d);
  };
  const current = data.spaces.find((a) => a.id === data.visit?.id);
  const active = list.find((a) => a.id === data.visit?.id);
  const due = current && now >= data.visit.remind;
  function act(action, total = null) {
    const target = action === "arrive" ? s : current;
    if (!target) return;
    const next = updateVisit(data, target.id, action, total);
    if (next === data) return;
    change(next);
    if (action === "leave") {
      left(target);
      if (timer?.id === target.id) time(null);
      open("survey");
    } else if (action === "count") close();
    else open("count");
  }
  useEffect(() => {
    if (due && !modal && step === 2) open("reminder");
  }, [due, modal, step]);
  const close = () => {
    if (modal === "reviews") return open("detail");
    if (modal === "reminder" && current)
      change({
        ...data,
        visit: { ...data.visit, remind: Date.now() + interval },
      });
    open("");
    show(null);
  };
  useEffect(() => {
    document.documentElement.lang = t("zh-TW", "en");
  }, [en]);
  useEffect(() => {
    if (timer && !timer.done) {
      const task = setTimeout(
        () => time({ ...timer, done: true }),
        Math.max(0, timer.end - Date.now()),
      );
      return () => clearTimeout(task);
    }
  }, [timer]);
  function choose(room) {
    enter(room.floor);
    select(room.id);
  }
  function select(i) {
    pick(i);
    show(null);
    open("detail");
  }
  function save({ reviewIn, rows, next, remaining, blocked, ...a }, r) {
    if (!r.safety && a.seats != null && a.free != null) {
      a.people = a.seats - a.free;
      a.seen = Date.now();
    }
    change({
      ...data,
      spaces: [...data.spaces.filter((b) => b.id !== a.id), a],
      reports: [r, ...data.reports],
    });
    close();
    select(a.id);
  }
  async function recommend(e) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target)),
      p = {
        minutes: +d.minutes,
        env: d.env,
        private: !!d.private,
        need: d.need,
        floor: step === 2 ? floor : null,
      };
    const pool = list.filter(
      (a) => !d.destination || a.floor === Number(d.destination),
    );
    const sorted = rank(pool, h, p);
    const options = sorted.length ? sorted : rank(pool, h, p, true);
    wait(true);
    const ai =
      d.ai && sorted.length
        ? await personalize(sorted, p).catch(() => null)
        : null;
    wait(false);
    e.target.closest("dialog")?.scrollTo(0, 0);
    show({
      rooms: (ai
        ? [ai, ...sorted.filter((a) => a.id !== ai.id)]
        : options
      ).slice(0, 3),
      p,
      ai: !!ai,
      fallback: d.ai && !ai,
    });
  }
  const review = s ? reviewData(data, s, t) : null;
  const vote = (key) =>
    change({ ...data, likes: { ...data.likes, [key]: !data.likes?.[key] } });
  const titles = {
    reviews: t("評價與留言", "Reviews"),
    count: t("已確認在場", "Checked in"),
    survey: t("分享休息體驗", "Rate your visit"),
    reminder: t("你還在現場嗎？", "Still here?"),
    find:
      step === 1 && other
        ? t("其他位置", "Somewhere else")
        : t("個人化推薦", "Find my spot"),
    stats: t("使用統計", "Usage stats"),
    add: t("新增空間", "Add space") + " · " + place(floor),
    timer: t("休息計時器", "Rest timer"),
    report: t("回報狀況", "Report") + " · " + t(...s.name),
  };
  return (
    <>
      <header>
        <div className="wrap flex">
          <button
            type="button"
            className="brand"
            aria-label={t("napmap 回到首頁", "napmap home")}
            onClick={() => {
              go(-1);
              pick(null);
              window.scrollTo(0, 0);
            }}
          >
            <svg aria-hidden="true" viewBox="0 0 48 44">
              <path
                fill="var(--orange)"
                d="M3 21L5 3Q6 1 9 3L19 10Q24 9 29 10L39 3Q43 1 43 6L45 21Q49 41 24 42Q-1 41 3 21"
              />
              <path
                className="eyes-rest"
                d="M9 23q5 7 10 0m10 0q5 7 10 0"
                stroke="currentColor"
                strokeWidth="3.5"
                fill="none"
                strokeLinecap="round"
              />
              <g className="eyes-awake" fill="currentColor">
                {[14, 34].map((x) => (
                  <g key={x}>
                    <ellipse cx={x} cy="24" rx="4" ry="5.5" />
                    <circle cx={x - 1} cy="22" r="1.4" fill="#fffdf4" />
                  </g>
                ))}
              </g>
            </svg>
            napmap
          </button>
          {step === 2 && (
            <nav>
              <button className={!modal ? "current" : ""} onClick={close}>
                <Map />
                {t("探索地圖", "Explore")}
              </button>
              <button onClick={() => open("find")}>
                <Sparkles />
                {t("智慧推薦", "For you")}
              </button>
              <button onClick={() => open("stats")}>
                <ChartColumn />
                {t("使用統計", "Stats")}
              </button>
            </nav>
          )}
          <div className="tools">
            <button onClick={() => lang(!en)}>
              <Languages />
              {t("EN", "繁中")}
            </button>
            {step === 2 && (
              <label>
                <UserRound />
                <select
                  aria-label="Role"
                  value={role}
                  onChange={(e) => {
                    user(e.target.value);
                    if (floor === 6 && e.target.value === "other") level(5);
                    pick(null);
                  }}
                >
                  <option value="icid">
                    {t("創產所學生", "ICID student")}
                  </option>
                  <option value="other">{t("外系學生", "Other dept.")}</option>
                </select>
              </label>
            )}
          </div>
        </div>
      </header>
      {step !== 2 ? (
        <Welcome find={find} {...{ step, go, t, role, user, list, enter }} />
      ) : (
        <main className="wrap explorer">
          {current && (
            <div className="visitbar live">
              <b>
                {active ? t(...current.name) : t("其他地點", "Other space")} ·{" "}
                {t("在場中", "Here")}
              </b>
              <button onClick={() => act("confirm")}>
                {t("我還在現場", "Still here")}
              </button>
              <button onClick={() => act("leave")}>
                {t("我已離開", "Check out")}
              </button>
            </div>
          )}
          {active?.blocked && <aside role="alert">{notice(active, t)}</aside>}
          {timer &&
            notice(
              list.find((a) => a.id === timer.id),
              t,
            ) && (
              <aside role="alert">
                {notice(
                  list.find((a) => a.id === timer.id),
                  t,
                )}
              </aside>
            )}
          <div className="flex intro">
            <div>
              <button className="back" onClick={() => go(1)}>
                <ArrowLeft />
                {t("重新選擇位置", "Change location")}
              </button>
              <h1>{place(floor)}</h1>
              <small>
                {t("國立成功大學", "NCKU")}　·　
                {t(
                  "115-1 部分課表 · 空位與環境為模擬資料",
                  "115-1 partial schedule · Simulated conditions",
                )}
              </small>
            </div>
            <div className="tools">
              {timer && (
                <button onClick={() => open("timer")}>
                  <Timer />
                  {timer.done ? t("時間到！", "Done!") : t("計時中", "Running")}
                </button>
              )}
              <div className="campus-clock">
                <Clock3 />
                {sim ? t("模擬", "Demo") : t("台灣時間", "Taiwan")}
                <select
                  aria-label="Day"
                  value={day}
                  onChange={(e) =>
                    simulate({
                      dateIndex: dateIndex + Number(e.target.value) - day,
                      minute,
                      at: Date.now(),
                    })
                  }
                >
                  {days(t).map((d, i) => (
                    <option key={i} value={i}>
                      {t("週", "")}
                      {d}
                    </option>
                  ))}
                </select>
                <input
                  type="time"
                  aria-label="Time"
                  value={clock(minute)}
                  onChange={(e) => {
                    if (e.target.value)
                      simulate({
                        dateIndex,
                        minute: e.target.valueAsNumber / 60000,
                        at: Date.now(),
                      });
                  }}
                />
                {sim && (
                  <button
                    className="sync"
                    onClick={() => {
                      tick(Date.now());
                      simulate(null);
                    }}
                  >
                    {t("回到現在", "Now")}
                  </button>
                )}
              </div>
              {(floor === 5 || floor === 6) && (
                <input
                  className="mapDate"
                  aria-label="Date"
                  type="date"
                  value={date}
                  onChange={(e) => {
                    if (e.target.value)
                      simulate({
                        dateIndex: dayNumber(e.target.value),
                        minute,
                        at: Date.now(),
                      });
                  }}
                />
              )}
              <button className="primary" onClick={() => open("add")}>
                <Plus />
                {t("新增空間", "Add space")}
              </button>
            </div>
          </div>
          {gardenReminder(floor, h, t) && (
            <div className="night">{gardenReminder(floor, h, t)}</div>
          )}
          <div className="layout">
            <section className="map">
              <div className="flex bar">
                <b>
                  {floor ? <Building2 /> : <Trees />}
                  {floor ? t("規劃設計大樓", "Planning & Design") : place(0)}
                </b>
                <div className="tabs">
                  {[1, 5, 6, 0]
                    .filter((f) => list.some((a) => a.floor === f))
                    .map((f) => (
                      <button
                        key={f}
                        className={floor === f ? "chosen" : ""}
                        onClick={() => {
                          level(f);
                          pick(null);
                        }}
                      >
                        {f ? f + "F" : t("榕園", "Garden")}
                      </button>
                    ))}
                </div>
              </div>
              {floor > 2 && (
                <div className="hint">
                  {floor === 6
                    ? t(
                        "灰色為辦公與會議空間，請點選綠色區域內的 6.5F 標記。",
                        "Gray rooms are for staff and meetings. Select the 6.5F pin in the green area.",
                      )
                    : t(
                        "創產所常用樓層 · 休息與寫作業｜平面示意",
                        "ICID · Rest & study · Schematic",
                      )}
                </div>
              )}
              <InteractiveMap
                key={floor}
                spaces={spots}
                selected={id}
                onSelect={select}
                {...{ floor, h, t }}
              />
              <footer>
                {[
                  t("待確認", "Unknown"),
                  t("有空位", "Available"),
                  t("少量空位", "Few left"),
                  t("客滿 / 未開放", "Full / closed"),
                  t("課程／活動", "Class / event"),
                ].map((a, i) => (
                  <b key={a}>
                    <u
                      className={["pending", "", "low", "full", "reserved"][i]}
                    />
                    {a}
                  </b>
                ))}
              </footer>
            </section>
          </div>
        </main>
      )}
      {modal && (
        <dialog
          key={modal}
          className={modal === "detail" ? "detail" : ""}
          aria-label={modal === "detail" ? t(...s.name) : titles[modal]}
          onClick={(e) => {
            if (!busy && e.target === e.currentTarget) {
              const b = e.target.getBoundingClientRect();
              if (
                e.clientX < b.left ||
                e.clientX > b.right ||
                e.clientY < b.top ||
                e.clientY > b.bottom
              )
                close();
            }
          }}
          ref={(el) => {
            if (el && !el.matches(":modal")) {
              el.close();
              el.showModal();
            }
          }}
          onCancel={(e) => {
            e.preventDefault();
            if (!busy) close();
          }}
        >
          <div className="flex">
            {modal === "detail" ? (
              <b>{t("空間詳情", "Space details")}</b>
            ) : (
              <h2>{titles[modal]}</h2>
            )}
            <button disabled={busy} onClick={close} aria-label="Close">
              <X />
            </button>
          </div>
          {modal === "detail" && (
            <SpaceCard
              upcoming={upcoming}
              minute={minute}
              {...{
                s,
                h,
                t,
                open,
                review,
                vote,
                reports: data.reports,
                visit: data.visit,
                act,
              }}
            />
          )}
          {modal === "reviews" && (
            <Reviews
              {...{ s, t, review, vote }}
              post={(r) => change({ ...data, reports: [r, ...data.reports] })}
            />
          )}
          {modal === "count" && current && (
            <CountForm
              s={current}
              t={t}
              close={close}
              submit={(n) => act("count", n)}
            />
          )}
          {modal === "reminder" && current && (
            <div className="presence">
              <b>{t(...current.name)}</b>
              <button className="primary" onClick={() => act("confirm")}>
                {t("我還在現場", "Still here")}
              </button>
              <button onClick={() => act("leave")}>
                {t("我已離開", "Check out")}
              </button>
              <button onClick={close}>
                {t("稍後提醒", "Remind me later")}
              </button>
            </div>
          )}
          {modal === "survey" && last && (
            <Survey
              s={last}
              t={t}
              close={close}
              submit={(r) => {
                change({ ...data, reports: [r, ...data.reports] });
                close();
              }}
            />
          )}
          {["report", "add"].includes(modal) && (
            <ReportForm
              add={modal === "add"}
              {...{ s, t, role, save, floor, spaces: data.spaces }}
            />
          )}
          {modal === "timer" && (
            <>
              <p>{t(...(timer?.name || s.name))}</p>
              {timer &&
                notice(
                  list.find((a) => a.id === timer.id),
                  t,
                ) && (
                  <aside role="alert">
                    {notice(
                      list.find((a) => a.id === timer.id),
                      t,
                    )}
                  </aside>
                )}
              <RestTimer
                {...{ timer, t }}
                limit={Math.max(
                  0,
                  Math.min(120, s.remaining ?? 120, s.close * 60 - minute),
                )}
                start={(m) => {
                  if (m)
                    change({
                      ...data,
                      sessions: [
                        ...data.sessions,
                        { id: s.id, minutes: m, at: Date.now() },
                      ],
                    });
                  time(
                    m
                      ? { end: Date.now() + 60000 * m, name: s.name, id: s.id }
                      : null,
                  );
                  if (!m) close();
                }}
              />
            </>
          )}
          {modal === "stats" && (
            <>
              <p>
                {t(
                  "本機模擬紀錄 · 計時啟動次數 / 回報數",
                  "Local demo · Timer starts / Reports",
                )}
              </p>
              {list.map((a) => (
                <div className="line" key={a.id}>
                  {t(...a.name)}
                  <strong>
                    {[data.sessions, data.reports]
                      .map((arr) => arr.filter((r) => r.id === a.id).length)
                      .join(" / ")}
                  </strong>
                </div>
              ))}
            </>
          )}
          {modal === "find" && (
            <>
              {result && (
                <Matches
                  {...{ result, t, place }}
                  choose={choose}
                  back={() => show(null)}
                />
              )}
              <form
                style={result ? { display: "none" } : undefined}
                inert={busy}
                onSubmit={recommend}
                onChange={() => show(null)}
              >
                {!result && <QuickPicks {...{ list, h, t, choose }} />}
                <b>{t("自訂需求", "Custom preferences")}</b>
                {step === 1 && other && (
                  <small>
                    {t(
                      "不必提供目前位置，可從所有已收錄地點中推薦。",
                      "No location needed. Browse all mapped destinations.",
                    )}
                  </small>
                )}
                <label>
                  {t("想去的地點", "Destination")}
                  <select
                    name="destination"
                    defaultValue={step === 2 ? floor : ""}
                    onChange={(e) => {
                      if (e.target.value !== "")
                        e.target.form.elements.env.value = "";
                    }}
                  >
                    <option value="">{t("都可以", "Any")}</option>
                    {[1, 5, 6, 0]
                      .filter((f) => list.some((a) => a.floor === f))
                      .map((f) => (
                        <option key={f} value={f}>
                          {place(f)}
                        </option>
                      ))}
                  </select>
                </label>
                <label>
                  {t("可用時間（分鐘）", "Minutes available")}
                  <input
                    type="number"
                    min="1"
                    max="120"
                    name="minutes"
                    required
                    defaultValue="15"
                  />
                </label>
                <label>
                  {t("環境", "Environment")}
                  <select
                    name="env"
                    onChange={(e) => {
                      const dest = e.target.form.elements.destination;
                      if (e.target.value === "out") dest.value = "0";
                      else if (e.target.value === "in" && dest.value === "0")
                        dest.value = "";
                    }}
                  >
                    <option value="">{t("不限", "Any")}</option>
                    <option value="in">{t("室內", "Indoor")}</option>
                    <option value="out">{t("戶外", "Outdoor")}</option>
                  </select>
                </label>
                <label>
                  {t("休息需求", "Rest preference")}
                  <select name="need" defaultValue="nap">
                    <option value="study">{t("寫作業", "Study")}</option>
                    <option value="nap">{t("安靜小睡", "Quiet nap")}</option>
                    <option value="cool">{t("涼爽放鬆", "Cool down")}</option>
                    <option value="rest">{t("短暫歇腳", "Short break")}</option>
                  </select>
                </label>
                <label className="check">
                  <input type="checkbox" name="private" />
                  {t("重視隱私", "Prefer privacy")}
                </label>
                <label className="check">
                  <input type="checkbox" name="ai" />
                  {t(
                    "使用 OpenAI（需啟動後端）",
                    "Use OpenAI (requires backend)",
                  )}
                </label>
                <button className="primary" disabled={busy}>
                  <Sparkles />
                  {busy ? "…" : t("尋找休憩空間", "Find a space")}
                </button>
                {step === 1 && (
                  <button type="button" onClick={close}>
                    {t("自己選地圖", "Choose a map")}
                  </button>
                )}
              </form>
            </>
          )}
        </dialog>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
