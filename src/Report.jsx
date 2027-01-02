import React, { useMemo, useState } from "react";
import { ArrowLeft, Download, Printer } from "lucide-react";
import spaces from "./spaces.json";
import { campuses, places } from "./campus.js";
import { hourOf, least, semesterOf, slots, summarise } from "./usage.js";
import { sampleEntries } from "./sampleUsage.js";
import "./usage.css";

// The semester report for the administration, filled from the entries.
export default function Report({ stats, t, entries, back }) {
  const [sample, show] = useState(!entries.length);
  const all = useMemo(() => (sample ? sampleEntries() : entries), [sample, entries]);
  const terms = [...new Set(all.map((e) => semesterOf(e.at)))].sort().reverse();
  const [wanted, choose] = useState(null);
  const term = terms.includes(wanted) ? wanted : terms[0] || semesterOf(hourOf(Date.now()));
  const chosen = useMemo(() => all.filter((e) => semesterOf(e.at) === term), [all, term]);
  const r = useMemo(() => summarise(chosen), [chosen]);

  // Small numbers could point to one person, so the shared report hides them.
  const small = (n) => sample && n > 0 && n < least;
  const num = (n) => (small(n) ? "<" + least : n.toLocaleString("en-US"));
  const when = (n, value) => (n && !small(n) ? value() : "–");
  const share = (part, of) => when(of, () => Math.round((part / of) * 100) + "%");
  const campus = (id) => t(...(campuses.find((c) => c.id === id)?.name || ["其他", "Other"]));
  const place = (id) => t(...places.find((p) => p.id === id).name);
  const room = (id) => t(...spaces.find((s) => s.id === id).name);
  const hours = ([from, to]) => String(from).padStart(2, "0") + "–" + to;
  const month = (ym) =>
    new Date(ym + "-15T00:00:00Z").toLocaleString(t("zh-TW", "en-GB"), { month: "long", timeZone: "UTC" });
  const needs = {
    space: t("沒有空位或未開放", "No free or open space"),
    temp: t("溫度", "Temperature"),
    noise: t("安靜", "Low noise"),
    privacy: t("隱私", "Privacy"),
    at: t("開放時間", "Opening hours"),
    mix: t("單項符合，但沒有空間全部符合", "Each need is met somewhere, but not together"),
  };
  const peak = r.hours.indexOf(Math.max(...r.hours));
  const coldest = r.places
    .filter((p) => p.felt >= 20 && p.cool)
    .sort((a, b) => b.cool / b.felt - a.cool / a.felt)[0];
  const findings = [
    r.arrivals >= 20 && [
      share(r.hours[peak], r.arrivals),
      t("的到場在 " + hours(slots[peak]) + " 時", "of check-ins are between " + slots[peak][0] + ":00 and " + slots[peak][1] + ":00"),
    ],
    r.arrivals >= 20 && [
      share(r.places[0].arrivals, r.arrivals),
      t("的到場在" + place(r.places[0].id) + "，為使用最多的地點", "of check-ins are at " + place(r.places[0].id) + ", the most used place"),
    ],
    r.searches >= 20 && r.misses > 0 && [
      share(r.misses, r.searches),
      t("的搜尋找不到完全符合的空間，最常缺少：" + needs[r.missing[0][0]], "of searches find no space that fits every need. Most often missing: " + needs[r.missing[0][0]].toLowerCase()),
    ],
    coldest && [
      share(coldest.cool, coldest.felt),
      t("的" + place(coldest.id) + "體感回饋表示偏冷", "of comfort feedback on " + place(coldest.id) + " says it is too cool"),
    ],
  ].filter(Boolean);

  const bars = (rows) => {
    const top = Math.max(...rows.map(([, n]) => n), 1);
    return (
      <div className="countBars">
        {rows.map(([name, n]) => (
          <div key={name}>
            <span>{name}</span>
            <i>{n > 0 && !small(n) && <u style={{ width: (n / top) * 100 + "%" }} />}</i>
            <b>{num(n)}</b>
          </div>
        ))}
      </div>
    );
  };
  const table = (rows, name, head) => (
    <div className="reportTable">
      <table>
        <thead>
          <tr>
            {[head, t("到場", "Check-ins"), t("平均停留", "Average stay"), t("評分", "Rating"), t("偏冷", "Too cool"), t("偏熱", "Too warm"), t("查看", "Views")].map((h) => (
              <th key={h} scope="col">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((p) => (
            <tr key={p.id}>
              <th scope="row">{name(p.id)}</th>
              <td>{num(p.arrivals)}</td>
              <td>{when(p.stays, () => Math.round(p.minutes) + t(" 分", " min"))}</td>
              <td>{when(p.ratings, () => p.rating.toFixed(1))}</td>
              <td>{share(p.cool, p.felt)}</td>
              <td>{share(p.warm, p.felt)}</td>
              <td>{num(p.views)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
  const none = <p>{t("這個學期還沒有紀錄。", "Nothing counted this semester yet.")}</p>;
  function download() {
    const cols = ["kind", "at", "space", "campus", "minutes", "score", "feel", "missing"];
    const csv = [cols, ...chosen.map((e) => cols.map((c) => (Array.isArray(e[c]) ? e[c].join(" ") || "mix" : (e[c] ?? ""))))]
      .map((row) => row.join())
      .join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "napmap-" + term + (sample ? "-sample" : "") + ".csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  return (
    <main className="report">
      <div className="reportBar">
        <button className="toCampus" aria-label={t("校園地圖", "Campus map")} onClick={back}>
          <ArrowLeft />
        </button>
        <div className="reportSource" role="group" aria-label={t("資料來源", "Data shown")}>
          <button aria-pressed={sample} onClick={() => show(true)}>{t("範例資料", "Sample data")}</button>
          <button aria-pressed={!sample} onClick={() => show(false)}>{t("這支手機", "This phone")}</button>
        </div>
        {terms.length > 1 && (
          <select aria-label={t("學期", "Semester")} value={term} onChange={(e) => choose(e.target.value)}>
            {terms.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        )}
      </div>
      {stats && <section><h2>{t("雲端報到次數 · 累計（僅含同意分享者）","Cloud check-ins · All time, opted in")}</h2>
        {spaces.map(s=>stats[s.id] ? <p key={s.id}>{t(...s.name)} · {stats[s.id]}</p> : null)}
        {!Object.keys(stats).length && t("尚無報到","No check-ins yet")}
      </section>}
      <h1>{t("校園休憩與安全報告", "Campus Rest and Safety Report")}</h1>
      <p className="reportTerm">
        {t(term.replace("-", " 學年度第 ") + " 學期", "Semester " + term)}
      </p>
      <p className="reportNote" role="status">
        {sample
          ? t("範例資料。所有數字皆為模擬，尚未蒐集真實學生資料。", "Sample data. All figures are simulated. No real student data has been collected.")
          : t("下方學期報表僅統計這支手機的紀錄。", "The semester breakdown below is local to this phone.")}
      </p>
      <dl className="figures">
        {[
          [num(r.arrivals), t("次到場", "check-ins")],
          [when(r.stays, () => Math.round(r.minutes) + t(" 分", " min")), t("平均停留", "average stay")],
          [when(r.ratings, () => r.rating.toFixed(1)), t("星，滿分 5", "stars out of 5")],
          [num(r.safety), t("件安全回報", "safety reports")],
        ].map(([n, name]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{n}</dd>
          </div>
        ))}
      </dl>
      {findings.length > 0 && (
        <section>
          <h2>{t("主要發現", "Main findings")}</h2>
          {findings.map(([n, text]) => (
            <p className="finding" key={text}>
              <b>{n}</b>
              <span>{text}</span>
            </p>
          ))}
        </section>
      )}
      <section>
        <h2>{t("各地點", "Places")}</h2>
        {r.places.length ? table(r.places, place, t("地點", "Place")) : none}
      </section>
      <section>
        <h2>{t("到場時段", "Check-ins by time of day")}</h2>
        {r.arrivals ? bars(slots.map((s, i) => [hours(s), r.hours[i]]).filter(([, n], i) => i || n)) : none}
      </section>
      {r.months.length > 1 && (
        <section>
          <h2>{t("到場月份", "Check-ins by month")}</h2>
          {bars(r.months.map(([m, n]) => [month(m), n]))}
        </section>
      )}
      <section>
        <h2>{t("未滿足的需求", "Unmet needs")}</h2>
        {r.searches ? (
          <>
            <p>
              {t(
                r.searches + " 次搜尋中，有 " + num(r.misses) + " 次沒有空間符合所有需求。缺少的項目：",
                num(r.misses) + " of " + num(r.searches) + " searches found no space that fits every need. What was missing:",
              )}
            </p>
            {r.missing.length > 0 && bars(r.missing.map(([k, n]) => [needs[k], n]))}
          </>
        ) : (
          none
        )}
      </section>
      {r.rooms.length > 0 && (
        <section className="keep">
          <h2>{t("規劃設計大樓各空間", "Rooms in Planning & Design")}</h2>
          {table(r.rooms, room, t("空間", "Room"))}
        </section>
      )}
      <div className="reportPair">
        <section>
          <h2>{t("各校區安全回報", "Safety reports by campus")}</h2>
          {r.safety ? bars(r.safetyByCampus.map(([c, n]) => [campus(c), n])) : none}
        </section>
        <section>
          <h2>{t("各校區推薦空間", "Suggested spaces by campus")}</h2>
          {r.ideas ? bars(r.ideasByCampus.map(([c, n]) => [campus(c), n])) : none}
        </section>
      </div>
      <section className="method">
        <h2>{t("資料說明", "How this is counted")}</h2>
        <p>
          {t(
            "只計入同意分享的使用者在 napmap 中的操作，沒有打開 napmap 的休息不會出現。紀錄不含姓名、頭像、學院、位置或文字，時間只記到小時。未離場或超過 4 小時的停留不計入平均。",
            "Only taps in napmap by people who agreed to share are counted, so rests without the app are missing. Entries hold no names, avatars, faculties, locations or written text, and only the hour. Stays without a check-out or over 4 hours are left out of the average.",
          )}
        </p>
        <p>
          {t("1 至 4 筆的數字顯示為「<5」，避免辨識個人。", "Counts from 1 to 4 are shown as “<5” so nobody can be recognised.")}
          {!sample && " " + t("這支手機的測試畫面會顯示所有數字。", "This phone's test view shows every number.")}
        </p>
      </section>
      <div className="reportActions">
        <button className="primary" onClick={() => window.print()}>
          <Printer />
          {t("列印或存成 PDF", "Print or save as PDF")}
        </button>
        <button onClick={download} disabled={!chosen.length}>
          <Download />
          {t("下載紀錄（CSV）", "Download entries (CSV)")}
        </button>
      </div>
    </main>
  );
}
