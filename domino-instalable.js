/*
   APP INSTALABLE
   Registra el service worker (sw.js) para que el juego se pueda
   instalar en el móvil o el ordenador y funcione sin conexión.

   Solo funciona cuando el juego se sirve desde una web (https, por
   ejemplo en Vercel) o desde localhost con Live Server. Al abrir
   index.html con doble clic (file://) los navegadores no permiten
   service workers, y el juego funciona igual, pero sin instalarse.
*/

if (
    "serviceWorker" in navigator &&
    (location.protocol === "https:" ||
        location.hostname === "localhost" ||
        location.hostname === "127.0.0.1")
) {
    window.addEventListener("load", function () {
        navigator.serviceWorker.register("sw.js").catch(function () {
            // Si falla, el juego sigue funcionando sin instalarse.
        });
    });
}
