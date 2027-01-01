import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Building2,
  Lightbulb,
  MapPin,
  Trash2,
  LocateFixed,
  Lock,
  Plus,
  Minus,
  X,
} from "lucide-react";
import Avatar from "./Avatar";
import { PlaceIcon, noiseWord, privacyWord } from "./Place";
import { PinMark } from "./Status";
import MapSearch from "./MapSearch";
import { WeatherScene, WeatherSign } from "./Weather.jsx";
import { available } from "./model";
import { compare, value, napLength, faculties } from "./profile";
import { count } from "./usage";
import { useMapView } from "./useMapView.js";
import { campusAt, campuses, places, toMap, inside, metres } from "./campus.js";
import Stage, { prepare } from "./map3d/Stage";
import { flat, project } from "./map3d/projection.js";
import { roofOf } from "./map3d/roofs.js";
import { arrange } from "./map3d/layout.js";
import "./campusMap.css";

// Follows the phone's position while the campus map is open.
// The position stays on the device: it is never saved or sent.
function useLocation(ready) {
  const [pos, set] = useState({ state: "asking" });
  const watch = useRef(null);
  function start() {
    if (!navigator.geolocation) return set({ state: "unavailable" });
    if (watch.current != null) navigator.geolocation.clearWatch(watch.current);
    set((p) => (p.state === "found" ? p : { state: "asking" }));
    watch.current = navigator.geolocation.watchPosition(
      ({ coords }) =>
        set({
          state: "found",
          accuracy: coords.accuracy,
          ...toMap(coords.latitude, coords.longitude),
        }),
      (e) =>
        set((p) =>
          p.state === "found" && e.code !== 1
            ? p
            : { state: e.code === 1 ? "denied" : "unavailable" },
        ),
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 },
    );
  }
  useEffect(() => {
    if (!ready) return;
    start();
    return () => {
      if (watch.current != null)
        navigator.geolocation.clearWatch(watch.current);
    };
  }, [ready]);
  return [pos, start];
}

// A pin floats above its spot: a soft shadow, a thin stem and the marker.
function Pin({ spot, locked, children }) {
  const { lift, r, small } = spot;
  return (
    <>
      {!small && (
        <>
          <ellipse className="pinShade" rx={r * 0.55} ry={r * 0.26} />
          <path className="pinStem" d={`M0 0V${r - lift}`} />
          <path className="reach" d={`M0 0V${-lift}`} />
        </>
      )}
      <g transform={`translate(0 ${-lift})`}>
        <circle className="hit" r={small ? 11 : Math.max(22, r + 4)} />
        {!small && <circle className={"zone" + (locked ? " shut" : "")} r={r + 6} />}
        {children}
      </g>
    </>
  );
}

let searched = null;
export default function CampusMap({
  t,
  h,
  rooms,
  profile,
  enter,
  ideas,
  removeIdea,
  starts,
  weather,
  resting,
  placing,
  place,
  choose,
}) {
  const [me, locate] = useLocation(!!profile);
  const [all, showAll] = useState(false);
  const [picked, setPicked] = useState(null);
  // What the search found: a place, a campus, or any other building or area.
  const [found, setFound] = useState(null);
  const pickPlace = (id) => {
    setFound(null);
    setPicked(id);
  };
  const [note, tell] = useState(null);
  // The 3D model: "loading", "ready", or "failed" on phones without WebGL.
  const [model, setModel] = useState("loading");
  // Then get the garden ready, so walking into it takes no waiting.
  useEffect(() => {
    if (model !== "ready") return;
    const later = setTimeout(() => prepare("garden").catch(() => {}), 1200);
    return () => clearTimeout(later);
  }, [model]);
  const here = me.state === "found" && inside(me);
  const needs = profile?.needs || {};

  // Places this student can use now, best match first.
  const list = places
    .map((p) => {
      const locked = !!p.faculty && !p.faculty.includes(profile?.faculty);
      const away = here ? metres(me, p) : null;
      // Buildings with a floor plan are judged by their best free room.
      const options = (
        p.floor == null
          ? [p]
          : rooms.filter((r) => (p.floor ? r.floor : !r.floor))
      )
        .filter((r) => !locked && available(r, h, Math.min(60, napLength(needs))))
        .map((r) => ({ r, match: compare(r, needs) }))
        .sort((a, b) => b.match.sum - a.match.sum || b.r.free - a.r.free);
      const best = options[0];
      return {
        ...p,
        locked,
        away,
        options,
        room: best?.r,
        match: best?.match,
        spots: options.reduce((n, o) => n + o.r.free, 0),
        value: best ? value(best.match, away) : -99,
      };
    })
    .sort((a, b) => b.value - a.value);
  const usable = list.filter((p) => !p.locked);
  // One search each time the map opens or the needs change. missing lists the
  // needs that no free space meets; empty if only the combination fails.
  useEffect(() => {
    const wish = profile && profile.faculty + JSON.stringify(needs);
    if (!profile || searched === wish) return;
    searched = wish;
    const found = usable.flatMap((p) => p.options.map((o) => o.match));
    if (found.some((m) => m.met === m.of)) return count("search");
    count("search", {
      missing: found.length
        ? Object.keys(found[0].parts).filter((k) => !found.some((m) => m.parts[k] === 1))
        : ["space"],
    });
  }, [profile]);
  const top = usable[0]?.room ? usable[0] : null;
  const idea = ideas.find((i) => i.id === picked);
  const shown = usable.find((p) => p.id === picked) || top;
  const rest = usable.filter((p) => p !== shown);
  // A place of another faculty, or a building without resting places, has a
  // card of its own. It takes the highlight until the search is cleared.
  const closed = found?.place && list.find((p) => p.id === found.id && p.locked);
  const other = found && !found.place ? found : null;
  const lit = closed || other ? null : shown;

  const map = useMapView(places.filter((p) => ["garden", "library"].includes(p.id)));
  const focus = () =>
    map.show([...(here ? [me] : []), ...usable.filter((p) => p.room).slice(0, here ? 1 : 2)]);
  // Frame the user and the best place, unless they already moved the map.
  useEffect(() => {
    if (profile && !placing && !map.touched.current) focus();
  }, [here, profile]);
  useEffect(() => {
    pickPlace(null);
  }, [profile]);
  // The logo was tapped: back to how the map looked at first.
  useEffect(() => {
    if (!starts || !profile) return;
    pickPlace(null);
    showAll(false);
    tell(null);
    focus();
  }, [starts]);
  useEffect(() => {
    if (!note) return;
    const timer = setTimeout(() => tell(null), 4000);
    return () => clearTimeout(timer);
  }, [note]);

  // Goes to a search result, without opening its floor plan yet.
  const latest = useRef(null);
  async function goTo(item) {
    latest.current = item.id;
    tell(null);
    showAll(false);
    if (item.place) {
      const p = list.find((q) => q.id === item.id);
      if (!p.locked && p.floor == null) count("view", { space: p.id });
      setPicked(p.locked ? null : p.id);
      setFound(item);
      return map.centre({ x: p.x, y: p.y, up: roofOf(p.id) + 6 }, 240);
    }
    if (item.campus) {
      const [x, y] = item.campus.label;
      setFound({ ...item, x, y, up: 1 });
      return map.centre({ x, y }, 400, 560, true);
    }
    const { whereIs } = await import("./map3d/finder.js");
    if (latest.current !== item.id) return;
    const spot = whereIs(item.parts);
    setFound({ ...item, ...spot });
    map.centre(spot, 240);
  }
  useEffect(() => {
    if (placing) setFound(null);
  }, [placing]);

  // Placing a pin for a suggestion: the pin stays in the middle and the map
  // moves under it. placing is true (from the menu) or a point (long press).
  const hold = useRef(null);
  useEffect(() => {
    map.loosen(!!placing);
    if (placing) map.lookAt(placing.x ? placing : here ? me : map.middle, 260);
  }, [placing]);
  useEffect(() => {
    if (ideas.length && ideas[0].at > Date.now() - 1000) pickPlace(ideas[0].id);
  }, [ideas.length]);
  const target = placing && campusAt(map.middle);
  function press(e) {
    tell(null);
    clearTimeout(hold.current?.timer);
    if (placing || !profile || !e.isPrimary) return (hold.current = null);
    const at = map.spot(e);
    hold.current = {
      x: e.clientX,
      y: e.clientY,
      timer: setTimeout(() => {
        map.dragged.current = true; // Lifting the finger isn't a tap.
        place(at);
      }, 550),
    };
  }
  const release = (e) => {
    const { x, y, timer } = hold.current || {};
    if (e.type !== "pointermove" || Math.hypot(e.clientX - x, e.clientY - y) > 7)
      clearTimeout(timer);
  };

  // Moves in on a building or the garden, then opens its floor plan.
  const door = useRef(null);
  useEffect(() => () => clearTimeout(door.current), []);
  function goIn(p) {
    const inside = () => enter(p.room?.floor ?? p.floor, p.room?.id);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return inside();
    clearTimeout(door.current);
    map.centre({ x: p.x, y: p.y, up: roofOf(p.id) / 2 }, 96, 520);
    door.current = setTimeout(inside, 500);
  }
  function open(p, el) {
    if (placing) return;
    if (!p.locked) {
      tell(null);
      if (p.id === "pd") {
        if (picked === p.id && !found) return goIn(p);
        clearTimeout(door.current);
        showAll(false);
        pickPlace(p.id);
        map.centre({ x: p.x, y: p.y, up: roofOf(p.id) / 2 }, 96, 520);
        return;
      }
      if (p.floor != null) return goIn(p);
      showAll(false);
      count("view", { space: p.id });
      map.centre({ x: p.x, y: p.y, up: roofOf(p.id) + 6 }, 300);
      return pickPlace(p.id);
    }
    const pin = el.querySelector(".pinDot").getBoundingClientRect(),
      box = map.svg.current.getBoundingClientRect();
    tell({
      id: p.id,
      x: Math.min(Math.max(pin.x + pin.width / 2 - box.x, 132), box.width - 132),
      y: pin.y - box.y,
      under: pin.y - box.y < 110,
      owner: faculties.find((f) => f.id === p.faculty[0]).name,
    });
  }
  const pickIdea = (i) => {
    map.centre(i, 300);
    pickPlace(i.id);
  };
  // Labels are drawn in screen pixels.
  const at = (x, y, up) => {
    const p = project({ x, y }, up);
    return `translate(${p.x} ${p.y}) scale(${map.size})`;
  };
  // Pins and names make room for each other, most important first.
  const near = Math.round(map.size * 100) / 100;
  const chosen = closed || other || idea || shown;
  const spots = useMemo(() => {
    const item = (p, r, name, up) => {
      const v = project(p, up);
      return { id: p.id, x: v.x / near, y: v.y / near, r, name, keep: p === chosen };
    };
    const pins = list.map((p) =>
      item(p, p === closed ? 15 : p.locked ? 11 : p === lit ? 20 : 16,
        (p === lit || p === closed || near < (p.locked ? 0.62 : 1.45)) && t(...p.name), roofOf(p.id)),
    );
    const own = ideas.map((i) => item(i, 16, (i === idea || near < 1.45) && i.name, 1));
    const extra = other ? [item(other, 18, t(...other.name), other.up)] : [];
    const first = (i) => (i.keep ? 0 : i.r === 11 ? 2 : 1);
    const areas = campuses.map((c) => {
      const v = project({ x: c.label[0], y: c.label[1] });
      return { id: c.id, x: v.x / near, y: v.y / near - 12, name: near > 0.62 && t(...c.name), text: true };
    });
    const self = here
      ? [{ ...item({ ...me, id: "me" }, 22, profile?.name), fixed: true }]
      : [];
    return arrange([...self, ...[...extra, ...pins, ...own].sort((a, b) => first(a) - first(b)), ...areas]);
  }, [here && me.x, here && me.y, profile?.name, near, chosen, ideas, t("zh", "en"), list.map((p) => p.id + p.locked).join()]);
  // What the model highlights.
  const marks = {
    places: Object.fromEntries(
      list.map((p) => [
        p.id,
        { open: !p.locked && !!p.room, chosen: (p === lit && !idea) || p === closed },
      ]),
    ),
    found: other?.parts || null,
  };
  const far = me.state === "found" && !here ? metres(me, places[1]) : 0;
  const status = {
    asking: profile ? t("正在尋找你的位置…", "Finding your location…") : "",
    denied: t(
      "未開啟定位。請在瀏覽器設定允許位置權限，再點定位按鈕。",
      "Location is off. Allow it in your browser settings, then tap the location button.",
    ),
    unavailable: t(
      "目前無法取得位置，請點定位按鈕再試一次。",
      "Your location isn't available right now. Tap the location button to try again.",
    ),
    found: here
      ? ""
      : t(
          "你目前不在校園內，距離約 " + (far / 1000).toFixed(1) + " 公里。",
          "You're off campus, about " + (far / 1000).toFixed(1) + " km away.",
        ),
  }[me.state];
  const distance = (p) =>
    here &&
    t("約 " + Math.round(p.away / 10) * 10 + " 公尺", "about " + Math.round(p.away / 10) * 10 + " m");
  const details = (p) =>
    p.room
      ? [noiseWord(t, p.room.noise), p.room.temp + " °C", distance(p)].filter(Boolean).join(" · ")
      : t("現在沒有空位或未開放", "Full or closed right now");
  const row = (p) => (
    <button key={p.id} onClick={() => open(p)}>
      <i>
        <PlaceIcon place={p} />
      </i>
      <span>
        <strong>{t(...p.name)}</strong>
        <small>{details(p)}</small>
      </span>
      <ArrowRight />
    </button>
  );
  return (
    <main className="campusView">
      <h1>{t("成大校園地圖", "NCKU campus map")}</h1>
      {profile && !placing && (
        <MapSearch
          t={t}
          places={list}
          rooms={rooms}
          found={found}
          choose={goTo}
          clear={() => found && pickPlace(null)}
          details={(p) =>
            p.locked
              ? t(faculties.find((f) => f.id === p.faculty[0]).name[0] + "專用", "for " + faculties.find((f) => f.id === p.faculty[0]).name[1])
              : p.room
                ? t(p.room.free + " 個空位", p.room.free + " free spots")
                : t("客滿或未開放", "full or closed")
          }
        />
      )}
      <p className="where" role="status">
        {status}
      </p>
      {model !== "failed" && (
        <Stage name="campus" box={map.window} marks={marks} onState={setModel} />
      )}
      {/* Decorative animals; they stand for nobody. */}
      {model === "ready" && !placing && <Stage name="strollers" box={map.window} />}
      <WeatherScene now={weather.now} />
      <svg
        className="campusMap"
        ref={map.svg}
        viewBox={map.window.join(" ")}
        role="group"
        aria-label={t("校園地圖", "Campus map")}
        onPointerDown={press}
        onPointerMove={release}
        onPointerUp={release}
        onPointerCancel={release}
        onContextMenu={(e) => e.preventDefault()}
        onClick={(e) =>
          placing && !map.dragged.current && map.lookAt(map.spot(e))
        }
      >
        <defs>
          <pattern id="closedArea" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="7" height="7" fill="#e3e6dc" />
            <path d="M0 0v7" stroke="#c3cbbf" strokeWidth="2.5" />
          </pattern>
        </defs>
        <text className="road" transform={at(212, 722)}>
          {t("大學路", "Daxue Rd")}
        </text>
        {campuses.map((c) => (
          <g key={c.id}>
            {model === "failed" && (
              <polygon
                className="block"
                points={c.poly.map(([x, y]) => Object.values(project({ x, y })).join()).join(" ")}
              />
            )}
            {spots[c.id].name && (
              <text className="name" transform={at(...c.label)}>
                {t(...c.name)}
              </text>
            )}
          </g>
        ))}
        {[...list].reverse().map((p) => (
          <g
            key={p.id}
            data-place={p.id}
            className={
              "place" +
              (p.locked ? " locked" : p.room ? "" : " none") +
              (p === lit ? " best" : "") +
              (p === closed ? " found" : "") +
              (spots[p.id].small ? " small" : "")
            }
            transform={at(p.x, p.y, roofOf(p.id))}
            role="button"
            tabIndex="0"
            aria-label={
              t(...p.name) +
              ", " +
              (p.locked ? t("不是你的學院", "not your faculty") : details(p))
            }
            onClick={(e) => !map.dragged.current && open(p, e.currentTarget)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                open(p, e.currentTarget);
              }
            }}
          >
            <Pin spot={spots[p.id]} locked={p.locked}>
              <circle className="pinDot" r={spots[p.id].r} />
              {!spots[p.id].small && (
                <PlaceIcon
                  place={p}
                  className="pinIcon"
                  {...(p.locked
                    ? { x: -6, y: -6, width: 12, height: 12 }
                    : { x: -9, y: -9, width: 18, height: 18 })}
                />
              )}
              {!p.locked && (p === top || !p.room) && (
                <PinMark best={p === top} r={p === lit ? 20 : 16} />
              )}
            </Pin>
            {spots[p.id].name && (
              <text className="placeName" y={spots[p.id].name}>
                {t(...p.name)}
              </text>
            )}
          </g>
        ))}
        {ideas.map((i) => (
          <g
            key={i.id}
            data-place={i.id}
            className={"place idea" + (i === idea ? " best" : "")}
            transform={at(i.x, i.y, 1)}
            role="button"
            tabIndex="0"
            aria-label={i.name + ", " + t("你推薦的空間", "suggested by you")}
            onClick={() => !map.dragged.current && !placing && pickIdea(i)}
            onKeyDown={(e) => e.key === "Enter" && !placing && pickIdea(i)}
          >
            <Pin spot={spots[i.id]}>
              <circle className="pinDot" r={spots[i.id].r} />
              {!spots[i.id].small && (
                <Lightbulb className="pinIcon" x="-9" y="-9" width="18" height="18" />
              )}
            </Pin>
            {spots[i.id].name && (
              <text className="placeName" y={spots[i.id].name}>
                {i.name}
              </text>
            )}
          </g>
        ))}
        {other && spots[other.id] && (
          <g className="place best found" transform={at(other.x, other.y, other.up)}>
            <Pin spot={spots[other.id]}>
              <circle className="pinDot" r={spots[other.id].r} />
              <Building2 className="pinIcon" x="-9" y="-9" width="18" height="18" />
            </Pin>
            <text className="placeName" y={spots[other.id].name}>
              {t(...other.name)}
            </text>
          </g>
        )}
        {here && (
          <g className="me" transform={at(me.x, me.y)}>
            <ellipse
              className="range"
              rx={Math.min(90, Math.max(28, me.accuracy / 1.85 / map.size))}
              ry={Math.min(90, Math.max(28, me.accuracy / 1.85 / map.size)) * flat}
            />
            <circle className="dot" r="22" />
            {profile && (
              <Avatar
                kind={profile.animal}
                alive={!resting}
                x="-16"
                y="-16"
                width="32"
                height="32"
              />
            )}
            {profile?.name && (
              <text className="placeName" y="39">
                {profile.name}
              </text>
            )}
          </g>
        )}
        {placing && (
          <g className={"newPin" + (target ? "" : " off")} transform={at(map.middle.x, map.middle.y)}>
            <ellipse rx="9" ry="4" />
            <path d="M0 0C-5 -12 -19 -19 -19 -34A19 19 0 0 1 19 -34C19 -19 5 -12 0 0" />
            <Lightbulb x="-11" y="-46" width="22" height="22" />
          </g>
        )}
      </svg>
      {note && (
        <p
          className={"notYours" + (note.under ? " under" : "")}
          role="alert"
          style={{ left: note.x, top: note.y }}
        >
          <Lock />
          {t(
            "這裡是" + note.owner[0] + "，不是你的學院喔。",
            "Not your faculty. This one is for " + note.owner[1] + ".",
          )}
        </p>
      )}
      <section className="restPanel" ref={map.panel}>
        <WeatherSign now={weather.now} t={t} />
        <div className="mapControls">
          <button
            className="locate"
            onClick={() => {
              locate();
              if (!placing) focus();
              else if (here) map.lookAt(me);
            }}
            aria-label={t("顯示我的位置", "Show my location")}
          >
            <LocateFixed />
          </button>
          <div className="zoomer">
            <button
              onClick={() => map.zoom(1.4)}
              disabled={map.closest}
              aria-label={t("放大", "Zoom in")}
            >
              <Plus />
            </button>
            <button
              onClick={() => map.zoom(1 / 1.4)}
              disabled={map.furthest}
              aria-label={t("縮小", "Zoom out")}
            >
              <Minus />
            </button>
          </div>
        </div>
        {placing ? (
          <div className="pickCard placing">
            <h2>{t("這個地方在哪裡？", "Where is it?")}</h2>
            <p>
              {t(
                "移動地圖，讓圖釘對準位置；也可以直接點地圖。",
                "Move the map until the pin is on the spot, or tap the spot.",
              )}
            </p>
            <b className="roomName" role="status">
              <MapPin />
              {target
                ? t(...target.name)
                : t("請把圖釘移到校園內", "Move the pin onto the campus")}
            </b>
            <div className="placeButtons">
              <button onClick={() => place(null)}>{t("取消", "Cancel")}</button>
              <button
                className="primary"
                disabled={!target}
                onClick={() => choose(map.middle)}
              >
                {t("就是這裡", "This is the spot")}
              </button>
            </div>
          </div>
        ) : closed || other ? (
          <div className="pickCard">
            <div className="pickHead">
              <small>{t("搜尋結果", "Search result")}</small>
              <button onClick={() => pickPlace(null)} aria-label={t("回到推薦", "Back to the suggestion")}>
                <X />
              </button>
            </div>
            <h2>{t(...(closed || other).name)}</h2>
            <p className="otherName">
              {[
                t((closed || other).name[1], (closed || other).name[0]),
                !other?.campus && campusAt(closed || other) && t(...campusAt(closed || other).name),
                here && distance({ away: metres(me, closed || other) }),
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
            {closed ? (
              <p className="closedTo">
                <Lock />
                {t(
                  "這裡是" + faculties.find((f) => f.id === closed.faculty[0]).name[0] + "，不是你的學院喔。",
                  "Not your faculty. This one is for " + faculties.find((f) => f.id === closed.faculty[0]).name[1] + ".",
                )}
              </p>
            ) : (
              !other.campus && <p>{t("napmap 尚未收錄這裡的休息空間。", "No resting places listed here yet.")}</p>
            )}
          </div>
        ) : idea ? (
          <div className="pickCard">
            <div className="pickHead">
              <small>{t("你推薦的空間", "Suggested by you")}</small>
              <button onClick={() => pickPlace(null)} aria-label={t("回到推薦", "Back to the suggestion")}>
                <X />
              </button>
            </div>
            <h2>{idea.name}</h2>
            <p>
              {[
                idea.indoor ? t("室內", "Indoors") : t("戶外", "Outdoors"),
                idea.where,
                campusAt(idea) && t(...campusAt(idea).name),
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
            {idea.note && <p>{idea.note}</p>}
            <button className="removeIdea" onClick={() => removeIdea(idea.id)}>
              <Trash2 />
              {t("移除推薦", "Remove suggestion")}
            </button>
          </div>
        ) : shown ? (
          <div className="pickCard">
            <div className="pickHead">
              <small>
                {shown === top
                  ? shown.match.of
                    ? t("最適合你", "Best for you")
                    : t("推薦給你", "Suggested for you")
                  : t("你選的地點", "Selected place")}
              </small>
              {shown !== top && (
                <button onClick={() => pickPlace(null)} aria-label={t("回到推薦", "Back to the suggestion")}>
                  <X />
                </button>
              )}
            </div>
            <h2>{t(...shown.name)}</h2>
            {shown.room && shown.floor != null && <b className="roomName">{t(...shown.room.name)}</b>}
            {shown.room ? (
              <>
                <p>
                  {[
                    noiseWord(t, shown.room.noise),
                    privacyWord(t, shown.room.privacy),
                    shown.room.temp + " °C",
                    distance(shown),
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
                <p>
                  {t(shown.room.free + " 個空位", shown.room.free + " free spots")}
                  {!!shown.match.of &&
                    " · " +
                      (shown.match.met === shown.match.of
                        ? t("符合你的所有需求", "fits all your needs")
                        : t(
                        "符合你 " + shown.match.of + " 項需求中的 " + shown.match.met + " 項",
                        "meets " + shown.match.met + " of your " + shown.match.of + " needs",
                      ))}
                </p>
              </>
            ) : (
              <p>{details(shown)}</p>
            )}
            {shown.floor == null && (
              <p className="noPlan">{t("這裡還沒有樓層圖。", "No floor plan for this place yet.")}</p>
            )}
            {shown.floor != null && (
              <button className="primary" onClick={() => goIn(shown)}>
                {t("看樓層圖", "Open the floor plan")}
                <ArrowRight />
              </button>
            )}
          </div>
        ) : (
          <p>{t("目前沒有符合時間的空位。", "Nothing is free for that long right now.")}</p>
        )}
        {!placing && (<>
        <button className="moreToggle" aria-expanded={all} onClick={() => showAll(!all)}>
          {t("其他你能去的地方（" + rest.length + "）", "Other places you can go (" + rest.length + ")")}
          {all ? <ChevronDown /> : <ChevronUp />}
        </button>
        {all && <div className="nearby">{rest.map(row)}</div>}
        <small className="mapNote">
          {t(
            "空位、環境與開放時間為模擬資料。你的位置只在此裝置上使用。",
            "Spots, conditions and opening hours are sample data. Your location stays on this device.",
          )}{" "}
          {t("建築輪廓：", "Building outlines: ")}
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
            © OpenStreetMap
          </a>
          {t("；高度與植栽為示意。", "; heights and planting are indicative.")}
          {weather.live && (
            <>
              {" "}
              {t("天氣：", "Weather: ")}
              <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
                Open-Meteo.com
              </a>
            </>
          )}
        </small>
        </>)}
      </section>
    </main>
  );
}
