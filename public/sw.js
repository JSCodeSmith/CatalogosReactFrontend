self.addEventListener("install", () => {
  console.log("[SW] Instalado");
  self.skipWaiting();
});

self.addEventListener("activate", () => {
  console.log("[SW] Activado");
  clients.claim();
});

// CLICK EN NOTIFICACIONES
self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const data = event.notification.data;

  // abrir ventana del chat
  event.waitUntil(
    clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((clis) => {
        for (const c of clis) {
          if ("focus" in c) return c.focus();
        }
        return clients.openWindow(data?.url || "/");
      })
  );
});

// SONIDO
self.addEventListener("notificationshow", (event) => {
  const sonido = event.notification?.data?.sonido;
  if (!sonido) return;

  event.waitUntil(
    clients.matchAll({ includeUncontrolled: true }).then((clis) => {
      clis.forEach((client) => {
        client.postMessage({ type: "playSound", url: sonido });
      });
    })
  );
});
