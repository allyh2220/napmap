import React from "react";
import { Check } from "lucide-react";
import "./usage.css";

// The question whether napmap may count anonymously. Nothing is preselected.
export default function ShareChoice({ t, share, choose }) {
  return (
    <div className="shareChoice">
      <h3>{t("會計入", "What is counted")}</h3>
      <ul>
        <li>{t("查看、到場與離場的空間，以及停留多久", "Spaces you open, check in to and leave, and how long you stay")}</li>
        <li>{t("計時器、星等與體感溫度", "Rest timers, stars and temperature comfort")}</li>
        <li>{t("找不到符合需求的空間時，缺少什麼", "What was missing when no space fits your needs")}</li>
        <li>{t("安全回報與推薦空間所在的校區", "The campus of a safety report or suggested space")}</li>
        <li>{t("日期與小時，不含分鐘", "The date and hour, not the minute")}</li>
      </ul>
      <h3>{t("不會計入", "What is never counted")}</h3>
      <p>{t("姓名、頭像、學院、你的位置，以及你寫的文字。", "Your name, avatar, faculty, location or anything you write.")}</p>
      <div className="shareButtons" role="group" aria-label={t("分享匿名統計", "Share anonymous counts")}>
        {[
          [true, t("分享匿名統計", "Share anonymous counts")],
          [false, t("不分享", "Don't share")],
        ].map(([v, name]) => (
          <button key={name} type="button" aria-pressed={share === v} onClick={() => choose(v)}>
            {name}
            {share === v && <Check />}
          </button>
        ))}
      </div>
      <small>
        {t(
          "同意後，新報到的空間代碼、時間及匿名帳號會存入雲端以累計次數。關閉後停止新增，既有次數保留。其他統計僅存手機。",
          "Opting in stores new check-ins (room, timestamp and anonymous account ID) in the cloud. Opting out stops future uploads. Prior counts remain. Other statistics stay local.",
        )}
      </small>
    </div>
  );
}
