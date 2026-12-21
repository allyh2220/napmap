import React, { useState } from "react";
import { levels } from "./SpaceCard";
export function Field({
  label,
  name,
  options,
  value,
  min = 0,
  optional = false,
  max = 100,
  type = "number",
}) {
  return (
    <label>
      {label}
      {options ? (
        <select name={name} defaultValue={value}>
          {options.map((o, i) => (
            <option key={i} value={i}>
              {o}
            </option>
          ))}
        </select>
      ) : (
        <input
          required={!optional}
          {...{ name, min, max, type }}
          maxLength="18"
          defaultValue={value}
        />
      )}
    </label>
  );
}
export default function ReportForm({ add, s, t, save, role, floor, spaces }) {
  const [safe, set] = useState(false),
    [error, fail] = useState("");
  function submit(e) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    const at = new Date().toISOString();
    if (safe && !d.note.trim()) return fail(t("請填寫內容", "Enter details"));
    if (safe)
      return save(s, { id: s.id, safety: true, note: d.note.trim(), at });
    if (
      ((d.seats || (!add && s.seats)) && +d.free > +(d.seats || s.seats)) ||
      (add && (+d.open >= +d.close || !d.name.trim()))
    )
      return fail(
        t("請確認名稱、座位數與時間。", "Check name, seats and hours."),
      );
    let base = s;
    if (add) {
      const slot = [
        ...(floor === 5
          ? [
              [17, 34],
              [47, 13],
            ]
          : []),
        [50, 50],
        [29, 50],
        [70, 50],
        [50, 28],
        [50, 73],
        [29, 32],
        [70, 32],
        [29, 72],
        [70, 72],
      ].find(
        ([x, y]) =>
          !spaces.some(
            (a) =>
              a.floor === floor &&
              Math.abs(a.x - x) < 20 &&
              Math.abs(a.y - y) < 18,
          ),
      );
      if (!slot) return fail(t("此樓層示意圖已滿", "Floor plan full"));
      base = {
        id: "hr-" + Date.now(),
        x: slot[0],
        y: slot[1],
        name: [d.name.trim(), d.name.trim()],
        floor,
        access: +d.access ? "icid" : "all",
        seats: +d.seats,
        open: +d.open,
        close: +d.close,
        simulated: true,
      };
    }
    const updated = {
      ...base,
      at,
      source: "student",
      seats: d.seats ? +d.seats : base.seats,
      free: d.free === "" ? null : +d.free,
      temp: +d.temp,
      noise: +d.noise,
      privacy: +d.privacy,
      score: +d.score,
    };
    save(updated, { ...updated, note: d.note });
  }
  return (
    <form onSubmit={submit}>
      {!add && (
        <label className="check">
          <input
            type="checkbox"
            checked={safe}
            onChange={(e) => set(e.target.checked)}
          />
          {t("安全回報（僅儲存在本機）", "Safety report (local only)")}
        </label>
      )}
      {!safe && (
        <div className="fields">
          {add && (
            <>
              <Field label={t("空間名稱", "Name")} name="name" type="text" />
              <Field
                label={t("座位數", "Seats")}
                name="seats"
                min={1}
                value={10}
              />
              <Field
                label={t("開放整點", "Opening hour")}
                name="open"
                max={23}
                value={8}
              />
              <Field
                label={t("關閉整點", "Closing hour")}
                name="close"
                min={1}
                max={24}
                value={22}
              />
              <Field
                label={t("權限", "Access")}
                name="access"
                options={
                  role === "icid"
                    ? [t("全校", "All"), t("創產所", "ICID")]
                    : [t("全校", "All")]
                }
              />
            </>
          )}
          {!add && s.room && (
            <Field
              name="seats"
              label={t("總座位（未知留白）", "Seats (optional)")}
              optional
              min={1}
              value={s.seats ?? ""}
            />
          )}
          <Field
            label={t("估計空位", "Available seats")}
            name="free"
            optional={!add && !!s.room}
            value={add ? 8 : (s.free ?? "")}
          />
          <Field
            label={t("溫度 °C", "Temp °C")}
            name="temp"
            max={50}
            value={add ? 24 : s.temp}
          />
          <Field
            label={t("噪音", "Noise")}
            name="noise"
            options={levels(t)}
            value={add ? 0 : s.noise}
          />
          <Field
            label={t("隱私", "Privacy")}
            name="privacy"
            options={levels(t)}
            value={add ? 1 : s.privacy}
          />
          <Field
            label={t("休息適合度 1–5", "Rest rating 1–5")}
            name="score"
            min={1}
            max={5}
            value={add ? 4 : Math.round(s.score)}
          />
        </div>
      )}
      <label>
        {safe ? t("安全疑慮", "Safety concern") : t("休息體驗", "Experience")}
        <textarea name="note" required={safe} maxLength={200} />
      </label>
      {error}
      <button className="primary">
        {t("儲存模擬回報", "Save demo report")}
      </button>
    </form>
  );
}
