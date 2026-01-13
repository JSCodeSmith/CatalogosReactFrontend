export function registrarServiceWorker() {
  if (!("serviceWorker" in navigator)) return;

  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js")
      .then((reg) => console.log("SW registrado:", reg))
      .catch((err) => console.error("Error al registrar SW:", err));
  });

  // recibir mensaje del SW → reproducir sonido
  navigator.serviceWorker.addEventListener("message", (event) => {
    if (event.data?.type === "playSound") {
      const audio = new Audio("/traicionera.mp3");
      audio.volume = 1;
      audio.play().catch(() => {});
    }
  });
}
