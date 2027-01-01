import React, { useState } from "react";
import { ArrowLeft, ArrowRight, Check, X } from "lucide-react";
import Avatar, { animals } from "./Avatar";
import { faculties } from "./profile";
import Needs from "./Needs";
import ShareChoice from "./ShareChoice";
import "./onboarding.css";

// Shown over the campus map the first time: animal → faculty → needs
// → sharing.
// The menu in the header opens a single step: only is "animal", "faculty" or
// "needs".
export default function Onboarding({ t, saved, only, done, close }) {
  const [step, go] = useState(only ? ["animal", "faculty", "needs"].indexOf(only) : 0);
  const [me, set] = useState(
    saved || { animal: null, faculty: null, icid: null, needs: {} },
  );
  const put = (part) => set({ ...me, ...part });
  const ready = [
    me.animal,
    me.faculty && (me.faculty !== "design" || me.icid != null),
    true,
    me.share != null,
  ][step];
  const animal = animals.find((a) => a.id === me.animal);
  const name = me.name?.trim();
  const faculty = faculties.find((f) => f.id === me.faculty);
  const heads = [
    [t("你是哪種瞌睡蟲？", "Who are you when you nap?"), t("選一隻動物代表你。", "Pick the animal that stands for you.")],
    [t("你屬於哪個學院？", "Which faculty are you in?"), t("你會看到自己學院的空間，以及所有人都能去的地方。", "You'll see your faculty's spaces, plus the places open to everyone.")],
    [t("你怎麼睡最舒服？", "How do you nap best?"), t("拖動滑桿設定，不在意的可以跳過。", "Move a slider to set it. Skip what doesn't matter.")],
    [t("一起改善校園休憩空間？", "Help improve rest spaces?"), t("匿名統計會整理成學期報告，提供給成大行政單位。", "Anonymous counts go into a semester report for NCKU's administration.")],
  ];
  return (
    <dialog
      className="onboarding"
      aria-labelledby="onboardingTitle"
      ref={(el) => el && !el.open && el.showModal()}
      onCancel={(e) => {
        e.preventDefault();
        if (saved) close();
      }}
    >
      <div className="stepBar">
        {step && !only ? (
          <button onClick={() => go(step - 1)} aria-label={t("上一步", "Back")}>
            <ArrowLeft />
          </button>
        ) : (
          <span />
        )}
        <small>
          {!only &&
            t("第 " + (step + 1) + " 步，共 4 步", "Step " + (step + 1) + " of 4")}
        </small>
        {saved ? (
          <button onClick={close} aria-label="Close">
            <X />
          </button>
        ) : (
          <span />
        )}
      </div>
      <div className="stepBody" key={step}>
        <h2 id="onboardingTitle">{heads[step][0]}</h2>
        <p>{heads[step][1]}</p>
        {step === 0 && (
          <div className="animals">
            {animals.map((a) => (
              <button
                key={a.id}
                aria-pressed={me.animal === a.id}
                onClick={() => put({ animal: a.id })}
              >
                <Avatar kind={a.id} awake={me.animal === a.id} />
                {t(...a.name)}
              </button>
            ))}
          </div>
        )}
        {step === 0 && animal && (
          <label className="petName">
            {t("幫牠取個名字（可不填）", "Give it a name (optional)")}
            <input
              type="text"
              value={me.name || ""}
              maxLength={12}
              autoComplete="off"
              enterKeyHint="done"
              onChange={(e) => put({ name: e.target.value })}
              onKeyDown={(e) =>
                e.key === "Enter" && !e.nativeEvent.isComposing && e.target.blur()
              }
            />
          </label>
        )}
        {step === 1 && (
          <div className="faculties">
            {faculties.map((f) => (
              <React.Fragment key={f.id}>
                <button
                  aria-pressed={me.faculty === f.id}
                  onClick={() => put({ faculty: f.id })}
                >
                  {t(...f.name)}
                  {me.faculty === f.id && <Check />}
                </button>
                {f.id === "design" && me.faculty === "design" && (
                  <div className="chips" role="group" aria-label={t("你是創產所學生嗎？", "Are you at ICID?")}>
                    <span>{t("你是創產所（ICID）學生嗎？", "Are you at ICID?")}</span>
                    {[
                      [true, t("是", "Yes")],
                      [false, t("不是", "No")],
                    ].map(([v, name]) => (
                      <button
                        key={name}
                        aria-pressed={me.icid === v}
                        onClick={() => put({ icid: v })}
                      >
                        {name}
                      </button>
                    ))}
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        )}
        {step === 2 && (
          <Needs t={t} needs={me.needs} set={(needs) => put({ needs })} />
        )}
        {step === 3 && (
          <ShareChoice t={t} share={me.share} choose={(share) => put({ share })} />
        )}
      </div>
      <button
        className="primary stepNext"
        disabled={!ready}
        onClick={() => (step < 3 && !only ? go(step + 1) : done({ ...me, name: name || undefined }))}
      >
        {only
          ? t("儲存", "Save")
          : step === 0
          ? animal
            ? t(
                "我是" + (name || animal.name[0]),
                "Continue as " + (name || animal.name[1].toLowerCase()),
              )
            : t("選一隻動物", "Pick an animal")
          : step === 1
            ? faculty
              ? t("確認學院", "Confirm faculty")
              : t("選擇你的學院", "Choose your faculty")
            : step === 2
            ? t("下一步", "Next")
            : me.share == null
            ? t("請選擇一項", "Choose one")
            : t("看看推薦空間", "Show my spaces")}
        {ready && !only && <ArrowRight />}
      </button>
    </dialog>
  );
}
