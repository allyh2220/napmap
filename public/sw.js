// Only here so the app can show "time's up" as a phone notification.
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((open) => (open[0] ? open[0].focus() : self.clients.openWindow("/"))),
  );
});
