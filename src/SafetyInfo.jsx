import React from "react";
import { Phone } from "lucide-react";

// Campus numbers from NCKU's campus safety notice, checked December 2026:
// https://his.ncku.edu.tw/p/406-1190-293867,r3068.php
const numbers = [
  ["119", "119", ["救護車與消防", "Ambulance and fire"], ["有人受傷、昏倒或火災", "Someone is hurt, collapsed, or there's a fire"]],
  ["110", "110", ["警察", "Police"], ["有立即危險", "You're in immediate danger"]],
  ["062381187", "06-238-1187", ["成大校安中心", "NCKU Campus Safety Center"], ["24 小時，校內分機 55555", "24 hours, campus ext. 55555"]],
  ["062757575,66666", "06-275-7575", ["成大駐警隊", "NCKU campus police"], ["24 小時，分機 66666", "24 hours, ext. 66666"]],
];
export default function SafetyInfo({ t }) {
  return (
    <div className="safetyInfo">
      {numbers.map(([tel, number, name, when]) => (
        <a key={tel} href={"tel:" + tel}>
          <Phone />
          <span>
            {t(...name)}
            <small>{t(...when)}</small>
          </span>
          <b>{number}</b>
        </a>
      ))}
      <h3>{t("休息時請注意", "When you nap")}</h3>
      <ul>
        <li>{t("晚上盡量結伴，避開偏僻或昏暗的地方。", "At night, go with someone and avoid dark or isolated spots.")}</li>
        <li>{t("貴重物品隨身放好。", "Keep your valuables on you.")}</li>
        <li>{t("空間有安全問題？打開該空間，點「回報狀況」並勾選安全回報。回報只存在這支手機，緊急時請打電話。", "Is a space unsafe? Open it, tap Report and tick the safety box. Reports stay on this phone, so call if it's urgent.")}</li>
      </ul>
    </div>
  );
}
