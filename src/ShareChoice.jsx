import React from "react";
import { Check } from "lucide-react";
import "./usage.css";

// The question whether napmap may count anonymously. Nothing is preselected.
export default function ShareChoice({ t, share, choose }) {
  return (
    <div className="shareChoice">
      <h3>{t("同意分享後", "If you share")}</h3>
      <ul>
        <li>{t("報到或開始休息時，其他人會看到空間和動物角色，空位估計也會更新。", "On check-in or starting a rest, others see the room and animal. Seat estimates update too.")}</li>
        <li>{t("雲端會儲存報到空間、時間與匿名帳號，用於累計報到次數。其他使用統計留在手機。", "Check-in totals use room, time and anonymous account ID stored in the cloud. Other usage statistics stay on this device.")}</li>
      </ul>
      <p>{t("不公開姓名或 GPS 位置。公開評論需另行選擇。", "Names and GPS locations stay private. Publishing a review is a separate choice.")}</p>
      <div className="shareButtons" role="group" aria-label={t("資料分享", "Data sharing")}>
        {[
          [true, t("同意分享", "Share")],
          [false, t("不分享", "Don't share")],
        ].map(([v, name]) => (
          <button key={name} type="button" aria-pressed={share === v} onClick={() => choose(v)}>
            {name}
            {share === v && <Check />}
          </button>
        ))}
      </div>
      <small>
        {t("不分享也能使用地圖和計時器。可隨時從個人選單關閉分享。已累計的次數會保留，離線時報到最長可能再顯示 20 分鐘。",
          "You can still use the map and timer without sharing. Turn sharing off in your menu anytime. Past counts remain. Offline check-ins may stay visible for up to 20 minutes.")}
      </small>
    </div>
  );
}
