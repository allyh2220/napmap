import React from "react";
import { MapPin, Star } from "lucide-react";
import { headcount } from "./visit.js";
export function VisitActions({ s, h, visit, act, t }) {
  const here = visit?.id === s.id;
  const n = headcount(s);
  return (
    <div className="presence">
      <small>
        {t("現場人數", "People here")} ·{" "}
        {n != null
          ? t("約 " + n + " 人", "About " + n)
          : here
            ? t("至少 1 人", "At least 1")
            : t("待確認", "Unknown")}{" "}
        {here && t("（含你）", "(including you)")}{" "}
        {s.seen &&
          " · " +
            new Date(s.seen).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
      </small>
      {here ? (
        <div className="visitbar">
          <button onClick={() => act("confirm")}>
            {t("我還在現場", "Still here")}
          </button>
          <button onClick={() => act("leave")}>
            {t("我已離開", "Check out")}
          </button>
        </div>
      ) : visit ? (
        <small>
          {t(
            "請先從原地點離場，再到此簽到。",
            "Check out of the previous space first.",
          )}
        </small>
      ) : (
        <button
          className="primary"
          disabled={!!s.blocked || s.free === 0 || h < s.open || h >= s.close}
          onClick={() => act("arrive")}
        >
          <MapPin />
          {t("已到現場", "I'm here")}
        </button>
      )}
    </div>
  );
}
export function CountForm({ s, t, submit, close }) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const n = e.target.count.value;
        submit(n === "" ? null : Number(n));
      }}
    >
      <b>{t(...s.name)}</b>
      <small>
        {t(
          "已計入你 1 人。每 15 分鐘會在網頁內提醒確認。",
          "You’re counted once. In-app reminders every 15 minutes.",
        )}
      </small>
      <label>
        {t(
          "現場大約有幾人？（含你，選填）",
          "People here, including you (optional)",
        )}
        <input
          type="number"
          min="1"
          name="count"
          placeholder={t("不確定可留白", "Leave blank if unsure")}
        />
      </label>
      <button className="primary">{t("更新人數", "Update count")}</button>
      <button type="button" onClick={close}>
        {t("跳過", "Skip")}
      </button>
    </form>
  );
}
export function Survey({ s, t, submit, close }) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const d = Object.fromEntries(new FormData(e.target));
        if (!d.score && !d.feel) return close();
        submit({
          id: s.id,
          at: new Date().toISOString(),
          survey: true,
          score: Number(d.score) || null,
          feel: d.feel,
        });
      }}
    >
      <b>{t(...s.name)}</b>
      <small>
        {t(
          "已完成離場。以下皆可選填。",
          "Checked out. Everything below is optional.",
        )}
      </small>
      <div>{t("這個空間休息起來如何？", "How was the space?")}</div>
      <div className="stars">
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n}>
            <input type="radio" name="score" value={n} aria-label={n + " ★"} />
            <Star />
            {n}
          </label>
        ))}
      </div>
      <label>
        {t("體感溫度", "Temperature comfort")}
        <select name="feel">
          <option value="">{t("略過", "Skip")}</option>
          {feelings(t).map((v, i) => (
            <option value={i + 1} key={v}>
              {v}
            </option>
          ))}
        </select>
      </label>
      <button className="primary">{t("送出回饋", "Send feedback")}</button>
      <button type="button" onClick={close}>
        {t("跳過", "Skip")}
      </button>
    </form>
  );
}
export const feelings = (t) =>
  t(["偏冷", "舒適", "偏熱"], ["Cool", "Comfortable", "Warm"]);
