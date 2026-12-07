/*
   SERVICE WORKER
   Guarda los archivos del juego en el navegador para que DomUno
   se pueda instalar como app y funcione sin conexión.

   Estrategia:
   - Al instalarse, guarda todos los archivos del juego.
   - Al pedir un archivo, responde al momento con la copia guardada
     y, a la vez, descarga la versión nueva para la próxima vez.
     Así funciona sin internet y las actualizaciones llegan solas.

   Si se añade o se renombra un archivo, súmalo a ARCHIVOS y sube
   el número de VERSION para que se vuelva a guardar todo.
*/

const VERSION = "domuno-v1";

const ARCHIVOS = [
    "./",
    "index.html",
    "styles.css",
    "manifest.json",
    "domino-logica.js",
    "domino-sonidos.js",
    "domino-arrastre.js",
    "domino-interfaz.js",
    "domino-controles.js",
    "domino-cursor.js",
    "domino-instalable.js",
    "fondo-madera.webp",
    "fondonegro.webp",
    "inicio%20nuevo/inicioIn.webp",
    "inicio%20nuevo/logo-domuno.webp",
    "inicio%20nuevo/qr-domino.png",
    "iconos/icono-192.png",
    "iconos/icono-512.png",
    "iconos/favicon-32.png"
];

// La fuente de letra del juego (Fredoka) viene de Google Fonts.
const URL_FUENTES =
    "https://fonts.googleapis.com/css2?family=Fredoka:wght@600;700&display=swap";

// Guarda la hoja de estilos de la fuente y los archivos de letra
// que enlaza. Si Google no responde, no pasa nada: el juego se
// instala igual y usará otra letra sin conexión.
function guardarFuentes(cache) {
    return fetch(URL_FUENTES)
        .then(function (respuesta) {
            if (!respuesta.ok) {
                return;
            }

            return cache
                .put(URL_FUENTES, respuesta.clone())
                .then(function () {
                    return respuesta.text();
                })
                .then(function (css) {
                    const enlaces =
                        css.match(/https:\/\/fonts\.gstatic\.com\/[^)'"]+/g) || [];

                    // Sin repetidos: addAll falla si hay dos iguales
                    // (los dos grosores de Fredoka usan el mismo archivo).
                    return cache.addAll([...new Set(enlaces)]);
                });
        })
        .catch(function () {
            // Sin fuentes guardadas.
        });
}

self.addEventListener("install", function (evento) {
    evento.waitUntil(
        caches
            .open(VERSION)
            .then(function (cache) {
                return cache.addAll(ARCHIVOS).then(function () {
                    return guardarFuentes(cache);
                });
            })
            .then(function () {
                return self.skipWaiting();
            })
    );
});

// Borra las copias de versiones anteriores.
self.addEventListener("activate", function (evento) {
    evento.waitUntil(
        caches
            .keys()
            .then(function (nombres) {
                return Promise.all(
                    nombres
                        .filter(function (nombre) {
                            return nombre !== VERSION;
                        })
                        .map(function (nombre) {
                            return caches.delete(nombre);
                        })
                );
            })
            .then(function () {
                return self.clients.claim();
            })
    );
});

self.addEventListener("fetch", function (evento) {
    const peticion = evento.request;

    if (peticion.method !== "GET") {
        return;
    }

    const url = new URL(peticion.url);

    // Archivos del juego y las fuentes de Google: se guardan.
    // Cualquier otra cosa va directa a internet.
    const esDelJuego = url.origin === self.location.origin;
    const esFuente =
        url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";

    if (!esDelJuego && !esFuente) {
        return;
    }

    evento.respondWith(
        caches.open(VERSION).then(function (cache) {
            return cache
                .match(peticion, { ignoreSearch: esDelJuego })
                .then(function (guardada) {
                    const descarga = fetch(peticion)
                        .then(function (respuesta) {
                            if (respuesta.ok || respuesta.type === "opaque") {
                                cache.put(peticion, respuesta.clone());
                            }

                            return respuesta;
                        })
                        .catch(function () {
                            return guardada;
                        });

                    // Con copia guardada se responde al instante.
                    return guardada || descarga;
                });
        })
    );
});
