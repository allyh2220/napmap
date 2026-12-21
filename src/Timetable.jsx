import React from "react";
import { clock, days, notice } from "./schedule";
export default function Timetable({ s, t }) {
  if (!s.rows) return null;
  const event = s.next?.event;
  if (event && !s.rows.length && !s.classroom) return null;
  return (
    <>
      {s.blocked && !event && <aside role="alert">{notice(s, t)}</aside>}
      <div className="info">
        <b>{t("115-1 教室週課表（部分）", "115-1 · Partial schedule")}</b>
        {s.room === "5117" && (
          <p>
            {t(
              "目前僅確認暑期 8/17–21、8/24–28 有課，常態排課待查。",
              "Summer classes confirmed Aug 17–21 and 24–28. Weekly use unknown.",
            )}
          </p>
        )}
        {s.next && !event && !s.blocked && (
          <p>
            {t("今日請於 ", "Leave by ")}
            {clock(s.next.start - 20)}
            {t(" 前離場", "")}
          </p>
        )}
        {s.rows.map((r) => (
          <div className="lesson" key={r.code + r.day + r.start}>
            {t("週", "")}
            {days(t)[r.day]} {clock(r.start)}–{clock(r.end)} ·{" "}
            {t(r.title, r.code)}
            {t(null, <div className="courseName">{r.titleEn}</div>)}
            {r.possibleRoom && (
              <div className="room-note">
                {t(
                  "博士班必修 · 課表登記在 " +
                    r.room +
                    "。同學反映可能在 " +
                    r.possibleRoom +
                    " 合班上課，實際教室待確認。",
                  "PhD requirement · Listed in " +
                    r.room +
                    ". Students report a possible joint class in " +
                    r.possibleRoom +
                    ". Venue unconfirmed.",
                )}
              </div>
            )}
          </div>
        ))}
        <small>
          {t(
            "課程優先。未列時段仍可能有借用或調課，請現場確認。",
            "Classes take priority. Check bookings and changes on site.",
          )}{" "}
          <a
            href={
              "https://course-query.acad.ncku.edu.tw/index.php?c=qry11215&lang=" +
              t("cht", "eng")
            }
            target="_blank"
            rel="noreferrer"
          >
            {t("成大課查", "NCKU")}
          </a>
        </small>
      </div>
    </>
  );
}
