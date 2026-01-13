// Cierra las notificaciones activas asociadas al service worker.
// Puedes llamar a esta función desde la página: `cerrar()`
export async function cerrar() {
  if (!("serviceWorker" in navigator)) return;

  try {
    const reg = await navigator.serviceWorker.ready;
    // obtiene notificaciones mostradas por el service worker y ciérralas
    const notifications = await reg.getNotifications();
    notifications.forEach((n) => n.close());
  } catch (err) {
    console.error("Error cerrando notificaciones:", err);
  }
}
