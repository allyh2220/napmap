export const interval = 15 * 60 * 1000;
export const headcount = (s) =>
  s.seats != null && s.free != null
    ? Math.max(s.people ?? 0, s.seats - s.free)
    : (s.people ?? null);

// The estimate includes the person checking in. A later observation replaces it.
export function updateVisit(data, id, action, total = null, now = Date.now()) {
  const s = data.spaces.find((a) => a.id === id);
  const arrive = action === "arrive",
    leave = action === "leave";
  if (!s || (arrive ? data.visit || s.free === 0 : data.visit?.id !== id))
    return data;
  const delta = arrive ? 1 : leave ? -1 : 0;
  const count = headcount(s);
  const people = total ?? (count == null ? null : Math.max(0, count + delta));
  const free =
    s.seats != null && people != null
      ? Math.max(0, s.seats - people)
      : s.free == null
        ? null
        : Math.max(0, s.free - delta);
  const record = { ...s, people, free, seen: now };
  return {
    ...data,
    visit: leave ? null : { id, confirmed: now, remind: now + interval },
    spaces: data.spaces.map((a) => (a.id === id ? record : a)),
  };
}
