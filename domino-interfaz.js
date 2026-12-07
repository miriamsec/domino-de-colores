/**
 * Busca un elemento del HTML. Con el tipo HTMLElement, VS Code sabe
 * que tiene .hidden, .title, .focus(), .style, .dataset...
 * @param {string} selector Selector CSS, por ejemplo "#pantalla-pase".
 * @returns {HTMLElement | null}
 */
function buscarElemento(selector) {
    return document.querySelector(selector);
}

/**
 * Igual que buscarElemento, pero para botones (tienen .disabled).
 * @param {string} selector
 * @returns {HTMLButtonElement | null}
 */
function buscarBoton(selector) {
    return document.querySelector(selector);
}

// Cuántos puntos lleva cada fila (arriba, centro, abajo)
// para cada número del 0 al 6.
const PUNTOS_POR_FILA = [
    [0, 0, 0],
    [0, 1, 0],
    [1, 0, 1],
    [1, 1, 1],
    [2, 0, 2],
    [2, 1, 2],
    [2, 2, 2]
];

/**
 * @param {number} numero Del 0 al 6.
 * @returns {HTMLElement}
 */
function crearPuntos(numero) {
    const contenedor = document.createElement("div");
    contenedor.classList.add("patron-puntos");

    const nombresFilas = ["fila-arriba", "fila-centro", "fila-abajo"];

    nombresFilas.forEach(function (nombreFila, indice) {
        const fila = document.createElement("div");
        const cantidad = PUNTOS_POR_FILA[numero][indice];

        fila.classList.add(nombreFila);

        // Las filas con dos puntos los reparten a izquierda y derecha.
        if (cantidad === 2) {
            fila.classList.add("fila-doble");
        }

        for (let i = 0; i < cantidad; i++) {
            const punto = document.createElement("div");
            punto.classList.add("punto");
            fila.appendChild(punto);
        }

        contenedor.appendChild(fila);
    });

    return contenedor;
}

/**
 * @param {Ficha} ficha
 * @returns {HTMLElement}
 */
function crearFichaVisual(ficha) {
    const fichaVisual = document.createElement("div");
    fichaVisual.classList.add("ficha");

    if (ficha.numeroA === ficha.numeroB) {
        fichaVisual.classList.add("doble");
    }

    const mitadA = document.createElement("div");
    mitadA.classList.add("mitad-arriba");
    mitadA.style.backgroundColor = ficha.colorA;

    const puntosA = crearPuntos(ficha.numeroA);
    mitadA.appendChild(puntosA);

    const mitadB = document.createElement("div");
    mitadB.classList.add("mitad-abajo");
    mitadB.style.backgroundColor = ficha.colorB;

    const puntosB = crearPuntos(ficha.numeroB);
    mitadB.appendChild(puntosB);

    fichaVisual.appendChild(mitadA);
    fichaVisual.appendChild(mitadB);

    return fichaVisual;
}

function crearFichaOculta() {
    const fichaOculta = document.createElement("div");
    fichaOculta.classList.add("ficha-oculta");
    return fichaOculta;
}

/** @type {Ficha | null} */
let fichaSeleccionada = null;

/* ---------- Modo de juego: nombres y mano visible ---------- */

function enModoDos() {
    return modoJuego === "dos";
}

// Nombre para frases: "Tú" / "La máquina" o "Jugador 1" / "Jugador 2".
/**
 * @param {Quien} quien
 * @returns {string}
 */
function nombreDe(quien) {
    if (enModoDos()) {
        return quien === "jugador" ? "Jugador 1" : "Jugador 2";
    }

    return quien === "jugador" ? "Tú" : "La máquina";
}

// Nombre corto para etiquetas y títulos.
/**
 * @param {Quien} quien
 * @returns {string}
 */
function etiquetaDe(quien) {
    if (enModoDos()) {
        return quien === "jugador" ? "Jugador 1" : "Jugador 2";
    }

    return quien === "jugador" ? "Jugador" : "Máquina";
}

function textoEspera() {
    return enModoDos()
        ? "Ahora no es tu turno."
        : "Espera a que termine el turno de la máquina.";
}

// Mano que se ve abajo. Contra la máquina siempre es la tuya;
// con 2 jugadores, la de quien tiene el turno (tras pasar el
// dispositivo).
/** @type {Quien} */
let ladoVisible = "jugador";

// true mientras se muestra la pantalla de "pasa el dispositivo".
let pasePendiente = false;

function mostrarFichasJugador() {
    const zonaFichasJugador = document.querySelector(".fichas-jugador");

    // Si el foco estaba en una ficha, lo recordamos para
    // devolverlo después de redibujar (útil con teclado).
    const posicionConFoco = Array.prototype.indexOf.call(
        zonaFichasJugador.children,
        document.activeElement
    );

    zonaFichasJugador.innerHTML = "";

    // La ficha recién robada se marca mientras se decide
    // si jugarla o guardársela.
    const fichaRobada = turno === ladoVisible ? fichaRobadaDe(ladoVisible) : null;

    for (const ficha of manoDe(ladoVisible)) {
        // Mientras se pasa el dispositivo, la mano va boca abajo.
        if (pasePendiente) {
            zonaFichasJugador.appendChild(crearFichaOculta());
            continue;
        }

        const fichaVisual = crearFichaVisual(ficha);

        if (puedeMoverFichas()) {
            if (esJugable(ficha)) {
                fichaVisual.classList.add("jugable");

                if (ficha === fichaRobada) {
                    fichaVisual.classList.add("ficha--robada");
                }
            } else {
                fichaVisual.classList.add("no-jugable");
            }
        }

        if (ficha === fichaSeleccionada) {
            fichaVisual.classList.add("seleccionada");
        }

        // Arrastre con ratón y dedo, y control con teclado
        // (todo está en domino-arrastre.js).
        prepararFichaArrastrable(fichaVisual, ficha);

        fichaVisual.addEventListener("click", function () {
            // Si venimos de un arrastre, este clic no cuenta.
            if (seEstaArrastrando) {
                return;
            }

            seleccionarFicha(ficha);
        });

        // Doble clic: si la ficha solo encaja en un lado, se juega sola.
        fichaVisual.addEventListener("dblclick", function () {
            jugarFichaAutomatica(ficha);
        });

        zonaFichasJugador.appendChild(fichaVisual);
    }

    if (posicionConFoco !== -1 && zonaFichasJugador.children.length > 0) {
        const nuevaPosicion = Math.min(
            posicionConFoco,
            zonaFichasJugador.children.length - 1
        );

        /** @type {HTMLElement} */ (zonaFichasJugador.children[nuevaPosicion]).focus();
    }
}

/**
 * @param {Ficha} ficha
 */
function seleccionarFicha(ficha) {
    if (partidaTerminada) {
        return;
    }

    if (!puedeMoverFichas()) {
        mostrarMensaje(textoEspera());
        return;
    }

    // Volver a tocar la ficha seleccionada la deselecciona.
    if (fichaSeleccionada === ficha) {
        fichaSeleccionada = null;
        mostrarMensaje("Arrastra una ficha a un extremo del tablero.");
    } else {
        fichaSeleccionada = ficha;

        if (esJugable(ficha)) {
            mostrarMensaje("Ahora toca el extremo del tablero donde quieres ponerla.");
        } else {
            mostrarMensaje("Esa ficha no encaja en ningún extremo.");
        }
    }

    mostrarFichasJugador();
    actualizarZonasExtremos();
}

/**
 * @param {Ficha} ficha
 */
function jugarFichaAutomatica(ficha) {
    if (!puedeMoverFichas()) {
        return;
    }

    const izquierda = puedeJugarIzquierda(ficha);
    const derecha = puedeJugarDerecha(ficha);

    if (izquierda && !derecha) {
        jugarFichaEnLado(ficha, "izquierda");
    } else if (derecha && !izquierda) {
        jugarFichaEnLado(ficha, "derecha");
    } else if (izquierda && derecha) {
        // Encaja en los dos lados: que el jugador elija.
        fichaSeleccionada = ficha;
        mostrarFichasJugador();
        actualizarZonasExtremos();
        mostrarMensaje("Esa ficha encaja en los dos extremos. Elige uno.");
    }
}

function mostrarFichasMaquina() {
    const zonaFichasMaquina = document.querySelector(".fichas-maquina");
    zonaFichasMaquina.innerHTML = "";

    // El rival se ve boca abajo: solo importa cuántas fichas tiene.
    const cantidad = manoDe(rivalDe(ladoVisible)).length;

    for (let i = 0; i < cantidad; i++) {
        zonaFichasMaquina.appendChild(crearFichaOculta());
    }
}

function mostrarFichasPozo() {
    const zonaFichasPozo = document.querySelector(".fichas-pozo");
    zonaFichasPozo.innerHTML = "";

    const rotaciones = [-12, 8, -5, 14, -9, 4, 11, -3, 7, -14, 2, 9, -6, 5];

    const posicionesX = [5, 40, 75, 20, 100, 55, 120, 10, 85, 35, 110, 25, 70, 125];

    const posicionesY = [5, 12, 3, 42, 30, 58, 10, 72, 65, 20, 48, 78, 38, 28];

    for (let i = 0; i < fichasPozo.length; i++) {
        const fichaVisual = crearFichaOculta();

        fichaVisual.style.left = posicionesX[i % posicionesX.length] + "px";

        fichaVisual.style.top = posicionesY[i % posicionesY.length] + "px";

        fichaVisual.style.transform = `rotate(${rotaciones[i % rotaciones.length]}deg)`;

        zonaFichasPozo.appendChild(fichaVisual);
    }
}

function mostrarTablero() {
    const zonaTablero = document.querySelector(".cadena-fichas");
    zonaTablero.innerHTML = "";

    // Hueco del extremo izquierdo (zona donde soltar fichas).
    zonaTablero.appendChild(crearExtremoTablero("izquierda"));

    for (const ficha of tablero) {
        const fichaVisual = crearFichaVisual(ficha);

        // La última ficha colocada se anima, esté en el lado que esté.
        if (ficha === ultimaFichaColocada) {
            fichaVisual.classList.add("recien-colocada");
        }

        zonaTablero.appendChild(fichaVisual);
    }

    // Hueco del extremo derecho.
    zonaTablero.appendChild(crearExtremoTablero("derecha"));

    actualizarZonasExtremos();
}

function actualizarInformacionPartida() {
    const infoTurno = document.querySelector("#info-turno");
    const infoPozo = document.querySelector("#info-pozo");
    const infoMaquina = document.querySelector("#info-maquina");
    const infoJugador = document.querySelector("#info-jugador");

    if (partidaTerminada) {
        infoTurno.textContent = "Ronda terminada";
    } else {
        infoTurno.textContent = etiquetaDe(turno);
    }

    infoPozo.textContent = String(fichasPozo.length);
    infoMaquina.textContent = String(manoDe(rivalDe(ladoVisible)).length);
    infoJugador.textContent = String(manoDe(ladoVisible).length);

    const infoMano = document.querySelector("#info-mano");

    if (infoMano) {
        infoMano.textContent = pasePendiente
            ? "?"
            : String(calcularPuntos(manoDe(ladoVisible)));
    }

    actualizarTextosDeModo();
}

/**
 * @param {string} selector
 * @param {string} texto
 */
function ponerTexto(selector, texto) {
    const elemento = document.querySelector(selector);

    if (elemento) {
        elemento.textContent = texto;
    }
}

// Títulos y etiquetas que cambian según el modo de juego.
function actualizarTextosDeModo() {
    const dos = enModoDos();
    const yo = etiquetaDe(ladoVisible);
    const otro = etiquetaDe(rivalDe(ladoVisible));

    ponerTexto("#titulo-rival", dos ? `Fichas del ${otro}` : "Máquina");
    ponerTexto("#titulo-mano", dos ? `Fichas del ${yo}` : "Zona del jugador");
    ponerTexto("#etiqueta-rival", dos ? `Fichas del ${otro}:` : "Fichas de la máquina:");
    ponerTexto("#etiqueta-jugador", dos ? `Fichas del ${yo}:` : "Fichas del jugador:");
    ponerTexto("#etiqueta-puntos", dos ? "Puntos (J1 / J2):" : "Puntos (tú / máq.):");
    ponerTexto(
        "#etiqueta-mano",
        dos ? `Puntos en la mano del ${yo}:` : "Puntos en tu mano:"
    );
    ponerTexto("#barra-nombre-jugador", dos ? "Jugador 1" : "Tú");
    ponerTexto("#barra-nombre-maquina", dos ? "Jugador 2" : "Máquina");

    const filaPuntos = buscarElemento("#fila-puntos");

    if (filaPuntos) {
        filaPuntos.title = dos
            ? "Puntos del Jugador 1 / Jugador 2. Gana la partida el primero en llegar a 100."
            : "Tus puntos / puntos de la máquina. Gana la partida el primero en llegar a 100.";
    }

    const filaMano = buscarElemento("#fila-mano");

    if (filaMano) {
        filaMano.title = dos
            ? "Lo que vale la mano de quien está jugando. Si pierde la ronda, el rival suma estos puntos."
            : "Lo que vale tu mano ahora. Si pierdes la ronda, la máquina suma estos puntos.";
    }

    // Las victorias y la dificultad solo tienen sentido contra la máquina.
    const filaMarcador = buscarElemento("#fila-marcador");

    if (filaMarcador) {
        filaMarcador.hidden = dos;
    }

    const selectorDificultad = buscarElemento(".selector-dificultad");

    if (selectorDificultad) {
        selectorDificultad.hidden = dos;
    }

    document
        .querySelectorAll(".opcion-modo")
        .forEach(function (/** @type {HTMLElement} */ boton) {
            boton.setAttribute("aria-pressed", String(boton.dataset.modo === modoJuego));
        });
}

function actualizarInterfazVisual() {
    mostrarFichasJugador();
    mostrarFichasMaquina();
    mostrarFichasPozo();
    mostrarTablero();
    actualizarInformacionPartida();
    actualizarIndicadorTurno();

    if (puedeMoverFichas()) {
        activarControlesJugador();
    } else {
        desactivarControlesJugador();
    }
}

/**
 * @param {string} texto
 */
function mostrarMensaje(texto) {
    const zonaMensaje = document.querySelector("#mensaje-juego");
    zonaMensaje.textContent = texto;
}

// " y roba 2 fichas", " y roba 1 ficha" o un aviso si el pozo estaba vacío.
/**
 * @param {number} cantidad
 * @param {string} verbo "roba" o "robas".
 * @returns {string}
 */
function textoFichasRobadas(cantidad, verbo) {
    if (cantidad === 0) {
        return " (el pozo está vacío, no hay nada que robar)";
    }

    return ` y ${verbo} ${cantidad} ${cantidad === 1 ? "ficha" : "fichas"}`;
}

function mostrarMensajeEfecto() {
    if (ultimoEfecto === null) {
        return false;
    }

    if (enModoDos()) {
        const quien = nombreDe(ultimoEfecto.jugador);
        const rival = nombreDe(rivalDe(ultimoEfecto.jugador));

        if (ultimoEfecto.tipo === "bloqueo") {
            mostrarMensaje(
                `${quien} hace coincidir número y color: ` +
                    `${rival} pierde el turno. ${quien} vuelve a jugar.`
            );
        } else {
            mostrarMensaje(
                `Doble con número y color: ${rival} pierde el turno` +
                    textoFichasRobadas(ultimoEfecto.cantidad, "roba") +
                    `. ${quien} vuelve a jugar.`
            );
        }

        return true;
    }

    if (ultimoEfecto.tipo === "bloqueo" && ultimoEfecto.jugador === "jugador") {
        mostrarMensaje(
            "Coinciden número y color. " +
                "La máquina pierde su turno. " +
                "Vuelves a jugar."
        );
        return true;
    }

    if (ultimoEfecto.tipo === "bloqueo" && ultimoEfecto.jugador === "maquina") {
        mostrarMensaje(
            "La máquina ha hecho coincidir " + "número y color. Pierdes tu turno."
        );
        return true;
    }

    if (ultimoEfecto.tipo === "bloqueo-roba2" && ultimoEfecto.jugador === "jugador") {
        mostrarMensaje(
            "Doble con número y color. " +
                "La máquina pierde turno" +
                textoFichasRobadas(ultimoEfecto.cantidad, "roba") +
                ". Vuelves a jugar."
        );
        return true;
    }

    if (ultimoEfecto.tipo === "bloqueo-roba2" && ultimoEfecto.jugador === "maquina") {
        mostrarMensaje(
            "La máquina ha jugado un doble " +
                "coincidiendo número y color. " +
                "Pierdes tu turno" +
                textoFichasRobadas(ultimoEfecto.cantidad, "robas") +
                "."
        );
        return true;
    }

    return false;
}

function mostrarResultadoFinal() {
    const zonaResultado = document.querySelector("#resultado-partida");
    const tituloResultado = document.querySelector("#resultado-titulo");
    const ganadorResultado = document.querySelector("#resultado-ganador");
    const perdedorResultado = document.querySelector("#resultado-perdedor");

    // Una ronda no es la partida: la partida se gana al llegar a 100.
    const queSeGana = hayGanadorDelMatch() ? "la partida" : "la ronda";

    if (enModoDos() && resultadoPartida !== "empate") {
        const perdedor = rivalDe(resultadoPartida);

        tituloResultado.textContent = `¡${nombreDe(resultadoPartida)} gana ${queSeGana}!`;
        ganadorResultado.textContent = nombreDe(resultadoPartida);
        perdedorResultado.textContent = nombreDe(perdedor);
    } else if (resultadoPartida === "jugador") {
        tituloResultado.textContent = `¡Has ganado ${queSeGana}!`;
        ganadorResultado.textContent = "Jugador";
        perdedorResultado.textContent = "Máquina";
    } else if (resultadoPartida === "maquina") {
        tituloResultado.textContent = `La máquina gana ${queSeGana}`;
        ganadorResultado.textContent = "Máquina";
        perdedorResultado.textContent = "Jugador";
    } else if (resultadoPartida === "empate") {
        tituloResultado.textContent = "Empate";
        ganadorResultado.textContent = "Ninguno";
        perdedorResultado.textContent = "Ninguno";
    }

    mostrarPuntosEnResultado();

    zonaResultado.classList.add("visible");

    // Con teclado, el foco va directo al botón para seguir jugando.
    const botonSiguiente = buscarElemento("#btn-siguiente-ronda");

    if (botonSiguiente) {
        botonSiguiente.focus();
    }

    if (
        resultadoPartida === "jugador" ||
        (enModoDos() && resultadoPartida === "maquina")
    ) {
        sonidoVictoria();
        lanzarConfeti();
    } else if (resultadoPartida === "maquina") {
        sonidoDerrota();
    }
}

function mostrarMensajeResultado() {
    desactivarControlesJugador();
    actualizarMarcadorSiCorresponde();
    registrarRondaSiCorresponde();

    const queSeGana = hayGanadorDelMatch() ? "la partida" : "la ronda";

    if (enModoDos() && resultadoPartida !== "empate") {
        mostrarMensaje(`¡${nombreDe(resultadoPartida)} gana ${queSeGana}!`);
    } else if (resultadoPartida === "jugador") {
        mostrarMensaje(`¡Has ganado ${queSeGana}!`);
    } else if (resultadoPartida === "maquina") {
        mostrarMensaje(`La máquina ha ganado ${queSeGana}.`);
    } else if (resultadoPartida === "empate") {
        mostrarMensaje("La ronda ha terminado en empate.");
    }

    mostrarResultadoFinal();
}

const CLAVE_MARCADOR = "domino-marcador";

function cargarMarcador() {
    // Todo dentro del try: en modo privado o con el almacenamiento
    // bloqueado, localStorage puede lanzar un error al leer.
    try {
        const datos = JSON.parse(localStorage.getItem(CLAVE_MARCADOR));

        if (datos) {
            return {
                victorias: datos.victorias || 0,
                derrotas: datos.derrotas || 0
            };
        }
    } catch (error) {
        // Se empieza con el marcador a cero.
    }

    return {
        victorias: 0,
        derrotas: 0
    };
}

const marcador = cargarMarcador();
let marcadorRegistrado = false;

function guardarMarcador() {
    try {
        localStorage.setItem(CLAVE_MARCADOR, JSON.stringify(marcador));
    } catch (error) {
        // No pasa nada si no se puede guardar.
    }
}

function mostrarMarcador() {
    const elementoMarcador = document.querySelector("#info-marcador");

    if (elementoMarcador) {
        elementoMarcador.textContent = `${marcador.victorias} / ${marcador.derrotas}`;
    }
}

function actualizarMarcadorSiCorresponde() {
    if (marcadorRegistrado || !partidaTerminada) {
        return;
    }

    marcadorRegistrado = true;

    // El marcador de victorias es contra la máquina.
    if (enModoDos()) {
        return;
    }

    if (resultadoPartida === "jugador") {
        marcador.victorias++;
    } else if (resultadoPartida === "maquina") {
        marcador.derrotas++;
    }

    guardarMarcador();
    mostrarMarcador();
}

// Semáforo de turnos: borde verde y mano normal cuando te toca;
// borde rojo y mano apagada cuando no.
function actualizarIndicadorTurno() {
    const esperando = !partidaTerminada && !puedeMoverFichas();

    document
        .querySelector(".tablero-central")
        .classList.toggle("tablero--espera", esperando);

    document.querySelector(".fichas-jugador").classList.toggle("mano--espera", esperando);
}

// El pozo funciona como el botón Robar: solo se ilumina y
// responde cuando se puede robar.
/**
 * @param {boolean} activo
 */
function marcarPozoActivo(activo) {
    const pozo = document.querySelector(".zona-pozo");

    pozo.classList.toggle("pozo--activo", activo);

    if (activo) {
        pozo.setAttribute("role", "button");
        pozo.setAttribute("tabindex", "0");
        pozo.setAttribute("aria-label", "Pozo: robar una ficha");
    } else {
        pozo.removeAttribute("role");
        pozo.removeAttribute("tabindex");
        pozo.removeAttribute("aria-label");
    }
}

function desactivarControlesJugador() {
    const botonRobar = buscarBoton("#btn-robar");
    const botonPasar = buscarBoton("#btn-pasar");

    botonRobar.disabled = true;
    botonPasar.disabled = true;
    botonRobar.classList.remove("boton--guia");
    botonPasar.classList.remove("boton--guia");
    marcarPozoActivo(false);
}

function activarControlesJugador() {
    if (partidaTerminada) {
        return;
    }

    const jugables = obtenerFichasJugables(manoDe(turno));
    const haRobado = haRobadoEsteTurno(turno);

    const puedeRobar = jugables.length === 0 && !haRobado && fichasPozo.length > 0;

    // Sin jugada posible (tras robar o con el pozo vacío) se pasa
    // solo: no hay nada que decidir.
    const debePasar = jugables.length === 0 && (haRobado || fichasPozo.length === 0);

    // Tras robar una ficha que encaja, se elige: jugarla o
    // guardársela y pasar. Es para lo único que sirve el botón Pasar.
    const puedeGuardar = haRobado && jugables.length > 0;

    const botonRobar = buscarBoton("#btn-robar");
    const botonPasar = buscarBoton("#btn-pasar");

    // Robar solo se activa cuando es la única opción, así que
    // se ilumina como guía (también el pozo).
    botonRobar.disabled = !puedeRobar;
    botonRobar.classList.toggle("boton--guia", puedeRobar);
    marcarPozoActivo(puedeRobar);

    botonPasar.disabled = !puedeGuardar;
    botonPasar.classList.toggle("boton--guia", puedeGuardar);

    if (debePasar) {
        programarPaseAutomatico();
    }
}

/*
   PASE AUTOMÁTICO
   Si no hay jugada posible, se pasa solo tras una pausa corta
   para que dé tiempo a leer el mensaje.
*/
const ESPERA_PASE_AUTOMATICO = 900;

let paseAutomatico = null;

function cancelarPaseAutomatico() {
    clearTimeout(paseAutomatico);
    paseAutomatico = null;
}

function programarPaseAutomatico() {
    if (paseAutomatico !== null) {
        return;
    }

    const rondaDelPase = idRonda;
    const quien = turno;

    paseAutomatico = setTimeout(function () {
        paseAutomatico = null;

        // Si está en el menú, se espera a que vuelva al tablero
        // para que vea por qué pasa.
        if (rondaDelPase === idRonda && !juegoVisible()) {
            programarPaseAutomatico();
            return;
        }

        if (rondaDelPase !== idRonda || turno !== quien || !puedeMoverFichas()) {
            return;
        }

        pasarTurnoActual();
    }, ESPERA_PASE_AUTOMATICO);
}

// Texto corto con lo que acaba de hacer alguien
// ("La máquina ha jugado 3|5 a la izquierda.").
/**
 * @param {Quien} quien
 * @param {boolean} haJugado
 * @param {boolean} haRobado
 * @returns {string}
 */
function describirJugada(quien, haJugado, haRobado) {
    const nombre = nombreDe(quien);

    if (!haJugado) {
        return haRobado ? `${nombre} ha robado y pasa. ` : `${nombre} pasa. `;
    }

    const lado =
        tablero[0] === ultimaFichaColocada &&
        tablero[tablero.length - 1] !== ultimaFichaColocada
            ? "izquierda"
            : "derecha";

    return (
        (haRobado ? `${nombre} ha robado y ha jugado ` : `${nombre} ha jugado `) +
        `${ultimaFichaColocada.numeroA}|${ultimaFichaColocada.numeroB} ` +
        `a la ${lado}. `
    );
}

// Cartel y destello de colores cuando hay combo de color.
/**
 * @param {Efecto | null} efecto
 */
function mostrarAnimacionEfecto(efecto) {
    if (!efecto) {
        return;
    }

    const tableroCentral = buscarElemento(".tablero-central");

    if (!tableroCentral) {
        return;
    }

    const aviso = document.createElement("div");
    aviso.classList.add("aviso-efecto");

    // Contra la máquina se distingue si te bloquea a ti.
    const meBloquean = !enModoDos() && efecto.jugador === "maquina";

    if (efecto.tipo === "bloqueo-roba2") {
        aviso.textContent = meBloquean ? "¡Te bloquea +2!" : "¡Bloqueo +2!";
    } else {
        aviso.textContent = meBloquean ? "¡Te bloquea!" : "¡Bloqueo!";
    }

    tableroCentral.appendChild(aviso);

    tableroCentral.classList.remove("tablero--combo");
    // Forzamos al navegador a "olvidar" la animación anterior.
    void tableroCentral.offsetWidth;
    tableroCentral.classList.add("tablero--combo");

    sonidoCombo();

    setTimeout(function () {
        aviso.remove();
        tableroCentral.classList.remove("tablero--combo");
    }, 1600);
}

// Confeti sencillo para la victoria.
function lanzarConfeti() {
    if (
        window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
        return;
    }

    const colores = ["#e53935", "#fdd835", "#1e88e5", "#43a047"];
    const contenedor = document.createElement("div");
    contenedor.classList.add("confeti");

    for (let i = 0; i < 60; i++) {
        const trozo = document.createElement("span");

        trozo.style.left = Math.random() * 100 + "%";
        trozo.style.background = colores[i % colores.length];
        trozo.style.animationDelay = Math.random() * 0.6 + "s";
        trozo.style.animationDuration = 1.8 + Math.random() * 1.4 + "s";
        trozo.style.transform = `rotate(${Math.random() * 360}deg)`;

        contenedor.appendChild(trozo);
    }

    document.body.appendChild(contenedor);

    setTimeout(function () {
        contenedor.remove();
    }, 4000);
}

// Cada ronda tiene un número. Si se empieza otra ronda mientras
// la máquina "piensa", su turno pendiente se descarta.
let idRonda = 0;

// Si le toca a la máquina pero el jugador aún está en el menú,
// espera a que entre en el tablero para no perderse la jugada.
let turnoMaquinaEnEspera = false;

function juegoVisible() {
    const vistaJuego = /** @type {HTMLInputElement | null} */ (
        document.querySelector("#check-juego")
    );
    return vistaJuego === null || vistaJuego.checked;
}

// "previo" es lo que acaba de pasar (p. ej. "Has pasado el turno."),
// para que no lo tape el mensaje de que la máquina está pensando.
/**
 * @param {string} [previo] Mensaje de lo que acaba de pasar.
 */
function ejecutarTurnoMaquinaVisual(previo = "") {
    if (partidaTerminada) {
        mostrarMensajeResultado();
        return;
    }

    if (turno !== "maquina" || enModoDos()) {
        return;
    }

    desactivarControlesJugador();

    if (!juegoVisible()) {
        turnoMaquinaEnEspera = true;
        return;
    }

    turnoMaquinaEnEspera = false;

    mostrarMensaje((previo ? previo + " " : "") + "La máquina está pensando...");

    const rondaDeEsteTurno = idRonda;

    const tiempoPensamiento = 2000 + Math.floor(Math.random() * 1501);

    setTimeout(function () {
        if (rondaDeEsteTurno !== idRonda) {
            return;
        }

        const fichaAntes = ultimaFichaColocada;

        jugarTurnoMaquina();

        const haJugado = ultimaFichaColocada !== fichaAntes;
        const haRobado = maquinaHaRobado;

        if (haRobado) {
            sonidoRobar();
        }

        actualizarInterfazVisual();

        if (haJugado) {
            setTimeout(sonidoColocar, haRobado ? 150 : 0);
        }

        if (ultimoEfecto !== null) {
            mostrarAnimacionEfecto(ultimoEfecto);
        }

        if (partidaTerminada) {
            mostrarMensajeResultado();
            return;
        }

        if (turno === "maquina") {
            mostrarMensajeEfecto();

            setTimeout(function () {
                if (rondaDeEsteTurno === idRonda) {
                    ejecutarTurnoMaquinaVisual();
                }
            }, 2500);

            return;
        }

        activarControlesJugador();

        mostrarMensaje(describirJugada("maquina", haJugado, haRobado) + textoTuTurno());
    }, tiempoPensamiento);
}

// Indicación para el jugador según lo que puede hacer.
function textoTuTurno() {
    const inicio = enModoDos() ? `Turno del ${etiquetaDe(turno)}` : "Tu turno";

    if (obtenerFichasJugables(manoDe(turno)).length > 0) {
        return haRobadoEsteTurno(turno)
            ? `${inicio}: juega la ficha robada o guárdatela y pulsa Pasar.`
            : `${inicio}: arrastra una ficha a un extremo.`;
    }

    if (fichasPozo.length > 0) {
        return `${inicio}: ninguna ficha encaja, roba del pozo.`;
    }

    return `${inicio}: no puedes jugar y el pozo está vacío, pasas el turno.`;
}

/*
   PASAR EL DISPOSITIVO (modo 2 jugadores)
   Entre turnos se tapa la mano para que el otro no la vea.
*/

/**
 * @param {string} [resumen] Lo que acaba de hacer el otro jugador.
 */
function mostrarPantallaPase(resumen) {
    pasePendiente = true;
    fichaSeleccionada = null;

    ponerTexto("#pase-titulo", `Turno del ${etiquetaDe(turno)}`);
    ponerTexto("#pase-resumen", resumen || "");

    const pantalla = buscarElemento("#pantalla-pase");

    if (pantalla) {
        pantalla.hidden = false;
    }

    actualizarInterfazVisual();
    mostrarMensaje(`Pasa el dispositivo al ${etiquetaDe(turno)}.`);

    const boton = buscarElemento("#btn-pase-listo");

    if (boton && juegoVisible()) {
        boton.focus();
    }
}

function ocultarPantallaPase() {
    const pantalla = buscarElemento("#pantalla-pase");

    if (pantalla) {
        pantalla.hidden = true;
    }

    if (!pasePendiente) {
        return;
    }

    pasePendiente = false;
    ladoVisible = turno;

    actualizarInterfazVisual();
    mostrarMensaje(textoTuTurno());
}

/*
   RONDAS A 100 PUNTOS
   Cada ronda, quien gana se lleva los puntos de las fichas que le
   quedan al rival. Gana la partida el primero en llegar a 100.
   Se guarda en localStorage para no perder los puntos al recargar.
*/

const CLAVE_RONDAS = "domuno-rondas";
const PUNTOS_OBJETIVO = 100;

function cargarRondas() {
    const vacio = {
        jugador: 0,
        maquina: 0,
        ronda: 1,
        rondaTerminada: false
    };

    try {
        const datos = JSON.parse(localStorage.getItem(CLAVE_RONDAS));

        if (!datos) {
            return vacio;
        }

        return {
            jugador: datos.jugador || 0,
            maquina: datos.maquina || 0,
            ronda: datos.ronda || 1,
            rondaTerminada: Boolean(datos.rondaTerminada)
        };
    } catch (error) {
        return vacio;
    }
}

function guardarRondas() {
    try {
        localStorage.setItem(CLAVE_RONDAS, JSON.stringify(rondas));
    } catch (error) {
        // No pasa nada si no se puede guardar.
    }
}

function hayGanadorDelMatch() {
    return rondas.jugador >= PUNTOS_OBJETIVO || rondas.maquina >= PUNTOS_OBJETIVO;
}

const rondas = cargarRondas();

// Si la ronda anterior terminó, empieza la siguiente; si además
// alguien llegó a 100, la partida empieza de cero.
function avanzarRondaSiCorresponde() {
    if (!rondas.rondaTerminada) {
        return;
    }

    if (hayGanadorDelMatch()) {
        reiniciarPuntos();
        return;
    }

    rondas.ronda++;
    rondas.rondaTerminada = false;
    guardarRondas();
}

function reiniciarPuntos() {
    rondas.jugador = 0;
    rondas.maquina = 0;
    rondas.ronda = 1;
    rondas.rondaTerminada = false;
    guardarRondas();
}

// Al cargar la página (por si se cerró al terminar una ronda).
// Si los puntos dicen que la ronda ya terminó, lo guardado está
// desfasado y se reparte una ronda nueva.
if (rondas.rondaTerminada && rondaRestaurada) {
    rondaRestaurada = false;
    iniciarRonda();
}

avanzarRondaSiCorresponde();

let puntosDeEstaRonda = 0;

function registrarRondaSiCorresponde() {
    if (!partidaTerminada || rondas.rondaTerminada) {
        return;
    }

    puntosDeEstaRonda = puntosGanadosEnRonda();

    if (resultadoPartida === "jugador") {
        rondas.jugador += puntosDeEstaRonda;
    } else if (resultadoPartida === "maquina") {
        rondas.maquina += puntosDeEstaRonda;
    }

    rondas.rondaTerminada = true;
    guardarRondas();
    mostrarRondas();
    actualizarBotonNuevaPartida();
}

function mostrarRondas() {
    const elementoPuntos = document.querySelector("#info-puntos");
    const elementoRonda = document.querySelector("#info-ronda");

    if (elementoPuntos) {
        elementoPuntos.textContent = `${rondas.jugador} / ${rondas.maquina}`;
    }

    if (elementoRonda) {
        elementoRonda.textContent = rondas.ronda;
    }
}

function mostrarPuntosEnResultado() {
    const elementoRonda = document.querySelector("#resultado-ronda");
    const elementoTotal = document.querySelector("#resultado-total");
    const boton = document.querySelector("#btn-siguiente-ronda");

    if (!elementoRonda || !elementoTotal) {
        return;
    }

    if (resultadoPartida === "empate") {
        elementoRonda.textContent = "Empate: nadie suma puntos esta ronda.";
    } else {
        const quien = enModoDos()
            ? `${nombreDe(resultadoPartida)} suma`
            : resultadoPartida === "jugador"
              ? "Sumas"
              : "La máquina suma";

        elementoRonda.textContent = `${quien} ${puntosDeEstaRonda} puntos.`;
    }

    if (enModoDos()) {
        const lider = rondas.jugador >= rondas.maquina ? "jugador" : "maquina";

        elementoTotal.textContent = hayGanadorDelMatch()
            ? `¡${nombreDe(lider)} llega a ${PUNTOS_OBJETIVO} y gana la partida ` +
              `${Math.max(rondas.jugador, rondas.maquina)} a ` +
              `${Math.min(rondas.jugador, rondas.maquina)}!`
            : `Puntos: Jugador 1 ${rondas.jugador} – ${rondas.maquina} Jugador 2 ` +
              `(gana quien llegue a ${PUNTOS_OBJETIVO}).`;
    } else if (hayGanadorDelMatch()) {
        elementoTotal.textContent =
            rondas.jugador >= PUNTOS_OBJETIVO
                ? `¡Has llegado a ${PUNTOS_OBJETIVO}! Ganas la partida ` +
                  `${rondas.jugador} a ${rondas.maquina}.`
                : `La máquina llega a ${PUNTOS_OBJETIVO} y gana la partida ` +
                  `${rondas.maquina} a ${rondas.jugador}.`;
    } else {
        elementoTotal.textContent =
            `Puntos: Tú ${rondas.jugador} – ${rondas.maquina} Máquina ` +
            `(gana quien llegue a ${PUNTOS_OBJETIVO}).`;
    }

    if (boton) {
        boton.textContent = hayGanadorDelMatch() ? "Nueva partida" : "Siguiente ronda";
    }

    mostrarDetallePuntos();
    mostrarBarrasPuntos();
}

// "6|4 + 2|1 = 13" a partir de una mano.
/**
 * @param {Ficha[]} mano
 * @returns {string} Por ejemplo "6|4 + 2|1 = 13".
 */
function sumaDeMano(mano) {
    if (mano.length === 0) {
        return "0";
    }

    const fichas = mano.map(ficha => `${ficha.numeroA}|${ficha.numeroB}`).join(" + ");

    return `${fichas} = ${calcularPuntos(mano)}`;
}

// Explica de dónde salen los puntos de la ronda.
function mostrarDetallePuntos() {
    const detalle = document.querySelector("#resultado-detalle");

    if (!detalle) {
        return;
    }

    const puntosJugador = calcularPuntos(fichasJugador);
    const puntosMaquina = calcularPuntos(fichasMaquina);

    // Si a los dos les quedan fichas, la ronda terminó bloqueada.
    const bloqueada = fichasJugador.length > 0 && fichasMaquina.length > 0;

    if (enModoDos()) {
        detalle.textContent = detallePuntosDosJugadores(bloqueada);
        return;
    }

    if (bloqueada) {
        let conclusion;

        if (resultadoPartida === "empate") {
            conclusion = "Empate a puntos: nadie suma.";
        } else if (resultadoPartida === "jugador") {
            conclusion = `Tienes menos, así que ganas y te llevas los ${puntosMaquina} de la máquina.`;
        } else {
            conclusion = `La máquina tiene menos, así que gana y se lleva tus ${puntosJugador}.`;
        }

        detalle.textContent =
            "Ronda bloqueada: el pozo está vacío y nadie puede jugar. " +
            `Tu mano: ${sumaDeMano(fichasJugador)} puntos. ` +
            `Máquina: ${sumaDeMano(fichasMaquina)} puntos. ` +
            conclusion;
        return;
    }

    if (resultadoPartida === "jugador") {
        detalle.textContent =
            "Te has quedado sin fichas. Sumas lo que vale la mano de la máquina: " +
            `${sumaDeMano(fichasMaquina)} puntos.`;
    } else {
        detalle.textContent =
            "La máquina se ha quedado sin fichas. Suma lo que vale tu mano: " +
            `${sumaDeMano(fichasJugador)} puntos.`;
    }
}

/**
 * Explica de dónde salen los puntos en el modo 2 jugadores.
 * @param {boolean} bloqueada true si la ronda terminó sin que nadie pudiera jugar.
 * @returns {string}
 */
function detallePuntosDosJugadores(bloqueada) {
    const manos =
        `Jugador 1: ${sumaDeMano(fichasJugador)} puntos. ` +
        `Jugador 2: ${sumaDeMano(fichasMaquina)} puntos. `;
    const bloqueo = "Ronda bloqueada: el pozo está vacío y nadie puede jugar. ";

    // Solo hay empate en una ronda bloqueada con los mismos puntos.
    if (resultadoPartida === "empate") {
        return bloqueo + manos + "Empate a puntos: nadie suma.";
    }

    // A partir de aquí ha ganado alguien: el ganador es un Quien.
    const ganador = resultadoPartida;
    const perdedor = rivalDe(ganador);

    if (bloqueada) {
        return (
            bloqueo +
            manos +
            `${nombreDe(ganador)} tiene menos, así que gana ` +
            `y se lleva los puntos del ${nombreDe(perdedor)}.`
        );
    }

    return (
        `${nombreDe(ganador)} se ha quedado sin fichas y suma ` +
        `lo que vale la mano del ${nombreDe(perdedor)}: ` +
        `${sumaDeMano(manoDe(perdedor))} puntos.`
    );
}

function mostrarBarrasPuntos() {
    const barras = [
        ["jugador", rondas.jugador],
        ["maquina", rondas.maquina]
    ];

    for (const [quien, puntos] of barras) {
        const relleno = buscarElemento(`.barra-${quien}`);
        const valor = document.querySelector(`#barra-valor-${quien}`);

        if (relleno) {
            const porcentaje = Math.min(100, (puntos / PUNTOS_OBJETIVO) * 100);
            relleno.style.width = porcentaje + "%";
        }

        if (valor) {
            valor.textContent = `${puntos}/${PUNTOS_OBJETIVO}`;
        }
    }
}

function actualizarBotonNuevaPartida() {
    const texto = document.querySelector("#btn-nueva-partida .texto-boton");

    if (!texto) {
        return;
    }

    if (partidaTerminada && !hayGanadorDelMatch()) {
        texto.textContent = "Siguiente ronda";
    } else {
        texto.textContent = "Nueva partida";
    }
}

/*
   DIFICULTAD Y SONIDO (controles del panel)
*/

function prepararOpciones() {
    const selectorDificultad = /** @type {HTMLSelectElement | null} */ (
        document.querySelector("#select-dificultad")
    );

    if (selectorDificultad) {
        selectorDificultad.value = dificultad;

        selectorDificultad.addEventListener("change", function () {
            cambiarDificultad(selectorDificultad.value);

            const nombres = {
                facil: "fácil",
                normal: "normal",
                dificil: "difícil"
            };

            mostrarMensaje(`Dificultad de la máquina: ${nombres[dificultad]}.`);
        });
    }

    const botonSonido = document.querySelector("#btn-sonido");

    if (botonSonido) {
        const pintarBotonSonido = function () {
            botonSonido.setAttribute("aria-pressed", String(sonidoActivado));
            botonSonido.querySelector(".boton-icono").textContent = sonidoActivado
                ? "🔊"
                : "🔇";
            botonSonido.querySelector(".texto-boton").textContent = sonidoActivado
                ? "Sonido"
                : "Sin sonido";
        };

        pintarBotonSonido();

        botonSonido.addEventListener("click", function () {
            cambiarSonido(!sonidoActivado);
            pintarBotonSonido();
            sonidoColocar();
        });
    }
}

function prepararModoDeJuego() {
    document
        .querySelectorAll(".opcion-modo")
        .forEach(function (/** @type {HTMLElement} */ boton) {
            boton.addEventListener("click", function () {
                const nuevoModo = boton.dataset.modo;

                if (nuevoModo === modoJuego) {
                    return;
                }

                // Cambiar de modo empieza una partida nueva.
                const hayPartidaEnCurso =
                    rondas.jugador > 0 ||
                    rondas.maquina > 0 ||
                    rondas.ronda > 1 ||
                    (!partidaTerminada && tablero.length > 1);

                if (
                    hayPartidaEnCurso &&
                    !confirm("Cambiar de modo empieza una partida nueva. ¿Seguir?")
                ) {
                    return;
                }

                cambiarModo(nuevoModo);
                reiniciarPuntos();
                empezarNuevaPartida();
            });
        });

    const botonListo = document.querySelector("#btn-pase-listo");

    if (botonListo) {
        botonListo.addEventListener("click", ocultarPantallaPase);
    }
}

prepararOpciones();
prepararModoDeJuego();
mostrarMarcador();
// El primer reparto lo pinta domino-controles.js (empezarRonda).
