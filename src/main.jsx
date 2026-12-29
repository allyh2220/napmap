import { bookings, dayNumber, dayString } from "./events";
import { gardenReminder } from "./SafetyAlert";
import { reviewData, Reviews } from "./Reviews";
import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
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
import { repository, allowed } from "./model";
import "./style.css";
import "./studio.css";
import { schedule, clock, days, notice } from "./schedule";
import { updateVisit, interval } from "./visit.js";
import { CountForm, Survey } from "./Visit.jsx";
import Welcome from "./Welcome";
import { Atlas, Panel, Top, defaults } from "./Journey";
import "./journey.css";
function App() {
  const [page, go] = useState("intro");
  const [profile, update] = useState(
    () => JSON.parse(localStorage.getItem("napProfile")) || defaults,
  );
  function navigate(dest) {
    go(dest);
    window.scrollTo(0, 0);
  }
  const [last, left] = useState(null);
  const [data, set] = useState(repository.load),
    [en, lang] = useState(false),
    role = profile.role,
    [floor, level] = useState(5),
    [id, pick] = useState("a004-open"),
    [sim, simulate] = useState(null),
    [now, tick] = useState(Date.now()),
    [modal, open] = useState(""),
    [timer, time] = useState(null);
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
    if (action === "arrive")
      next.actions = [
        ...(data.actions || []),
        { kind: "arrive", id: target.id, at: Date.now() },
      ];
    change(next);
    if (action === "leave") {
      left(target);
      if (timer?.id === target.id) time(null);
      open("survey");
    } else if (action === "count") close();
    else open("count");
  }
  useEffect(() => {
    if (due && !modal) open("reminder");
  }, [due, modal]);
  const close = () => {
    if (modal === "reviews") return open("detail");
    if (modal === "reminder" && current)
      change({
        ...data,
        visit: { ...data.visit, remind: Date.now() + interval },
      });
    open("");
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
  function select(i, track = true) {
    if (track)
      change({
        ...data,
        actions: [
          ...(data.actions || []),
          { kind: "view", id: i, at: Date.now() },
        ],
      });
    pick(i);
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
    select(a.id, false);
  }
  const review = s ? reviewData(data, s, t) : null;
  const vote = (key) =>
    change({ ...data, likes: { ...data.likes, [key]: !data.likes?.[key] } });
  const titles = {
    setup: t("初次見面！", "Welcome!"),
    menu: t("選單", "Menu"),
    avatar: t("個人資料", "Personal profile"),
    role: t("所屬系所", "Faculty"),
    need: t("休息需求", "Needs"),
    history: t("休息紀錄", "Rest history"),
    sos: t("緊急協助", "Emergency"),
    admin: t("管理端 · 學期報表", "Admin · Semester report"),
    reviews: t("評價與留言", "Reviews"),
    count: t("已確認在場", "Checked in"),
    survey: t("分享休息體驗", "Rate your visit"),
    reminder: t("你還在現場嗎？", "Still here?"),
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
              open("");
              navigate("intro");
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
          </button>
          <Top {...{ t, en, lang, profile, open, timer, now }} />
        </div>
      </header>
      {page === "intro" ? (
        <Welcome
          step={-1}
          t={t}
          role={role}
          go={() => {
            navigate("campus");
            if (!profile.saved) open("setup");
          }}
        />
      ) : page === "campus" ? (
        <Atlas
          {...{ profile, list, h, t, open }}
          enter={(f, room) => {
            level(f);
            pick(room || null);
            navigate("map");
            if (room) select(room);
          }}
        />
      ) : (
        <main className="wrap explorer">
          <button className="toCampus" onClick={() => navigate("campus")}>
            ← {t("校園地圖", "Campus map")}
          </button>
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
              <details className="map-options">
                <summary>{t("地圖選項", "Map options")}</summary>
                <div className="map-options-panel">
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
              </details>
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
                onSelect={(i) => select(i)}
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
                <b className="walker-key">
                  <svg
                    className="walker"
                    viewBox="0 0 16 22"
                    aria-hidden="true"
                  >
                    <circle cx="8" cy="4" r="3" />
                    <path d="M8 8v5m0-4-4 3m4-3 4 3M8 13l-3 6m3-6 4 6" />
                  </svg>
                  {t("小人代表估計在場人數", "Walkers show estimated users")}
                </b>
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
            if (e.target === e.currentTarget) {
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
            close();
          }}
        >
          <div className="flex">
            {modal === "detail" ? (
              <b>{t("空間詳情", "Space details")}</b>
            ) : (
              <h2>{titles[modal]}</h2>
            )}
            <button onClick={close} aria-label="Close">
              <X />
            </button>
          </div>
          <Panel
            {...{ modal, profile, data, t, open, close }}
            save={(p) => {
              localStorage.setItem("napProfile", JSON.stringify(p));
              update(p);
              if (p.role !== role) {
                level(5);
                pick(null);
                navigate("campus");
              }
              close();
            }}
          />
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
                  close();
                }}
              />
            </>
          )}
        </dialog>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
