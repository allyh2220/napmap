import { demo } from "./demo";
import {useCloud} from "./cloud";
import { bookings, dayNumber, dayString } from "./events";
import { gardenReminder } from "./SafetyAlert";
import { reviewData, Reviews } from "./Reviews";
import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Languages,
  Clock3,
  X,
  Timer,
  ArrowLeft,
  SlidersHorizontal,
} from "lucide-react";
import InteractiveMap from "./InteractiveMap";
import SpaceCard from "./SpaceCard";
import ReportForm from "./ReportForm";
import RestTimer from "./RestTimer";
import { repository, allowed } from "./model";
import "./style.css";
import "./studio.css";
import "./floorView.css";
import "./status.css";
import { schedule, clock, days, notice } from "./schedule";
import { updateVisit, interval } from "./visit.js";
import { CountForm, Survey } from "./Visit.jsx";
import Welcome from "./Welcome";
import { Mark } from "./Wordmark";
import { StatusMark, statuses } from "./Status";
import CampusMap from "./CampusMap";
import Onboarding from "./Onboarding";
import ProfileMenu from "./ProfileMenu";
import SafetyInfo from "./SafetyInfo";
import RestHistory from "./RestHistory";
import Suggest from "./Suggest";
import { buzz, startPhoneTimer, stopPhoneTimer } from "./phoneTimer";
import { recordVisit, restHistory } from "./history";
import { readProfile, saveProfile } from "./profile";
import { campusOf, count, placeOf, readUsage, setSharing, stayed } from "./usage";
import ShareChoice from "./ShareChoice";
import Report from "./Report";
import { useWeather } from "./weather.js";
function App() {
  // "home" (intro, only when the app opens) → "campus" (campus map) → "floor"
  // (floor plan). "report" is the semester report, opened from Data sharing.
  const [screen, show] = useState(demo ? "campus" : "home");
  const home = screen === "home";
  const weather = useWeather(!home);
  function visit(next) {
    setPlacing(null);
    show(next);
    window.scrollTo(0, 0);
  }
  const [last, left] = useState(null);
  const [data, set] = useState(repository.load),
    [en, lang] = useState(false),
    [profile, know] = useState(readProfile),
    [editing, edit] = useState(null),
    [share, agree] = useState(() => readUsage().publicCheckIns ?? false),
    // A new suggestion: placing its pin, then the chosen spot.
    [placing, setPlacing] = useState(null),
    [spot, choose] = useState(null),
    // Counts taps on the logo; each brings back the original map.
    [starts, restart] = useState(0),
    [chosen, level] = useState(5),
    [id, pick] = useState("a004-open"),
    [sim, simulate] = useState(null),
    [now, tick] = useState(Date.now()),
    [modal, open] = useState(""),
    [timer, time] = useState(null);
  const t = (a, b) => (en ? b : a);
  // Planning & Design rooms are for that faculty; some are for ICID only.
  const design = profile?.faculty === "design",
    role = design && profile.icid ? "icid" : "other";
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
  const cloud = useCloud(!home && !!profile, data.visit, profile?.animal, share);
  const list = data.spaces.map(a => {
    const others = cloud.snapshot?.visits.filter(v => v.room === a.id) || [];
    if (!others.length) return a;
    return {...a, others, free:a.free == null ? null : Math.max(0,a.free-others.length),
      people:(a.people ?? 0)+others.length};
  })
      .filter(
        (a) =>
          a.floor !== 2 &&
          !/^hr-0[1-6]$/.test(a.id) &&
          allowed(a, role) &&
          (!a.floor || design),
      )
      .map((a) => schedule(a, day, minute, upcoming)),
    floor = [chosen, 5, 0].find((f) => list.some((a) => a.floor === f)),
    spots = list.filter((a) => a.floor === floor),
    s = spots.find((a) => a.id === id) || spots[0];
  const place = (f) =>
    f
      ? t("規劃設計大樓", "Planning & Design") + " " + f + "F"
      : t("榕園", "Banyan Garden");
  const change = (d) => {
    if (share && d.visit && d.visit.id !== data.visit?.id && cloud.snapshot)
      cloud.send("stats",{place:d.visit.id});
    repository.save(d);
    set(d);
  };
  const ideas = data.ideas || [];
  const current = data.spaces.find((a) => a.id === data.visit?.id);
  const active = list.find((a) => a.id === data.visit?.id);
  const due = current && now >= data.visit.remind;
  function countLeave(id) {
    const stay = (data.visits || []).findLast((v) => v.id === id && !v.left);
    count("leave", { space: id, ...(stay && stayed(stay.at)) });
  }
  function countFeedback({ id, score, feel }) {
    if (score || feel)
      count("feedback", { space: id, ...(score && { score: +score }), ...(feel && { feel: +feel }) });
  }
  function act(action, total = null) {
    const target = action === "arrive" ? s : current;
    if (!target) return;
    const next = updateVisit(data, target.id, action, total);
    if (next === data) return;
    change(recordVisit(next, target.id, action));
    if (action === "arrive") count("arrive", { space: target.id });
    if (action === "leave") {
      countLeave(target.id);
      left(target);
      if (timer?.id === target.id) time(null);
      open("survey");
    } else if (action === "count") close();
    else open("count");
  }
  useEffect(() => {
    // No question while the rest timer is running.
    if (due && !modal && !(timer && !timer.done)) open("reminder");
  }, [due, modal, timer]);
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
  // The phone's own player and the browser tab show the time left, too.
  useEffect(() => {
    if (!timer) return stopPhoneTimer();
    if (!timer.done) return;
    if (!modal || modal === "reminder") open("timer");
    // Vibrate first: without the track, phones may pause the page.
    buzz({
      title: t("休息結束！", "Time's up!"),
      body: t(...timer.name),
    }).finally(stopPhoneTimer);
  }, [timer]);
  const secondsLeft =
    timer && !timer.done ? Math.max(0, Math.ceil((timer.end - now) / 1000)) : 0;
  const countdown =
    Math.floor(secondsLeft / 60) + ":" + String(secondsLeft % 60).padStart(2, "0");
  useEffect(() => {
    document.title = secondsLeft ? countdown + " · napmap" : "napmap · NCKU";
  }, [secondsLeft]);
  useEffect(() => {
    if (timer && !timer.done) {
      const task = setTimeout(
        () => time({ ...timer, done: true }),
        Math.max(0, timer.end - Date.now()),
      );
      return () => clearTimeout(task);
    }
  }, [timer]);
  function select(i, tapped = true) {
    if (tapped) count("view", { space: i });
    pick(i);
    open("detail");
  }
  function save({ others, reviewIn, rows, next, remaining, blocked, ...a }, r) {
    if (!r.safety && a.seats != null && a.free != null) {
      a.people = a.seats - a.free;
      a.seen = Date.now();
    }
    if (others?.length) {
      const original = data.spaces.find(b=>b.id===a.id);
      a.free = r.safety ? original.free : a.free == null ? null : Math.min(a.seats ?? Infinity,a.free+others.length);
      a.people = r.safety ? original.people : a.people == null ? null : Math.max(0,a.people-others.length);
    }
    change({
      ...data,
      spaces: [...data.spaces.filter((b) => b.id !== a.id), a],
      reports: [r, ...data.reports],
    });
    if (r.safety) count("safety", { campus: campusOf(placeOf(a.id)) });
    else countFeedback(r);
    close();
    select(a.id, false);
  }
  const review = s ? reviewData(data, s, t, cloud) : null;
  const vote = (key) => cloud.snapshot && review.items.some(r=>r.key===key && (r.demo || r.shared))
    ? cloud.send(cloud.snapshot.likes[key]?.[1] ? "unlike":"like",{target:key})
    :
    change({ ...data, likes: { ...data.likes, [key]: !data.likes?.[key] } });
  const titles = {
    reviews: t("評價與留言", "Reviews"),
    safety: t("安全資訊", "Safety info"),
    sharing: t("資料分享", "Data sharing"),
    history: t("我的休息紀錄", "My rest history"),
    count: t("已確認在場", "Checked in"),
    survey: t("分享休息體驗", "Rate your visit"),
    reminder: t("你還在現場嗎？", "Still here?"),
    suggest: t("推薦空間", "Suggest a space"),
    timer: t("休息計時器", "Rest timer"),
    report: t("回報狀況", "Report") + " · " + t(...s.name),
  };
  return (
    <>
      <header className={home ? "splashHeader" : undefined}>
        <div className="wrap flex">
          {home ? (
            <small className="splashTag">NCKU</small>
          ) : (
            <button
              type="button"
              className="brand"
              aria-label={t("napmap 主地圖", "napmap main map")}
              onClick={() => {
                open("");
                visit("campus");
                restart((n) => n + 1);
              }}
            >
              <Mark />
            </button>
          )}
          {!home && timer && (
            <button
              className="headerTimer"
              aria-label={timer.done ? undefined : t("還有 " + countdown, countdown + " left")}
              onClick={() => open("timer")}
            >
              <Timer />
              {timer.done ? t("時間到！", "Time's up!") : countdown}
            </button>
          )}
          <div className="tools">
            <button onClick={() => lang(!en)}>
              <Languages />
              {t("EN", "繁中")}
            </button>
            {!home && profile && (
              <ProfileMenu
                t={t}
                profile={profile}
                rests={restHistory(data).length}
                ideas={ideas.length}
                share={share}
                choose={(id) => {
                  if (id === "suggest") {
                    visit("campus");
                    setPlacing(true);
                  } else if (["safety", "history", "sharing"].includes(id)) open(id);
                  else edit(id);
                }}
              />
            )}
          </div>
        </div>
      </header>
      {/* Stays in view on every map while someone rests. */}
      {!home && screen !== "report" && current && (
        <div className="visitbar live">
          <b>
            {active ? t(...current.name) : t("其他地點", "Other space")}
            <small>{t("在場中", "Here")}</small>
          </b>
          <button onClick={() => act("confirm")}>
            {t("我還在現場", "Still here")}
          </button>
          <button onClick={() => act("leave")}>
            {t("我已離開", "Check out")}
          </button>
        </div>
      )}
      {home ? (
        <Welcome step={-1} t={t} role={role} go={() => visit("campus")} />
      ) : screen === "report" ? (
        <Report stats={cloud.snapshot?.stats} t={t} entries={readUsage().entries} back={() => visit("campus")} />
      ) : screen === "campus" ? (
        <CampusMap
          t={t}
          h={h}
          ideas={ideas}
          removeIdea={(id) =>
            change({ ...data, ideas: ideas.filter((i) => i.id !== id) })
          }
          starts={starts}
          weather={weather}
          // Asleep while checked in, until the rest timer is over.
          resting={timer ? !timer.done : !!current}
          placing={placing}
          place={setPlacing}
          choose={(at) => {
            choose(at);
            open("suggest");
          }}
          rooms={list}
          profile={profile}
          enter={(f, room) => {
            level(f);
            pick(room || null);
            visit("floor");
          }}
        />
      ) : (
      <main className={"floorView" + (floor ? "" : " outside")}>
        <div className="floorBar">
          <button
            className="toCampus"
            aria-label={t("校園地圖", "Campus map")}
            onClick={() => visit("campus")}
          >
            <ArrowLeft />
          </button>
          <h1>{floor ? t("規劃設計大樓", "Planning & Design") : place(0)}</h1>
          <div className="tools">
            <details className="map-options">
              <summary aria-label={t("地圖選項", "Map options")}>
                <SlidersHorizontal />
              </summary>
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
                <label className="campus-clock">
                  {t("天氣", "Weather")}
                  <select value={weather.demo} onChange={(e) => weather.show(e.target.value)}>
                    <option value="">{t("即時", "Live")}</option>
                    <option value="clear">{t("模擬：平穩", "Demo: calm")}</option>
                    <option value="rain">{t("模擬：下雨", "Demo: rain")}</option>
                    <option value="wind">{t("模擬：風大", "Demo: windy")}</option>
                    <option value="hot">{t("模擬：炎熱", "Demo: very hot")}</option>
                  </select>
                </label>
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
              </div>
            </details>
          </div>
        </div>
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
        {gardenReminder(floor, h, t) && (
          <div className="night">{gardenReminder(floor, h, t)}</div>
        )}
        <div className="floorMap">
            <InteractiveMap
              key={floor}
              spaces={spots}
              selected={id}
              onSelect={select}
              weather={weather.now}
              {...{ floor, h, t }}
            />
              {!!floor && (
              <div className="tabs floors" role="group" aria-label={t("樓層", "Floors")}>
                {[6, 5, 1]
                  .filter((f) => list.some((a) => a.floor === f))
                  .map((f) => (
                    <button
                      key={f}
                      aria-pressed={floor === f}
                      className={floor === f ? "chosen" : ""}
                      onClick={() => {
                        level(f);
                        pick(null);
                      }}
                    >
                      {f + "F"}
                    </button>
                  ))}
              </div>
              )}
        </div>
            <footer>
              {Object.keys(statuses).map((status) => (
                <b key={status}>
                  <StatusMark status={status} />
                  {t(...statuses[status].name)}
                </b>
              ))}
              <small>
                {t(
                  "115-1 部分課表 · 空位與環境為模擬資料",
                  "115-1 partial schedule · Simulated conditions",
                )}
                {!floor && weather.live && (
                  <>
                    {" · "}
                    <a className="credit" href="https://open-meteo.com/" target="_blank" rel="noreferrer">
                      {t("天氣：Open-Meteo.com", "Weather: Open-Meteo.com")}
                    </a>
                  </>
                )}
              </small>
            </footer>
      </main>
      )}
      {!home && (!profile || editing) && (
        <Onboarding
          t={t}
          key={editing}
          only={editing}
          saved={profile}
          close={() => edit(null)}
          done={({ share: answer, ...p }) => {
            if (answer != null) {
              setSharing(answer);
              agree(answer);
            }
            saveProfile(p);
            know(p);
            edit(null);
            pick(null);
            if (p.faculty !== "design" && floor) visit("campus");
          }}
        />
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
          {modal === "safety" && <SafetyInfo t={t} />}
          {modal === "sharing" && (
            <>
              <ShareChoice
                t={t}
                share={share}
                choose={(v) => {
                  setSharing(v);
                  agree(v);
                }}
              />
              <button
                className="seeReport"
                onClick={() => {
                  close();
                  visit("report");
                }}
              >
                {t("看看報告的樣子", "See what the report looks like")}
              </button>
            </>
          )}
          {modal === "history" && (
            <RestHistory
              t={t}
              data={data}
              canOpen={(id) => list.some((a) => a.id === id)}
              open={(a) => {
                level(a.floor);
                visit("floor");
                select(a.id, false);
              }}
              clear={() =>
                change({
                  ...data,
                  sessions: [],
                  // Keep the current stay, so checking out still works.
                  visits: (data.visits || []).filter(
                    (v) => !v.left && v.id === data.visit?.id,
                  ),
                })
              }
            />
          )}
          {modal === "reviews" && (
            <Reviews
              {...{ s, t, review, vote }}
              post={(r, publish) => {
                if (publish) return cloud.send("review",{place:s.id,stars:r.score,message:r.note});
                change({ ...data, reports: [r, ...data.reports] });
                countFeedback(r);
              }}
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
                countFeedback(r);
                close();
              }}
            />
          )}
          {modal === "suggest" && (
            <Suggest
              t={t}
              spot={spot}
              save={(idea) => {
                change({ ...data, ideas: [idea, ...ideas] });
                count("idea", { campus: campusOf(idea) });
                setPlacing(null);
                close();
              }}
            />
          )}
          {modal === "report" && (
            <ReportForm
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
                  if (m) {
                    // Starting the timer also checks in here.
                    let next = data;
                    if (next.visit && next.visit.id !== s.id) {
                      countLeave(next.visit.id);
                      next = recordVisit(
                        updateVisit(next, next.visit.id, "leave"),
                        next.visit.id,
                        "leave",
                      );
                    }
                    const arrived = updateVisit(next, s.id, "arrive");
                    if (arrived !== next) {
                      next = recordVisit(arrived, s.id, "arrive");
                      count("arrive", { space: s.id });
                    }
                    count("timer", { space: s.id, minutes: m });
                    change({
                      ...next,
                      sessions: [
                        ...next.sessions,
                        { id: s.id, minutes: m, at: Date.now() },
                      ],
                    });
                  }
                  const end = Date.now() + 60000 * m;
                  if (m)
                    startPhoneTimer({
                      end,
                      title:
                        t("休息到 ", "Resting until ") +
                        new Date(end).toLocaleTimeString("en-GB", {
                          timeZone: "Asia/Taipei",
                          hour: "2-digit",
                          minute: "2-digit",
                        }),
                      place: t(...s.name),
                      stop: () => time(null),
                      done: () =>
                        time((now) => now && { ...now, done: true }),
                    });
                  tick(Date.now());
                  time(
                    m
                      ? { end, name: s.name, id: s.id }
                      : null,
                  );
                  if (!m) close();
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
