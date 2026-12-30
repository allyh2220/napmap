// Where the student rested: check-ins plus rest timers started without one.
// Stored with the other app data, on this device only.
export function recordVisit(data, id, action, now = Date.now()) {
  const visits = data.visits || [];
  if (action === "arrive") return { ...data, visits: [...visits, { id, at: now }] };
  if (action === "leave")
    return {
      ...data,
      visits: visits.map((v) => (v.id === id && !v.left ? { ...v, left: now } : v)),
    };
  return data;
}
// Newest first. minutes is null while the student is still there.
export function restHistory({ visits = [], sessions = [], visit }) {
  const stays = visits.map((v) => {
    const here = !v.left && visit?.id === v.id;
    return {
      id: v.id,
      at: v.at,
      here,
      minutes: v.left ? Math.round((v.left - v.at) / 60000) : null,
    };
  });
  const during = (s) =>
    visits.some((v) => v.id === s.id && s.at >= v.at && s.at <= (v.left ?? Infinity));
  const timers = sessions
    .filter((s) => !during(s))
    .map((s) => ({ id: s.id, at: s.at, minutes: s.minutes, timer: true }));
  return [...stays, ...timers].sort((a, b) => b.at - a.at);
}
