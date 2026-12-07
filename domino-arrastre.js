/*
   ARRASTRAR Y SOLTAR (drag & drop)

   Las fichas de la mano se arrastran hasta uno de los dos
   extremos del tablero. Hay tres formas de jugar una ficha:

   1. Ratón: arrastrar la ficha (HTML Drag and Drop API).
   2. Táctil: arrastrar con el dedo (Pointer Events), porque
      el drag & drop nativo funciona mal en móviles.
   3. Tocar/hacer clic en la ficha y después en el extremo.
      Con teclado: Tab para llegar a la ficha, Enter para elegirla
      y flechas ← → para jugarla.

   Roles (igual que en la guía):
   - Elemento arrastrable: cada ficha de la mano (draggable="true").
   - Zonas soltables: los dos extremos del tablero (.extremo-tablero).

   Clases que se ponen y quitan desde aquí:
   - .ficha--arrastrando   → la ficha mientras se arrastra
   - .extremo--sobre-ella  → el extremo cuando la ficha pasa por encima
   - .extremo--valido      → la ficha activa encaja en ese extremo
   - .extremo--invalido    → la ficha activa NO encaja en ese extremo
*/

// Ficha que se está arrastrando ahora mismo (o null).
// La guardamos aquí porque en "dragover" el navegador no deja
// leer los datos de dataTransfer, y necesitamos saber si encaja.
/** @type {Ficha | null} */
let fichaArrastrada = null;

// Bandera para que el "click" que algunos navegadores lanzan
// al soltar no seleccione la ficha (sección 6 de la guía).
let seEstaArrastrando = false;

/* ---------- Comprobaciones ---------- */

/**
 * Lee de qué lado es un hueco del tablero (su atributo data-lado).
 * @param {HTMLElement} extremo
 * @returns {Extremo}
 */
function ladoDe(extremo) {
    return extremo.dataset.lado === "izquierda" ? "izquierda" : "derecha";
}

/**
 * @param {Ficha} ficha
 * @param {Extremo} lado
 * @returns {boolean}
 */
function encajaEnLado(ficha, lado) {
    if (lado === "izquierda") {
        return puedeJugarIzquierda(ficha);
    }

    return puedeJugarDerecha(ficha);
}

// Se pueden mover fichas si le toca a una persona, su mano es la
// que se ve y no está la pantalla de "pasa el dispositivo".
function puedeMoverFichas() {
    return (
        esHumano(turno) && turno === ladoVisible && !pasePendiente && !partidaTerminada
    );
}

// La ficha "activa" es la que se arrastra o, si no, la seleccionada.
function obtenerFichaActiva() {
    return fichaArrastrada || fichaSeleccionada;
}

/* ---------- Extremos del tablero (zonas soltables) ---------- */

/**
 * Hueco de un extremo del tablero donde se sueltan las fichas.
 * @param {Extremo} lado
 * @returns {HTMLElement}
 */
function crearExtremoTablero(lado) {
    const extremo = document.createElement("div");

    extremo.classList.add("extremo-tablero");
    extremo.dataset.lado = lado;
    extremo.setAttribute("role", "button");
    extremo.setAttribute(
        "aria-label",
        lado === "izquierda"
            ? "Jugar en el extremo izquierdo"
            : "Jugar en el extremo derecho"
    );

    const numero = lado === "izquierda" ? extremoIzquierdo : extremoDerecho;

    extremo.innerHTML =
        lado === "izquierda"
            ? `<span class="extremo-flecha">◀</span><span class="extremo-numero">${numero}</span>`
            : `<span class="extremo-numero">${numero}</span><span class="extremo-flecha">▶</span>`;

    // Contador de entradas para evitar el parpadeo de
    // dragenter/dragleave con los elementos hijos (sección 5).
    let contadorEntradas = 0;

    extremo.addEventListener("dragover", function (event) {
        if (fichaArrastrada === null) {
            return;
        }

        // Sin preventDefault() el "drop" nunca llega.
        event.preventDefault();

        // Si no encaja, el cursor muestra "prohibido".
        event.dataTransfer.dropEffect = encajaEnLado(fichaArrastrada, lado)
            ? "move"
            : "none";
    });

    extremo.addEventListener("dragenter", function (event) {
        if (fichaArrastrada === null) {
            return;
        }

        event.preventDefault();
        contadorEntradas++;
        extremo.classList.add("extremo--sobre-ella");
    });

    extremo.addEventListener("dragleave", function () {
        contadorEntradas--;

        if (contadorEntradas <= 0) {
            contadorEntradas = 0;
            extremo.classList.remove("extremo--sobre-ella");
        }
    });

    extremo.addEventListener("drop", function (event) {
        event.preventDefault();
        contadorEntradas = 0;
        extremo.classList.remove("extremo--sobre-ella");

        const ficha = fichaArrastrada;

        // Al jugar la ficha se redibuja la mano y el elemento
        // arrastrado desaparece, así que "dragend" puede no llegar:
        // limpiamos aquí el estado del arrastre.
        fichaArrastrada = null;
        document.body.classList.remove("arrastrando-ficha");

        if (ficha !== null) {
            jugarFichaEnLado(ficha, lado);
        }
    });

    // Tocar o hacer clic en un extremo juega la ficha seleccionada.
    extremo.addEventListener("click", function () {
        if (fichaSeleccionada === null) {
            if (puedeMoverFichas()) {
                mostrarMensaje("Primero elige una ficha de tu mano.");
            }
            return;
        }

        jugarFichaEnLado(fichaSeleccionada, lado);
    });

    return extremo;
}

// Enciende, apaga y colorea los extremos según la ficha activa.
function actualizarZonasExtremos() {
    const ficha = obtenerFichaActiva();
    const extremos = /** @type {NodeListOf<HTMLElement>} */ (
        document.querySelectorAll(".extremo-tablero")
    );

    for (const extremo of extremos) {
        const lado = ladoDe(extremo);
        const hayFicha = ficha !== null && puedeMoverFichas();
        const encaja = hayFicha && encajaEnLado(ficha, lado);

        extremo.classList.toggle("extremo--visible", puedeMoverFichas());
        extremo.classList.toggle("extremo--valido", encaja);
        extremo.classList.toggle("extremo--invalido", hayFicha && !encaja);
    }
}

/* ---------- Fichas de la mano (elementos arrastrables) ---------- */

/**
 * Prepara una ficha de la mano para arrastrarla con ratón, dedo o teclado.
 * @param {HTMLElement} fichaVisual El elemento de la ficha en pantalla.
 * @param {Ficha} ficha La ficha de la lógica que representa.
 */
function prepararFichaArrastrable(fichaVisual, ficha) {
    const sePuedeArrastrar = puedeMoverFichas() && esJugable(ficha);

    // Obligatorio: sin draggable="true" un <div> no se arrastra.
    fichaVisual.setAttribute("draggable", sePuedeArrastrar ? "true" : "false");

    // Accesibilidad: se puede enfocar con Tab y usar con teclado.
    fichaVisual.tabIndex = 0;
    fichaVisual.setAttribute("role", "button");
    fichaVisual.setAttribute("aria-label", `Ficha ${ficha.numeroA} y ${ficha.numeroB}`);
    fichaVisual.setAttribute("aria-pressed", String(ficha === fichaSeleccionada));

    /* --- Ratón: Drag and Drop API --- */

    fichaVisual.addEventListener("dragstart", function (event) {
        if (!sePuedeArrastrar || arrastreTactil !== null) {
            event.preventDefault();
            return;
        }

        seEstaArrastrando = true;
        fichaArrastrada = ficha;

        event.dataTransfer.setData("text/plain", `${ficha.numeroA}-${ficha.numeroB}`);
        event.dataTransfer.effectAllowed = "move";

        fichaVisual.classList.add("ficha--arrastrando");
        document.body.classList.add("arrastrando-ficha");
        actualizarZonasExtremos();
    });

    fichaVisual.addEventListener("dragend", function () {
        // dragend llega SIEMPRE, se suelte donde se suelte:
        // aquí se limpia todo el estado temporal.
        fichaVisual.classList.remove("ficha--arrastrando");
        document.body.classList.remove("arrastrando-ficha");
        fichaArrastrada = null;
        actualizarZonasExtremos();

        // Se resetea en el siguiente "tick" para que el click
        // que llega justo después del drop todavía lo vea.
        setTimeout(function () {
            seEstaArrastrando = false;
        }, 0);
    });

    /* --- Táctil: Pointer Events --- */

    fichaVisual.addEventListener("pointerdown", function (event) {
        if (event.pointerType === "mouse" || !sePuedeArrastrar) {
            return;
        }

        empezarArrastreTactil(event, fichaVisual, ficha);
    });

    /* --- Teclado --- */

    fichaVisual.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            seleccionarFicha(ficha);
            return;
        }

        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            jugarFichaEnLado(ficha, event.key === "ArrowLeft" ? "izquierda" : "derecha");
        }
    });
}

/* ---------- Arrastre táctil (dedo) ---------- */

/**
 * Datos del arrastre con el dedo que está en marcha (o null).
 * @typedef {object} ArrastreTactil
 * @property {Ficha} ficha
 * @property {HTMLElement} fichaVisual
 * @property {number} inicioX
 * @property {number} inicioY
 * @property {HTMLElement | null} fantasma Copia de la ficha que sigue al dedo.
 * @property {HTMLElement | null} extremoActual Extremo que hay debajo del dedo.
 * @property {number} idPuntero
 */

/** @type {ArrastreTactil | null} */
let arrastreTactil = null;

// Distancia mínima en píxeles para que cuente como arrastre
// y no como un simple toque.
const UMBRAL_ARRASTRE = 10;

/**
 * @param {PointerEvent} event
 * @param {HTMLElement} fichaVisual
 * @param {Ficha} ficha
 */
function empezarArrastreTactil(event, fichaVisual, ficha) {
    arrastreTactil = {
        ficha: ficha,
        fichaVisual: fichaVisual,
        inicioX: event.clientX,
        inicioY: event.clientY,
        fantasma: null,
        extremoActual: null,
        idPuntero: event.pointerId
    };

    document.addEventListener("pointermove", moverArrastreTactil);
    document.addEventListener("pointerup", terminarArrastreTactil);
    document.addEventListener("pointercancel", cancelarArrastreTactil);
}

/**
 * @param {PointerEvent} event
 */
function moverArrastreTactil(event) {
    const datos = arrastreTactil;

    if (datos === null || event.pointerId !== datos.idPuntero) {
        return;
    }

    const distancia = Math.hypot(
        event.clientX - datos.inicioX,
        event.clientY - datos.inicioY
    );

    // Todavía no se ha movido lo suficiente: puede ser un toque.
    if (datos.fantasma === null && distancia < UMBRAL_ARRASTRE) {
        return;
    }

    event.preventDefault();

    if (datos.fantasma === null) {
        // Empieza el arrastre de verdad: copiamos la ficha
        // para que siga al dedo.
        seEstaArrastrando = true;
        fichaArrastrada = datos.ficha;

        const caja = datos.fichaVisual.getBoundingClientRect();
        const fantasma = /** @type {HTMLElement} */ (datos.fichaVisual.cloneNode(true));

        fantasma.classList.add("ficha-fantasma");
        fantasma.style.width = caja.width + "px";
        fantasma.style.height = caja.height + "px";
        document.body.appendChild(fantasma);

        datos.fantasma = fantasma;
        datos.fichaVisual.classList.add("ficha--arrastrando");
        document.body.classList.add("arrastrando-ficha");
        actualizarZonasExtremos();
    }

    datos.fantasma.style.left = event.clientX + "px";
    datos.fantasma.style.top = event.clientY + "px";

    // ¿Qué extremo hay debajo del dedo?
    const debajo = document.elementFromPoint(event.clientX, event.clientY);

    /** @type {HTMLElement | null} */
    const extremo = debajo ? debajo.closest(".extremo-tablero") : null;

    if (extremo !== datos.extremoActual) {
        if (datos.extremoActual) {
            datos.extremoActual.classList.remove("extremo--sobre-ella");
        }

        if (extremo) {
            extremo.classList.add("extremo--sobre-ella");
        }

        datos.extremoActual = extremo;
    }
}

/**
 * @param {PointerEvent} event
 */
function terminarArrastreTactil(event) {
    const datos = arrastreTactil;

    if (datos === null || event.pointerId !== datos.idPuntero) {
        return;
    }

    const extremo = datos.extremoActual;
    const habiaArrastre = datos.fantasma !== null;

    limpiarArrastreTactil();

    if (habiaArrastre && extremo) {
        jugarFichaEnLado(datos.ficha, ladoDe(extremo));
    }
}

function cancelarArrastreTactil() {
    limpiarArrastreTactil();
}

function limpiarArrastreTactil() {
    const datos = arrastreTactil;

    document.removeEventListener("pointermove", moverArrastreTactil);
    document.removeEventListener("pointerup", terminarArrastreTactil);
    document.removeEventListener("pointercancel", cancelarArrastreTactil);

    if (datos === null) {
        return;
    }

    if (datos.fantasma) {
        datos.fantasma.remove();
    }

    if (datos.extremoActual) {
        datos.extremoActual.classList.remove("extremo--sobre-ella");
    }

    datos.fichaVisual.classList.remove("ficha--arrastrando");
    document.body.classList.remove("arrastrando-ficha");

    arrastreTactil = null;
    fichaArrastrada = null;
    actualizarZonasExtremos();

    setTimeout(function () {
        seEstaArrastrando = false;
    }, 0);
}
