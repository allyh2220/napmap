import { clock } from "./schedule";
import React from "react";
import { eventTime } from "./events";

export default function EventBoard({ s, minute, upcoming, t }) {
  const events = upcoming.filter((e) => e.rooms.includes(s.room));
  if (!events.length) return null;
  return (
    <section className="events">
      <strong>{t("場地預約", "Venue bookings")}</strong>
      {events.map((e) => {
        const soon = minute >= e.startAt - 20;
        return (
          <details key={e.start} open={soon}>
            <summary>
              <b>
                {minute >= e.startAt
                  ? t("使用中", "In use")
                  : soon
                    ? t("請離場", "Leave now")
                    : t("預告", "Upcoming")}
              </b>{" "}
              {t(...e.title)}
              <small>{eventTime(e)}</small>
              {minute < e.startAt && (
                <small>
                  {t("請於 ", "Leave by ")}
                  {clock((e.startAt - 20) % 1440)}
                  {t(" 前離場", "")}
                </small>
              )}
            </summary>
            <p>
              {t(...e.venues)}
              <br />
              {t(...e.note)}{" "}
              {t(
                "活動前 20 分鐘請離場。",
                "Please leave 20 minutes before the event.",
              )}
            </p>
          </details>
        );
      })}
    </section>
  );
}
