function crearPuntos(numero) {
    const contenedor = document.createElement("div");
    contenedor.classList.add("patron-puntos");

    const filaArriba = document.createElement("div");
    const filaCentro = document.createElement("div");
    const filaAbajo = document.createElement("div");

    filaArriba.classList.add("fila-arriba");
    filaCentro.classList.add("fila-centro");
    filaAbajo.classList.add("fila-abajo");

    contenedor.appendChild(filaArriba);
    contenedor.appendChild(filaCentro);
    contenedor.appendChild(filaAbajo);

    if (numero === 1) {
        const punto = document.createElement("div");
        punto.classList.add("punto");
        filaCentro.appendChild(punto);
    }

    if (numero === 2) {
        const puntoArriba = document.createElement("div");
        const puntoAbajo = document.createElement("div");

        puntoArriba.classList.add("punto");
        puntoAbajo.classList.add("punto");

        filaArriba.appendChild(puntoArriba);
        filaAbajo.appendChild(puntoAbajo);
    }

    if (numero === 3) {
        const puntoArriba = document.createElement("div");
        const puntoCentro = document.createElement("div");
        const puntoAbajo = document.createElement("div");

        puntoArriba.classList.add("punto");
        puntoCentro.classList.add("punto");
        puntoAbajo.classList.add("punto");

        filaArriba.appendChild(puntoArriba);
        filaCentro.appendChild(puntoCentro);
        filaAbajo.appendChild(puntoAbajo);
    }

    if (numero === 4) {
        const puntoArribaIzquierda = document.createElement("div");
        const puntoArribaDerecha = document.createElement("div");
        const puntoAbajoIzquierda = document.createElement("div");
        const puntoAbajoDerecha = document.createElement("div");

        puntoArribaIzquierda.classList.add("punto");
        puntoArribaDerecha.classList.add("punto");
        puntoAbajoIzquierda.classList.add("punto");
        puntoAbajoDerecha.classList.add("punto");

        filaArriba.classList.add("fila-doble");
        filaAbajo.classList.add("fila-doble");

        filaArriba.appendChild(puntoArribaIzquierda);
        filaArriba.appendChild(puntoArribaDerecha);
        filaAbajo.appendChild(puntoAbajoIzquierda);
        filaAbajo.appendChild(puntoAbajoDerecha);
    }

    if (numero === 5) {
        const puntoArribaIzquierda = document.createElement("div");
        const puntoArribaDerecha = document.createElement("div");
        const puntoCentro = document.createElement("div");
        const puntoAbajoIzquierda = document.createElement("div");
        const puntoAbajoDerecha = document.createElement("div");

        puntoArribaIzquierda.classList.add("punto");
        puntoArribaDerecha.classList.add("punto");
        puntoCentro.classList.add("punto");
        puntoAbajoIzquierda.classList.add("punto");
        puntoAbajoDerecha.classList.add("punto");

        filaArriba.classList.add("fila-doble");
        filaAbajo.classList.add("fila-doble");

        filaArriba.appendChild(puntoArribaIzquierda);
        filaArriba.appendChild(puntoArribaDerecha);
        filaCentro.appendChild(puntoCentro);
        filaAbajo.appendChild(puntoAbajoIzquierda);
        filaAbajo.appendChild(puntoAbajoDerecha);
    }

    if (numero === 6) {
        const puntoArribaIzquierda = document.createElement("div");
        const puntoArribaDerecha = document.createElement("div");
        const puntoCentroIzquierda = document.createElement("div");
        const puntoCentroDerecha = document.createElement("div");
        const puntoAbajoIzquierda = document.createElement("div");
        const puntoAbajoDerecha = document.createElement("div");

        puntoArribaIzquierda.classList.add("punto");
        puntoArribaDerecha.classList.add("punto");
        puntoCentroIzquierda.classList.add("punto");
        puntoCentroDerecha.classList.add("punto");
        puntoAbajoIzquierda.classList.add("punto");
        puntoAbajoDerecha.classList.add("punto");

        filaArriba.classList.add("fila-doble");
        filaCentro.classList.add("fila-doble");
        filaAbajo.classList.add("fila-doble");

        filaArriba.appendChild(puntoArribaIzquierda);
        filaArriba.appendChild(puntoArribaDerecha);
        filaCentro.appendChild(puntoCentroIzquierda);
        filaCentro.appendChild(puntoCentroDerecha);
        filaAbajo.appendChild(puntoAbajoIzquierda);
        filaAbajo.appendChild(puntoAbajoDerecha);
    }

    return contenedor;
}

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

let fichaSeleccionada = null;

function mostrarFichasJugador() {
    const zonaFichasJugador = document.querySelector(".fichas-jugador");

    // Si el foco estaba en una ficha, lo recordamos para
    // devolverlo después de redibujar (útil con teclado).
    const posicionConFoco = Array.prototype.indexOf.call(
        zonaFichasJugador.children,
        document.activeElement
    );

    zonaFichasJugador.innerHTML = "";

    for (const ficha of fichasJugador) {
        const fichaVisual = crearFichaVisual(ficha);

        if (turno === "jugador" && !partidaTerminada) {
            if (esJugable(ficha)) {
                fichaVisual.classList.add("jugable");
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

    if (
        posicionConFoco !== -1 &&
        zonaFichasJugador.children.length > 0
    ) {
        const nuevaPosicion = Math.min(
            posicionConFoco,
            zonaFichasJugador.children.length - 1
        );

        zonaFichasJugador.children[nuevaPosicion].focus();
    }
}

function seleccionarFicha(ficha) {
    if (partidaTerminada) {
        return;
    }

    if (turno !== "jugador") {
        mostrarMensaje(
            "Espera a que termine el turno de la máquina."
        );
        return;
    }

    // Volver a tocar la ficha seleccionada la deselecciona.
    if (fichaSeleccionada === ficha) {
        fichaSeleccionada = null;
        mostrarMensaje(
            "Arrastra una ficha a un extremo del tablero."
        );

    } else {
        fichaSeleccionada = ficha;

        if (esJugable(ficha)) {
            mostrarMensaje(
                "Ahora toca el extremo del tablero donde quieres ponerla."
            );
        } else {
            mostrarMensaje(
                "Esa ficha no encaja en ningún extremo."
            );
        }
    }

    mostrarFichasJugador();
    actualizarZonasExtremos();
}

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
        mostrarMensaje(
            "Esa ficha encaja en los dos extremos. Elige uno."
        );
    }
}

function mostrarFichasMaquina() {
    const zonaFichasMaquina = document.querySelector(".fichas-maquina");
    zonaFichasMaquina.innerHTML = "";

    for (const ficha of fichasMaquina) {
        const fichaVisual = crearFichaOculta();
        zonaFichasMaquina.appendChild(fichaVisual);
    }
}

function mostrarFichasPozo() {
    const zonaFichasPozo = document.querySelector(".fichas-pozo");
    zonaFichasPozo.innerHTML = "";

    const rotaciones = [
        -12, 8, -5, 14, -9, 4, 11,
        -3, 7, -14, 2, 9, -6, 5
    ];

    const posicionesX = [
        5, 40, 75, 20, 100, 55, 120,
        10, 85, 35, 110, 25, 70, 125
    ];

    const posicionesY = [
        5, 12, 3, 42, 30, 58, 10,
        72, 65, 20, 48, 78, 38, 28
    ];

    for (let i = 0; i < fichasPozo.length; i++) {
        const fichaVisual = crearFichaOculta();

        fichaVisual.style.left =
            posicionesX[i % posicionesX.length] + "px";

        fichaVisual.style.top =
            posicionesY[i % posicionesY.length] + "px";

        fichaVisual.style.transform =
            `rotate(${rotaciones[i % rotaciones.length]}deg)`;

        zonaFichasPozo.appendChild(fichaVisual);
    }
}

function mostrarTablero() {
    const zonaTablero = document.querySelector(".cadena-fichas");
    zonaTablero.innerHTML = "";

    // Hueco del extremo izquierdo (zona donde soltar fichas).
    zonaTablero.appendChild(
        crearExtremoTablero("izquierda")
    );

    for (const ficha of tablero) {
        const fichaVisual = crearFichaVisual(ficha);

        // La última ficha colocada se anima, esté en el lado que esté.
        if (ficha === ultimaFichaColocada) {
            fichaVisual.classList.add("recien-colocada");
        }

        zonaTablero.appendChild(fichaVisual);
    }

    // Hueco del extremo derecho.
    zonaTablero.appendChild(
        crearExtremoTablero("derecha")
    );

    actualizarZonasExtremos();
}

function actualizarInformacionPartida() {
    const infoTurno = document.querySelector("#info-turno");
    const infoPozo = document.querySelector("#info-pozo");
    const infoMaquina = document.querySelector("#info-maquina");
    const infoJugador = document.querySelector("#info-jugador");

    if (partidaTerminada) {
        infoTurno.textContent = "Ronda terminada";
    } else if (turno === "jugador") {
        infoTurno.textContent = "Jugador";
    } else if (turno === "maquina") {
        infoTurno.textContent = "Máquina";
    }

    infoPozo.textContent = fichasPozo.length;
    infoMaquina.textContent = fichasMaquina.length;
    infoJugador.textContent = fichasJugador.length;
}

function actualizarInterfazVisual() {
    mostrarFichasJugador();
    mostrarFichasMaquina();
    mostrarFichasPozo();
    mostrarTablero();
    actualizarInformacionPartida();

    if (turno === "jugador" && !partidaTerminada) {
        activarControlesJugador();
    } else {
        desactivarControlesJugador();
    }
}

function mostrarMensaje(texto) {
    const zonaMensaje = document.querySelector("#mensaje-juego");
    zonaMensaje.textContent = texto;
}

// " y roba 2 fichas", " y roba 1 ficha" o un aviso si el pozo estaba vacío.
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

    if (
        ultimoEfecto.tipo === "bloqueo" &&
        ultimoEfecto.jugador === "jugador"
    ) {
        mostrarMensaje(
            "Coinciden número y color. " +
            "La máquina pierde su turno. " +
            "Vuelves a jugar."
        );
        return true;
    }

    if (
        ultimoEfecto.tipo === "bloqueo" &&
        ultimoEfecto.jugador === "maquina"
    ) {
        mostrarMensaje(
            "La máquina ha hecho coincidir " +
            "número y color. Pierdes tu turno."
        );
        return true;
    }

    if (
        ultimoEfecto.tipo === "bloqueo-roba2" &&
        ultimoEfecto.jugador === "jugador"
    ) {
        mostrarMensaje(
            "Doble con número y color. " +
            "La máquina pierde turno" +
            textoFichasRobadas(ultimoEfecto.cantidad, "roba") +
            ". Vuelves a jugar."
        );
        return true;
    }

    if (
        ultimoEfecto.tipo === "bloqueo-roba2" &&
        ultimoEfecto.jugador === "maquina"
    ) {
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

    if (resultadoPartida === "jugador") {
        tituloResultado.textContent = "¡Has ganado!";
        ganadorResultado.textContent = "Jugador";
        perdedorResultado.textContent = "Máquina";

    } else if (resultadoPartida === "maquina") {
        tituloResultado.textContent = "Ha ganado la máquina";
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
    const botonSiguiente = document.querySelector("#btn-siguiente-ronda");

    if (botonSiguiente) {
        botonSiguiente.focus();
    }

    if (resultadoPartida === "jugador") {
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

    if (resultadoPartida === "jugador") {
        mostrarMensaje(
            "¡Has ganado la partida!"
        );

    } else if (resultadoPartida === "maquina") {
        mostrarMensaje(
            "La máquina ha ganado la partida."
        );

    } else if (resultadoPartida === "empate") {
        mostrarMensaje(
            "La partida ha terminado en empate."
        );
    }

    mostrarResultadoFinal();
}

const CLAVE_MARCADOR = "domino-marcador";

function cargarMarcador() {
    // Todo dentro del try: en modo privado o con el almacenamiento
    // bloqueado, localStorage puede lanzar un error al leer.
    try {
        const datos = JSON.parse(
            localStorage.getItem(CLAVE_MARCADOR)
        );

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
        localStorage.setItem(
            CLAVE_MARCADOR,
            JSON.stringify(marcador)
        );
    } catch (error) {
        // No pasa nada si no se puede guardar.
    }
}

function mostrarMarcador() {
    const elementoMarcador = document.querySelector("#info-marcador");

    if (elementoMarcador) {
        elementoMarcador.textContent =
            `${marcador.victorias} / ${marcador.derrotas}`;
    }
}

function actualizarMarcadorSiCorresponde() {
    if (
        marcadorRegistrado ||
        !partidaTerminada
    ) {
        return;
    }

    marcadorRegistrado = true;

    if (resultadoPartida === "jugador") {
        marcador.victorias++;

    } else if (resultadoPartida === "maquina") {
        marcador.derrotas++;
    }

    guardarMarcador();
    mostrarMarcador();
}

function desactivarControlesJugador() {
    document.querySelector("#btn-robar").disabled = true;
    document.querySelector("#btn-pasar").disabled = true;
}

function activarControlesJugador() {
    if (partidaTerminada) {
        return;
    }

    const jugablesJugador =
        obtenerFichasJugables(fichasJugador);

    document.querySelector("#btn-robar").disabled =
        jugablesJugador.length > 0 ||
        jugadorHaRobado ||
        fichasPozo.length === 0;

    document.querySelector("#btn-pasar").disabled =
        jugablesJugador.length > 0 ||
        (
            fichasPozo.length > 0 &&
            !jugadorHaRobado
        );
}

// Texto corto con lo que acaba de hacer la máquina.
function describirJugadaMaquina(haJugado, haRobado) {
    if (!haJugado) {
        return haRobado
            ? "La máquina ha robado y pasa. "
            : "La máquina pasa. ";
    }

    const lado =
        tablero[0] === ultimaFichaColocada &&
        tablero[tablero.length - 1] !== ultimaFichaColocada
            ? "izquierda"
            : "derecha";

    return (
        (haRobado ? "La máquina ha robado y ha jugado " : "La máquina ha jugado ") +
        `${ultimaFichaColocada.numeroA}|${ultimaFichaColocada.numeroB} ` +
        `a la ${lado}. `
    );
}

// Cartel y destello de colores cuando hay combo de color.
function mostrarAnimacionEfecto(efecto) {
    if (!efecto) {
        return;
    }

    const tableroCentral = document.querySelector(".tablero-central");

    if (!tableroCentral) {
        return;
    }

    const aviso = document.createElement("div");
    aviso.classList.add("aviso-efecto");

    if (efecto.tipo === "bloqueo-roba2") {
        aviso.textContent =
            efecto.jugador === "jugador" ? "¡Bloqueo +2!" : "¡Te bloquea +2!";
    } else {
        aviso.textContent =
            efecto.jugador === "jugador" ? "¡Bloqueo!" : "¡Te bloquea!";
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
    const vistaJuego = document.querySelector("#check-juego");
    return vistaJuego === null || vistaJuego.checked;
}

function ejecutarTurnoMaquinaVisual() {
    if (partidaTerminada) {
        mostrarMensajeResultado();
        return;
    }

    if (turno !== "maquina") {
        return;
    }

    desactivarControlesJugador();

    if (!juegoVisible()) {
        turnoMaquinaEnEspera = true;
        return;
    }

    turnoMaquinaEnEspera = false;

    mostrarMensaje(
        "La máquina está pensando..."
    );

    const rondaDeEsteTurno = idRonda;

    const tiempoPensamiento =
        2000 +
        Math.floor(
            Math.random() * 1501
        );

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

        mostrarMensaje(
            describirJugadaMaquina(haJugado, haRobado) +
            textoTuTurno()
        );

    }, tiempoPensamiento);
}

// Indicación para el jugador según lo que puede hacer.
function textoTuTurno() {
    if (obtenerFichasJugables(fichasJugador).length > 0) {
        return "Tu turno: arrastra una ficha a un extremo.";
    }

    if (fichasPozo.length > 0) {
        return "Tu turno: ninguna ficha encaja, roba del pozo.";
    }

    return "Tu turno: no puedes jugar y el pozo está vacío, pasa.";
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
        const datos = JSON.parse(
            localStorage.getItem(CLAVE_RONDAS)
        );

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
        localStorage.setItem(
            CLAVE_RONDAS,
            JSON.stringify(rondas)
        );
    } catch (error) {
        // No pasa nada si no se puede guardar.
    }
}

function hayGanadorDelMatch() {
    return (
        rondas.jugador >= PUNTOS_OBJETIVO ||
        rondas.maquina >= PUNTOS_OBJETIVO
    );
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
        elementoPuntos.textContent =
            `${rondas.jugador} / ${rondas.maquina}`;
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
        elementoRonda.textContent =
            "Empate: nadie suma puntos esta ronda.";
    } else {
        const quien =
            resultadoPartida === "jugador" ? "Sumas" : "La máquina suma";

        elementoRonda.textContent =
            `${quien} ${puntosDeEstaRonda} puntos.`;
    }

    if (hayGanadorDelMatch()) {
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
        boton.textContent =
            hayGanadorDelMatch() ? "Nueva partida" : "Siguiente ronda";
    }
}

function actualizarBotonNuevaPartida() {
    const texto = document.querySelector(
        "#btn-nueva-partida .texto-boton"
    );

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
    const selectorDificultad =
        document.querySelector("#select-dificultad");

    if (selectorDificultad) {
        selectorDificultad.value = dificultad;

        selectorDificultad.addEventListener("change", function () {
            cambiarDificultad(selectorDificultad.value);

            const nombres = {
                facil: "fácil",
                normal: "normal",
                dificil: "difícil"
            };

            mostrarMensaje(
                `Dificultad de la máquina: ${nombres[dificultad]}.`
            );
        });
    }

    const botonSonido = document.querySelector("#btn-sonido");

    if (botonSonido) {
        const pintarBotonSonido = function () {
            botonSonido.setAttribute(
                "aria-pressed",
                String(sonidoActivado)
            );
            botonSonido.querySelector(".boton-icono").textContent =
                sonidoActivado ? "🔊" : "🔇";
            botonSonido.querySelector(".texto-boton").textContent =
                sonidoActivado ? "Sonido" : "Sin sonido";
        };

        pintarBotonSonido();

        botonSonido.addEventListener("click", function () {
            cambiarSonido(!sonidoActivado);
            pintarBotonSonido();
            sonidoColocar();
        });
    }
}

prepararOpciones();
mostrarMarcador();
// El primer reparto lo pinta domino-controles.js (empezarRonda).