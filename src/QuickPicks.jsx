import React, { useEffect, useState } from "react";
import { Moon, BookOpen, Wind, Coffee, ChevronRight } from "lucide-react";
import { rank } from "./model";

const categories = [
  ["nap", Moon, "安靜小睡", "Quiet nap"],
  ["study", BookOpen, "寫作業", "Study"],
  ["cool", Wind, "涼爽放鬆", "Cool down"],
  ["rest", Coffee, "短暫歇腳", "Short break"],
];

export default function QuickPicks({ list, h, t, choose }) {
  const [answer, setAnswer] = useState(null);
  const picks = categories.map(([need, Icon, zh, en]) => {
    const rooms = rank(list, h, { need, minutes: 15 }).filter((s) =>
      need === "nap" ? s.noise === 0 : need === "cool" ? s.temp <= 25 : true,
    );
    return { need, Icon, label: t(zh, en), rooms };
  });
  const eligible = picks.filter((p) => p.rooms.length);
  const request =
    eligible.length && import.meta.env.VITE_AUTO_PICKS === "true"
      ? JSON.stringify({
          p: {
            minutes: 15,
            groups: Object.fromEntries(
              eligible.map(({ need, rooms }) => [
                need,
                rooms.slice(0, 5).map((s) => s.id),
              ]),
            ),
          },
          candidates: [
            ...new Set(eligible.flatMap((p) => p.rooms.slice(0, 5))),
          ].map(({ id, temp, free, privacy, noise, score, floor }) => ({
            id,
            temp,
            free,
            privacy,
            noise,
            score,
            floor,
          })),
        })
      : null;

  useEffect(() => {
    if (!request) return;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9000);
    fetch("/api/recommend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: request,
      signal: controller.signal,
    })
      .then((r) => r.json())
      .then(({ ids }) => {
        if (!controller.signal.aborted && ids) setAnswer({ request, ids });
      })
      .catch(() => {})
      .finally(() => clearTimeout(timeout));
    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [request]);

  const ai =
    request &&
    answer?.request === request &&
    eligible.every((p) => p.rooms.some((s) => s.id === answer.ids[p.need]));
  return (
    <section className="quick">
      <b>{t("現在去哪裡？", "Where to go now")}</b>
      <small>
        {ai ? "OpenAI" : t("本機推薦", "Local picks")} ·{" "}
        {t(
          "所有地點 · 15 分鐘 · 模擬空位",
          "All locations · 15 min · Demo seats",
        )}
      </small>
      {eligible.length ? (
        picks.map(({ need, Icon, label, rooms }) => {
          const room = ai
            ? rooms.find((s) => s.id === answer.ids[need])
            : rooms[0];
          return (
            <button
              key={need}
              type="button"
              disabled={!room}
              onClick={() => choose(room)}
            >
              <Icon size={18} />
              {label}
              {room ? (
                <>
                  <span>
                    {t(...room.name)}
                    <small>
                      {room.floor ? room.floor + "F" : t("榕園", "Garden")} ·{" "}
                      {t("剩 " + room.free + " 席", room.free + " free")}
                    </small>
                  </span>
                  <ChevronRight size={17} />
                </>
              ) : (
                <small>{t("暫無合適空間", "No match")}</small>
              )}
            </button>
          );
        })
      ) : (
        <p>
          {t(
            "目前沒有可連續使用 15 分鐘的空位。",
            "No seats available for 15 minutes.",
          )}
        </p>
      )}
    </section>
  );
}
