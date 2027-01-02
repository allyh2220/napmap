import Avatar from "./Avatar";
import { ReviewLink, Reviews } from "./Reviews";
import { VisitActions } from "./Visit.jsx";
import EventBoard from "./EventBoard";
import Timetable from "./Timetable";
import React from "react";
import {
  Thermometer,
  Volume1,
  Eye,
  Clock,
  Timer,
  MessageSquarePlus,
  Users,
  ShieldCheck,
} from "lucide-react";
import SafetyAlert from "./SafetyAlert";
import { available } from "./model";
export const levels = (t) => [
  t("低", "Low"),
  t("中", "Medium"),
  t("高", "High"),
];
export default function SpaceCard({
  s,
  h,
  t,
  open,
  upcoming,
  minute,
  reports,
  visit,
  act,
  review,
  vote,
}) {
  const row = (Icon, label, value) => (
    <div className="line">
      <Icon size={17} />
      {label}
      <strong>{value}</strong>
    </div>
  );
  return (
    <section className="card">
      <div
        className={"art " + (!s.floor ? "out" : s.classroom ? "classroom" : "")}
      >
        <span>{t("模擬示意", "Illustration")}</span>
      </div>
      <article>
        <div className="flex">
          <small>
            {s.floor
              ? t("規劃設計大樓", "Planning & Design") + " · " + s.floor + "F"
              : t("戶外 · 榕園", "Outdoors · Banyan Garden")}
          </small>
          <ReviewLink {...{ review, s, t, open }} />
        </div>
        <h2>{t(...s.name)}</h2>
        <small>{review.cloud.snapshot ? t("其他公開報到 "+(s.others?.length || 0)+" 人 · 空位含模擬數據","Other check-ins: "+(s.others?.length || 0)+" · Simulated baseline") : t("本機模式 · 尚未同步","Local mode · Not synced")}</small>
        {s.others?.map((v,i)=>v.animal && <span key={i} style={{display:"inline-block",width:32}}><Avatar kind={v.animal} awake /></span>)}
        {(review.cloud.snapshot || review.cloud.visible) && <label style={{display:"flex",alignItems:"center",fontSize:14}}>
          <input type="checkbox" checked={review.cloud.visible} onChange={e=>review.cloud.show(e.target.checked)}/>
          {t("本次瀏覽時，公開報到空間與動物角色","Show my room and animal during check-ins this session")}
        </label>}
        <div
          className={
            "status " + (available(s, h) && s.reviewIn !== 0 ? "yes" : "")
          }
        >
          {s.blocked
            ? s.next.event
              ? t("暫不可用 · 活動預約", "Unavailable · Event")
              : t("暫不可用 · 課程優先", "Unavailable · Class")
            : h < s.open || h >= s.close
              ? t("目前未開放", "Closed")
              : s.reviewIn === 0
                ? t(
                    "實際教室待確認 · 請先確認現場無課",
                    "Check on site before using this room",
                  )
                : s.free == null
                  ? t(
                      "空位待確認 · 請先查看現場",
                      "Unknown availability · Check on site",
                    )
                  : s.free === 0
                    ? t("目前客滿", "Full")
                    : t(
                        "可使用 · 預估有 " + s.free + " 個空位",
                        "Available · " + s.free + " free seats",
                      )}
        </div>
        <VisitActions {...{ s, h, t, visit, act }} />
        <EventBoard {...{ s, upcoming, minute, t }} />
        <Timetable s={s} t={t} />
        {!s.floor && (
          <div className="info">
            {t(
              "成大榕園 · 主榕樹、草坪與長椅位置僅供示意，座位數為模擬。",
              "NCKU Banyan Garden · Tree, lawn and bench locations approximate.",
            )}
          </div>
        )}
        {s.room && !s.classroom && s.floor > 0 && (
          <div className="info">
            {s.room === "5154"
              ? t(
                  "中央有椅子和沙發。無人使用時可短暫休息或寫作業。",
                  "Chairs and sofas in the central area. Rest or study when unoccupied.",
                )
              : t(
                  "有座位，休息或寫作業前請確認場地使用安排。",
                  "Seating present. Check room use before resting or studying.",
                )}
            <small>
              {t(
                "學生觀察 · 座位數為模擬",
                "Student observation · Simulated seating",
              )}
              {s.gisId && " · " + s.gisId + " · " + s.area + " m²"}
            </small>
          </div>
        )}
        <SafetyAlert {...{ s, h, t, reports }} />
        {row(
          Users,
          t("估計空位（模擬）", "Free seats (demo)"),
          s.blocked
            ? t("暫停使用", "Unavailable")
            : (s.free ?? t("待確認", "Unknown")) +
                " / " +
                (s.seats ?? t("待實查", "Unverified")) +
                t(" 席", " seats"),
        )}
        {row(Thermometer, t("溫度", "Temperature"), s.temp + " °C")}
        {row(Volume1, t("噪音", "Noise"), levels(t)[s.noise])}
        {row(Eye, t("隱私程度", "Privacy"), levels(t)[s.privacy])}
        {row(
          Clock,
          t("開放時間", "Hours"),
          [s.open, s.close]
            .map((n) => String(n).padStart(2, "0") + ":00")
            .join(" – "),
        )}
        {row(
          ShieldCheck,
          t("使用權限", "Access"),
          s.access === "all"
            ? t("全校學生", "All students")
            : t("限創產所", "ICID only"),
        )}
        <small>
          {!s.at
            ? t(
                "環境、時段及權限為模擬",
                "Map & student notes · Conditions, hours and access simulated",
              )
            : s.source === "demo"
              ? t("模擬資料", "Demo")
              : t("學生回報（模擬）", "Student (demo)")}{" "}
          ·{" "}
          {s.at &&
            new Date(s.at).toLocaleString(t("zh-TW", "en-US"), {
              dateStyle: "short",
              timeStyle: "short",
            })}
        </small>
        <div className="actions">
          <button onClick={() => open("report")}>
            <MessageSquarePlus />
            {t("回報狀況", "Report")}
          </button>
          <button
            className="primary"
            disabled={
              !available(s, h) &&
              !(visit?.id === s.id && !s.blocked && h >= s.open && h < s.close)
            }
            onClick={() => open("timer")}
          >
            <Timer />
            {s.blocked
              ? s.next.event
                ? t("活動預約", "Reserved")
                : t("課程優先", "Reserved")
              : available(s, h) ||
                  (visit?.id === s.id && h >= s.open && h < s.close)
                ? t("設定休息計時器", "Set a rest timer")
                : s.free == null
                  ? t("待確認", "Unknown")
                  : s.free
                    ? t("未開放", "Closed")
                    : t("已客滿", "Full")}
          </button>
        </div>
        <Reviews preview {...{ review, s, t, open, vote }} />
      </article>
    </section>
  );
}
