// Current weather on campus, from Open-Meteo: free for non-commercial use, no
// key, data under CC BY 4.0 (keep the credit). The request always asks for the
// campus itself; the phone's own position is never sent.
import { useEffect, useState } from "react";

const url =
  "https://api.open-meteo.com/v1/forecast?latitude=22.999&longitude=120.219" +
  "&current=temperature_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_gusts_10m" +
  "&timezone=Asia%2FTaipei";
const often = 15 * 60000, // The source has new values every 15 minutes.
  old = 60 * 60000;

// When a sign appears. Wind in km/h, heat as the temperature it feels like.
export const limits = { wind: 29, gust: 50, hot: 36 };
// Rain, drizzle, showers and thunderstorms in the WMO weather codes.
const wet = (code) => (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95;
export function judge(now) {
  return {
    rain: now.precipitation > 0 || wet(now.weather_code),
    wind: now.wind_speed_10m >= limits.wind || now.wind_gusts_10m >= limits.gust,
    hot: now.apparent_temperature >= limits.hot,
    temp: Math.round(now.temperature_2m),
  };
}
// For demonstrations: chosen under the map options, like the demo clock.
export const samples = {
  clear: { rain: false, wind: false, hot: false },
  rain: { rain: true, wind: false, hot: false },
  wind: { rain: false, wind: true, hot: false },
  hot: { rain: false, wind: false, hot: true },
};
export function useWeather(on) {
  const [live, set] = useState(null),
    [demo, show] = useState("");
  useEffect(() => {
    if (!on) return;
    let last = 0, stopped = false;
    async function ask(now = false) {
      if (document.hidden || (!now && Date.now() - last < often)) return;
      last = Date.now();
      try {
        const answer = await fetch(url, { signal: AbortSignal.timeout(8000) });
        const { current } = await answer.json();
        if (!stopped && current?.temperature_2m != null) set({ ...judge(current), at: Date.now() });
      } catch {
        // No connection: no sign, and nothing older than an hour.
        if (!stopped) set((w) => (w && Date.now() - w.at < old ? w : null));
      }
    }
    const again = () => ask(),
      back = () => ask(true);
    ask();
    const timer = setInterval(again, 60000);
    document.addEventListener("visibilitychange", again);
    window.addEventListener("online", back);
    return () => {
      stopped = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", again);
      window.removeEventListener("online", back);
    };
  }, [on]);
  return { now: demo ? { ...samples[demo], demo: true } : live, live: !!live, demo, show };
}
