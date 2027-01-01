// Shows the rest timer outside the app. Browsers can't write to a phone's
// status bar, but the phone's media player shows time left in the
// notification area and on the lock screen. So the timer plays a silent track
// that is exactly as long as the rest.
let audio, url, watch;
const rate = 8000; // 8-bit mono, one byte per sample

function silence(seconds) {
  const size = Math.round(seconds * rate);
  const head = new DataView(new ArrayBuffer(44));
  const text = (at, s) => [...s].forEach((c, i) => head.setUint8(at + i, c.charCodeAt(0)));
  text(0, "RIFF");
  head.setUint32(4, 36 + size, true);
  text(8, "WAVEfmt ");
  head.setUint32(16, 16, true);
  head.setUint16(20, 1, true);
  head.setUint16(22, 1, true);
  head.setUint32(24, rate, true);
  head.setUint32(28, rate, true);
  head.setUint16(32, 1, true);
  head.setUint16(34, 8, true);
  text(36, "data");
  head.setUint32(40, size, true);
  const minute = new Uint8Array(rate * 60).fill(128);
  const parts = Array(Math.floor(size / minute.length)).fill(minute);
  return new Blob([head, ...parts, minute.subarray(0, size % minute.length)], {
    type: "audio/wav",
  });
}

// Vibration at the end. The page itself can vibrate only on Android and only
// while it is on screen; otherwise a notification does it. iPhones allow
// notifications once napmap is on the Home Screen.
const web = location.protocol.startsWith("http") && "serviceWorker" in navigator;
export const buzzWay = () =>
  web && "Notification" in window && Notification.permission !== "denied"
    ? "notification"
    : navigator.vibrate
      ? "vibrate"
      : null;
export const isPhone = /iPhone|iPad|Android/.test(navigator.userAgent);

function prepareBuzz() {
  if (!web || !("Notification" in window)) return;
  navigator.serviceWorker.register("/sw.js").catch(() => {});
  if (Notification.permission === "default")
    Promise.resolve(Notification.requestPermission()).catch(() => {});
}
const pattern = Array(6).fill([600, 250]).flat();
export async function buzz({ title, body }) {
  if (document.visibilityState === "visible" && navigator.vibrate?.(pattern)) return;
  if (!web || !("Notification" in window) || Notification.permission !== "granted") return;
  try {
    const worker = await navigator.serviceWorker.ready;
    await worker.showNotification(title, {
      body,
      icon: "/icon-192.png",
      tag: "rest-timer",
      vibrate: pattern,
    });
  } catch {
    // The app still shows that time is up.
  }
}

// Call from a tap: browsers only start sound after one.
export function startPhoneTimer({ end, title, place, stop, done }) {
  stopPhoneTimer();
  const length = (end - Date.now()) / 1000;
  url = URL.createObjectURL(silence(length));
  audio = new Audio(url);
  const track = audio,
    session = navigator.mediaSession;
  const sync = () => {
    const passed = length - (end - Date.now()) / 1000;
    if (passed >= length) return done();
    if (Math.abs(track.currentTime - passed) > 1.5) track.currentTime = passed;
    try {
      session?.setPositionState({ duration: length, playbackRate: 1, position: passed });
    } catch {
      // Older browsers read the position from the track itself.
    }
  };
  const play = () => track.play().then(sync).catch(() => {});
  play();
  prepareBuzz();
  track.onended = done;
  // A call or another app can pause the track; the rest goes on regardless.
  watch = () => document.visibilityState === "visible" && play();
  document.addEventListener("visibilitychange", watch);
  if (!session) return;
  if (window.MediaMetadata)
    session.metadata = new MediaMetadata({ title, artist: place, album: "napmap" });
  const on = (action, run) => {
    try {
      session.setActionHandler(action, run);
    } catch {
      // Not every browser knows every action.
    }
  };
  on("play", play);
  on("pause", play);
  on("stop", stop);
  for (const a of ["seekto", "seekbackward", "seekforward"]) on(a, sync);
}

export function stopPhoneTimer() {
  if (!audio) return;
  document.removeEventListener("visibilitychange", watch);
  audio.onended = null;
  audio.pause();
  audio.removeAttribute("src");
  audio.load();
  URL.revokeObjectURL(url);
  audio = null;
  if (navigator.mediaSession) {
    navigator.mediaSession.metadata = null;
    navigator.mediaSession.playbackState = "none";
  }
}
