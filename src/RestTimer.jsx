import React, { useState, useEffect } from "react";
export default function RestTimer({ timer, start, t, limit }) {
  const [now, tick] = useState(Date.now());
  useEffect(() => {
    if (timer) {
      const id = setInterval(() => tick(Date.now()), 500);
      return () => clearInterval(id);
    }
  }, [timer]);
  const left = timer && Math.ceil((timer.end - now) / 1000);
  return timer ? (
    <>
      <h2>
        {left > 0
          ? Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0")
          : t("休息結束！", "Time’s up!")}
      </h2>
      <button onClick={() => start(0)}>{t("結束計時", "End timer")}</button>
    </>
  ) : limit <= 0 ? (
    <aside>{t("目前無可用時段", "No time available")}</aside>
  ) : (
    <form
      key={limit}
      onSubmit={(e) => {
        e.preventDefault();
        start(+e.target.minutes.value);
      }}
    >
      <small>
        {t("最多 ", "Max ")}
        {limit}
        {t(" 分鐘", " min")}
      </small>
      <label>
        {t("休息分鐘", "Minutes")}
        <input
          type="number"
          name="minutes"
          min="1"
          max={limit}
          defaultValue={Math.min(limit, 15)}
          required
        />
      </label>
      <button className="primary">{t("開始計時", "Start timer")}</button>
    </form>
  );
}
