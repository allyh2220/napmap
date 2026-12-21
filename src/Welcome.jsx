import Campus from "./Campus";
import React from "react";
import {
  ArrowLeft,
  ArrowRight,
  GraduationCap,
  Backpack,
  Trees,
  School,
  Sparkles,
  MapPin,
} from "lucide-react";
export default function Welcome({
  step,
  go,
  t,
  role,
  user,
  list,
  enter,
  find,
}) {
  if (step === "campus") return <Campus {...{ go, t }} />;
  const first = step === 0;
  const splash = step === -1;
  const roles = [
    ["icid", t("創產所學生", "ICID student"), GraduationCap],
    ["other", t("外系學生", "Other department"), Backpack],
  ];
  const floors = [
    [1, t("5117、5118 教室", "Rooms 5117 & 5118")],
    [
      5,
      role === "icid"
        ? t("開放空間、研討室與研究室", "Lounge & study rooms")
        : "5154 Open Space",
    ],
    [6, t("6.5 樓研究室", "6.5F Study Room")],
    [0, t("樹蔭與長椅", "Shade & benches")],
  ];
  return (
    <main className="welcome">
      <section
        className={
          splash
            ? "entry poster"
            : first
              ? "entry question"
              : "entry question destinations"
        }
        key={step}
      >
        {splash ? (
          <div className="cover">
            <div>
              <small>NCKU　×　ICID</small>
              <h1>{t("找個地方，歇一下。", "Find a spot to pause.")}</h1>
            </div>
            <img src={new URL("./siesta.svg", import.meta.url).href} alt="" />
            <button className="begin" onClick={() => go("campus")}>
              {t("由此進入", "Enter napmap")}
              <ArrowRight />
            </button>
          </div>
        ) : (
          <div className="choices">
            <div className="progress">
              {
                <button
                  onClick={() => go(first ? "campus" : step - 1)}
                  aria-label={
                    first
                      ? t("返回校園地圖", "Back to campus")
                      : t("返回身分選擇", "Back to identity")
                  }
                >
                  <ArrowLeft />
                </button>
              }
              <span /> <span className={first ? "faded" : ""} /> 0{step + 1} /
              02
            </div>
            <h2>
              {first
                ? t("你的學生身分是？", "Which student are you?")
                : t("想去哪裡休息？", "Where would you like to rest?")}
            </h2>
            <p>
              {first
                ? t(
                    "依你的身分顯示可使用的休憩空間。",
                    "See spaces available to you.",
                  )
                : t(
                    "依需求找空間，或直接選擇地圖。",
                    "Get a suggestion or choose a map.",
                  )}
            </p>
            {!first && (
              <button className="primary option" onClick={() => find(false)}>
                <Sparkles />
                {t("依需求推薦", "Find my spot")}
                <ArrowRight />
              </button>
            )}
            {first
              ? roles.map(([id, name, Icon]) => (
                  <button
                    className="option"
                    key={id}
                    onClick={() => {
                      user(id);
                      go(1);
                    }}
                  >
                    <i>
                      <Icon />
                    </i>
                    {name}
                    <ArrowRight />
                  </button>
                ))
              : floors
                  .filter(([f]) => list.some((s) => s.floor === f))
                  .map(([f, desc]) => (
                    <button className="option" key={f} onClick={() => enter(f)}>
                      <i>{f ? f + "F" : <Trees />}</i>
                      <div>
                        {f ? desc : t("榕園", "Banyan Garden")}
                        {!f && <small>{desc}</small>}
                      </div>
                      <ArrowRight />
                    </button>
                  ))}
            {!first && (
              <button className="option" onClick={() => find(true)}>
                <i>
                  <MapPin />
                </i>
                {t("其他位置", "Somewhere else")}
                <ArrowRight />
              </button>
            )}
            <small className="school">
              <School />
              {t("國立成功大學 · 模擬體驗", "NCKU · Demo")}
            </small>
          </div>
        )}
      </section>
    </main>
  );
}
