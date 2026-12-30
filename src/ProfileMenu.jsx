import React, { useEffect, useRef, useState } from "react";
import { ChartNoAxesColumn, ChevronRight, GraduationCap, History, Lightbulb, ShieldCheck, SlidersHorizontal } from "lucide-react";
import Avatar, { animals } from "./Avatar";
import { faculties } from "./profile";
import "./profileMenu.css";

// Opens from the avatar at the top right. choose gets "animal", "faculty",
// "needs", "history", "suggest", "safety" or "sharing".
export default function ProfileMenu({ t, profile, rests, ideas, share, choose }) {
  const [shown, show] = useState(false);
  const menu = useRef(null);
  useEffect(() => {
    if (!shown) return;
    const away = (e) => {
      if (e.type === "keydown" ? e.key === "Escape" : !menu.current.contains(e.target))
        show(false);
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", away);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", away);
    };
  }, [shown]);
  const named = (list, id) => t(...list.find((a) => a.id === id).name);
  const set = Object.values(profile.needs).filter((v) => v != null).length;
  const rows = [
    ["animal", <Avatar kind={profile.animal} awake />, t("頭像", "Avatar"), [profile.name, named(animals, profile.animal)].filter(Boolean).join(" · ")],
    ["needs", <SlidersHorizontal />, t("休息需求", "Needs"), set ? t("已設定 " + set + " 項", set + " of 5 set") : t("不限", "Any")],
    ["faculty", <GraduationCap />, t("學院", "Faculty"), named(faculties, profile.faculty)],
    ["history", <History />, t("我的休息紀錄", "My rest history"), rests ? t(rests + " 次休息", rests + (rests === 1 ? " rest" : " rests")) : t("還沒有紀錄", "Nothing yet")],
    ["suggest", <Lightbulb />, t("推薦空間", "Suggest a space"), ideas ? t("已推薦 " + ideas + " 個", ideas + " suggested") : t("在地圖上標出好地方", "Mark a good spot on the map")],
    ["safety", <ShieldCheck />, t("安全資訊", "Safety info"), t("緊急電話與提醒", "Emergency numbers and tips")],
    ["sharing", <ChartNoAxesColumn />, t("分享匿名統計", "Data sharing"), share ? t("已開啟", "On") : t("已關閉", "Off")],
  ];
  return (
    <div className="profileMenu" ref={menu}>
      <button
        className="meButton"
        aria-label={t("我的選單", "My menu")}
        aria-expanded={shown}
        onClick={() => show(!shown)}
      >
        <Avatar kind={profile.animal} awake={shown} />
      </button>
      {shown && (
        <div className="menuPanel">
          {rows.map(([id, icon, name, value]) => (
            <button
              key={id}
              onClick={() => {
                show(false);
                choose(id);
              }}
            >
              <i>{icon}</i>
              <span>
                {name}
                <small>{value}</small>
              </span>
              <ChevronRight />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
