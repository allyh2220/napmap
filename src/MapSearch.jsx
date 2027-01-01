import React, { useEffect, useMemo, useRef, useState } from "react";
import { Building2, LandPlot, Search, X } from "lucide-react";
import { PlaceIcon } from "./Place";
import { campuses } from "./campus.js";
import { alsoKnown, landmarksByName } from "./campusNames.js";
import "./mapSearch.css";

const plain = (s) =>
  s.normalize("NFKC").toLowerCase().replace(/臺/g, "台").replace(/[\s\-–·.,'’()（）／/&｜]+/g, " ").trim();
// Lower is better; null is no match. Short Latin words must start a word, so
// that "ee" doesn't find every "Engineering".
function score(entry, query) {
  let best = null;
  const words = query.split(" ");
  for (const [n, text] of entry.texts.entries()) {
    const tight = text.replace(/ /g, "");
    const starts = (w) => (" " + text).includes(" " + w);
    const inside = (w) => (/^[a-z]{1,2}$/.test(w) ? starts(w) : text.includes(w) || tight.includes(w));
    let s = null;
    if (text === query) s = 0;
    else if (text.startsWith(query) || tight.startsWith(query.replace(/ /g, ""))) s = 1;
    else if (starts(query)) s = 2;
    else if (inside(query)) s = 3;
    else if (words.length > 1 && words.every(inside)) s = 4;
    // The names themselves count for more than abbreviations.
    if (s != null) s += n < 2 ? 0 : 0.5;
    if (s != null && (best == null || s < best)) best = s;
  }
  return best;
}

// places: the resting places with what this student may use. choose(item)
// moves the map; clear() takes the highlight away again.
export default function MapSearch({ t, places, rooms, found, choose, clear, details }) {
  const [text, type] = useState(""),
    [open, show] = useState(false),
    [at, point] = useState(0);
  const box = useRef(null),
    input = useRef(null);
  const entries = useMemo(() => {
    const entry = (item, texts) => ({ ...item, texts: texts.filter(Boolean).map(plain) });
    return [
      ...places.map((p) =>
        entry({ kind: "place", id: p.id, name: p.name, place: p }, [
          ...p.name,
          ...(alsoKnown[p.id] || "").split(" "),
          alsoKnown[p.id],
          // Rooms and benches lead to the building or garden they are in.
          ...(p.floor == null ? [] : rooms.filter((r) => !!r.floor === !!p.floor).flatMap((r) => [...r.name, r.room])),
        ]),
      ),
      ...landmarksByName.map((b) => entry({ ...b, kind: "building" }, [...b.name, ...b.also, ...b.also[1].split(" ")])),
      ...campuses.map((c) =>
        entry({ kind: "campus", id: "campus:" + c.id, name: [c.name[0], c.name[1] + " Campus"], campus: c }, [...c.name, c.name[1] + " campus", c.id]),
      ),
    ];
  }, [places, rooms]);
  const query = plain(text);
  const results = useMemo(() => {
    if (!query) return [];
    const kinds = { place: 0, campus: 0.2, building: 0.3 };
    return entries
      .map((e) => ({ e, s: score(e, query) }))
      .filter(({ s }) => s != null)
      .sort((a, b) => a.s + kinds[a.e.kind] - (b.s + kinds[b.e.kind]))
      .slice(0, 8)
      .map(({ e }) => e);
  }, [entries, query]);
  useEffect(() => point(0), [query]);
  // Another pin was tapped, or the panel was closed: the search is over.
  const last = useRef(null);
  useEffect(() => {
    if (last.current && !found) {
      type("");
      show(false);
    }
    last.current = found;
  }, [found]);
  useEffect(() => {
    if (!open) return;
    const away = (e) => !box.current?.contains(e.target) && show(false);
    document.addEventListener("pointerdown", away, true);
    return () => document.removeEventListener("pointerdown", away, true);
  }, [open]);
  function take(item) {
    type(t(...item.name));
    show(false);
    input.current.blur(); // Puts the phone's keyboard away.
    choose(item);
  }
  function empty() {
    type("");
    clear();
    input.current.focus();
  }
  const kind = (e) =>
    e.kind === "place"
      ? details(e.place)
      : e.kind === "campus"
        ? t("校區", "Campus area")
        : t("建築／場地", "Building or area");
  const list = open && !!query;
  return (
    <div className="mapSearch" ref={box} role="search">
      <div className="searchBar">
        <Search aria-hidden="true" />
        <input
          ref={input}
          type="text"
          enterKeyHint="search"
          autoComplete="off"
          spellCheck="false"
          role="combobox"
          aria-expanded={list}
          aria-controls="searchResults"
          aria-autocomplete="list"
          aria-activedescendant={list && results[at] ? "result" + at : undefined}
          aria-label={t("搜尋建築或地點", "Search buildings or places")}
          placeholder={t("搜尋建築或地點", "Search buildings or places")}
          value={text}
          onFocus={(e) => {
            show(true);
            e.target.select();
          }}
          onChange={(e) => {
            type(e.target.value);
            show(true);
          }}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return; // Still picking characters.
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              show(true);
              if (results.length) point((at + (e.key === "ArrowDown" ? 1 : results.length - 1)) % results.length);
            } else if (e.key === "Enter" && list && results[at]) take(results[at]);
            else if (e.key === "Escape") (list ? show(false) : empty());
          }}
        />
        {text && (
          <button type="button" onClick={empty} aria-label={t("清除搜尋", "Clear search")}>
            <X />
          </button>
        )}
      </div>
      {list && (
        <ul id="searchResults" role="listbox" aria-label={t("搜尋結果", "Results")}>
          {results.map((e, i) => (
            <li
              key={e.id}
              id={"result" + i}
              role="option"
              aria-selected={i === at}
              className={e.place?.locked ? "locked" : ""}
              ref={(el) => i === at && el?.scrollIntoView({ block: "nearest" })}
              onPointerEnter={(p) => p.pointerType === "mouse" && point(i)}
              onClick={() => take(e)}
            >
              <i>{e.place ? <PlaceIcon place={e.place} /> : e.kind === "campus" ? <LandPlot /> : <Building2 />}</i>
              <span>
                <strong>{t(...e.name)}</strong>
                <small>
                  {t(e.name[1], e.name[0])} · {kind(e)}
                </small>
              </span>
            </li>
          ))}
          {!results.length && (
            <li className="nothing" role="status">
              {t("找不到符合的地點", "No matching building or place")}
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
