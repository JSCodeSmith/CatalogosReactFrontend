export async function mostrarNotificacionAvanzada(titulo, cuerpo) {
  if (Notification.permission !== "granted") {
    await Notification.requestPermission();
    return;
  }

  const reg = await navigator.serviceWorker.ready;

  reg.showNotification(titulo, {
    body: cuerpo,
    icon: "/emojis-de-risa.png",
    badge: "/vegetales.png",

    vibrate: [100, 50, 150, 50],

    actions: [{ action: "abrir", title: "Abrir chat" }],

    data: {
      url: "/",
      sonido: "/traicionera.mp3",
    },
  });
}
