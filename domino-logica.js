/*
   LÓGICA DEL JUEGO
   Fichas, reparto, reglas, turnos, máquina y final de la ronda.
   No toca el HTML: de eso se encarga domino-interfaz.js.
*/

/*
   TIPOS (JSDoc)
   No cambian nada al ejecutar el juego: son comentarios que leen
   VS Code y "npm run tipos" para avisar si, por ejemplo, se pasa
   un número donde va una ficha o se escribe "izquierdo" en vez de
   "izquierda".
*/

/** @typedef {"red" | "yellow" | "blue" | "green"} Color */

/**
 * Cada uno de los dos lados de la mesa. En el modo 2 jugadores el
 * lado "maquina" lo maneja el Jugador 2.
 * @typedef {"jugador" | "maquina"} Quien
 */

/** @typedef {"izquierda" | "derecha"} Extremo */

/** @typedef {Quien | "empate"} Resultado */

/** @typedef {"facil" | "normal" | "dificil"} Dificultad */

/** @typedef {"maquina" | "dos"} ModoJuego */

/**
 * Efecto de un combo de color: el rival pierde el turno y, si era
 * un doble, roba hasta 2 fichas ("cantidad").
 * @typedef {object} Efecto
 * @property {"bloqueo" | "bloqueo-roba2"} tipo
 * @property {Quien} jugador Quien ha hecho el combo.
 * @property {number} [cantidad] Fichas robadas (solo "bloqueo-roba2").
 */

/**
 * @typedef {object} Jugada
 * @property {Ficha} ficha
 * @property {Extremo} lado
 */

/**
 * Ficha guardada en localStorage: [numeroA, colorA, numeroB, colorB].
 * @typedef {[number, Color, number, Color]} FichaGuardada
 */

class Ficha {
    /**
     * @param {number} numeroA Puntos de la mitad A (0 a 6).
     * @param {Color} colorA
     * @param {number} numeroB Puntos de la mitad B (0 a 6).
     * @param {Color} colorB
     */
    constructor(numeroA, colorA, numeroB, colorB) {
        this.numeroA = numeroA;
        this.colorA = colorA;
        this.numeroB = numeroB;
        this.colorB = colorB;
    }
}

/** @type {Color[]} */
const colores = ["red", "yellow", "blue", "green"];

// Estado de la ronda. Los arrays son const y se vacían con
// .length = 0 para que los demás archivos siempre vean los mismos.
/** @type {Ficha[]} */
const fichasJugador = [];
/** @type {Ficha[]} */
const fichasMaquina = [];
/** @type {Ficha[]} */
const fichasPozo = [];
/** @type {Ficha[]} La cadena de la mesa, de izquierda a derecha. */
const tablero = [];

/** @type {Quien | null} */
let turno = null;
let partidaTerminada = false;
/** @type {Resultado | null} */
let resultadoPartida = null;
/** @type {Efecto | null} */
let ultimoEfecto = null;

let jugadorHaRobado = false;
let maquinaHaRobado = false;

// Última ficha que se ha puesto en el tablero (de quien sea).
// La interfaz la usa para animarla en el lado correcto.
/** @type {Ficha | null} */
let ultimaFichaColocada = null;

/** @type {number | null} */
let extremoIzquierdo = null;
/** @type {Color | null} */
let colorExtremoIzquierdo = null;
/** @type {number | null} */
let extremoDerecho = null;
/** @type {Color | null} */
let colorExtremoDerecho = null;

// Números que el jugador NO tiene: cada vez que el jugador
// tiene que robar, es porque no le sirve ningún extremo.
// La máquina en modo difícil usa esta pista.
/** @type {Set<number>} */
const numerosQueFaltanJugador = new Set();

/* ---------- Utilidades ---------- */

/**
 * @template T
 * @param {T[]} lista
 * @returns {T}
 */
function elementoAleatorio(lista) {
    return lista[Math.floor(Math.random() * lista.length)];
}

// Algoritmo de Fisher-Yates: baraja el array sin sesgos.
/**
 * @template T
 * @param {T[]} lista
 * @returns {T[]} La misma lista, barajada.
 */
function barajar(lista) {
    for (let i = lista.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [lista[i], lista[j]] = [lista[j], lista[i]];
    }

    return lista;
}

/**
 * @param {Ficha} ficha
 * @returns {boolean}
 */
function esDoble(ficha) {
    return ficha.numeroA === ficha.numeroB;
}

/**
 * @param {Ficha} ficha
 * @returns {number}
 */
function puntosFicha(ficha) {
    return ficha.numeroA + ficha.numeroB;
}

/* ---------- Creación y reparto ---------- */

// Colores de los 7 dobles: dos de cada color menos uno
// eliminado al azar, así el reparto siempre es 2-2-2-1.
/**
 * @returns {Color[]}
 */
function crearColoresDobles() {
    const lista = [];

    for (const color of colores) {
        lista.push(color, color);
    }

    lista.splice(Math.floor(Math.random() * lista.length), 1);

    return barajar(lista);
}

// Las 28 fichas del doble-seis. Los dobles son monocolor y
// las demás tienen dos colores distintos.
/**
 * @returns {Ficha[]}
 */
function crearFichas() {
    const coloresDobles = crearColoresDobles();
    const nuevas = [];

    for (let numeroA = 0; numeroA <= 6; numeroA++) {
        for (let numeroB = numeroA; numeroB <= 6; numeroB++) {
            let colorA;
            let colorB;

            if (numeroA === numeroB) {
                colorA = coloresDobles.pop();
                colorB = colorA;
            } else {
                colorA = elementoAleatorio(colores);
                colorB = elementoAleatorio(colores.filter(color => color !== colorA));
            }

            nuevas.push(new Ficha(numeroA, colorA, numeroB, colorB));
        }
    }

    return barajar(nuevas);
}

// Devuelve la ficha más alta de una mano según un criterio.
/**
 * @param {Ficha[]} mano
 * @param {(ficha: Ficha) => number} valor
 * @returns {Ficha | null}
 */
function fichaConMayor(mano, valor) {
    let mejor = null;

    for (const ficha of mano) {
        if (mejor === null || valor(ficha) > valor(mejor)) {
            mejor = ficha;
        }
    }

    return mejor;
}

// Decide quién empieza: el doble más alto; si nadie tiene
// dobles, la ficha con más puntos; si empatan, al azar.
/**
 * @returns {{ quien: Quien, ficha: Ficha }}
 */
function decidirQuienEmpieza() {
    const dobleJugador = fichaConMayor(fichasJugador.filter(esDoble), puntosFicha);
    const dobleMaquina = fichaConMayor(fichasMaquina.filter(esDoble), puntosFicha);

    const valorDobleJugador = dobleJugador ? dobleJugador.numeroA : -1;
    const valorDobleMaquina = dobleMaquina ? dobleMaquina.numeroA : -1;

    if (valorDobleJugador > valorDobleMaquina) {
        return { quien: "jugador", ficha: dobleJugador };
    }

    if (valorDobleMaquina > valorDobleJugador) {
        return { quien: "maquina", ficha: dobleMaquina };
    }

    const altaJugador = fichaConMayor(fichasJugador, puntosFicha);
    const altaMaquina = fichaConMayor(fichasMaquina, puntosFicha);

    const sumaJugador = puntosFicha(altaJugador);
    const sumaMaquina = puntosFicha(altaMaquina);

    if (
        sumaJugador > sumaMaquina ||
        (sumaJugador === sumaMaquina && Math.random() < 0.5)
    ) {
        return { quien: "jugador", ficha: altaJugador };
    }

    return { quien: "maquina", ficha: altaMaquina };
}

/**
 * @param {Ficha[]} mano
 * @param {Ficha} ficha
 */
function quitarDeMano(mano, ficha) {
    const indice = mano.indexOf(ficha);

    if (indice !== -1) {
        mano.splice(indice, 1);
    }
}

// Prepara una ronda nueva: crea y reparte las fichas,
// coloca la ficha inicial y decide de quién es el turno.
function iniciarRonda() {
    fichasJugador.length = 0;
    fichasMaquina.length = 0;
    fichasPozo.length = 0;
    tablero.length = 0;
    numerosQueFaltanJugador.clear();

    partidaTerminada = false;
    resultadoPartida = null;
    ultimoEfecto = null;
    jugadorHaRobado = false;
    maquinaHaRobado = false;
    ultimaFichaColocada = null;

    const mazo = crearFichas();

    fichasJugador.push(...mazo.splice(0, 7));
    fichasMaquina.push(...mazo.splice(0, 7));
    fichasPozo.push(...mazo);

    const inicio = decidirQuienEmpieza();

    quitarDeMano(manoDe(inicio.quien), inicio.ficha);

    tablero.push(inicio.ficha);

    extremoIzquierdo = inicio.ficha.numeroA;
    colorExtremoIzquierdo = inicio.ficha.colorA;
    extremoDerecho = inicio.ficha.numeroB;
    colorExtremoDerecho = inicio.ficha.colorB;

    // Quien pone la ficha inicial ya ha jugado: le toca al otro.
    turno = rivalDe(inicio.quien);

    guardarRonda();
}

/* ---------- Guardar la ronda a medias ---------- */

// La ronda en juego se guarda en localStorage después de cada
// acción. Si se recarga la página (o el móvil la cierra al cambiar
// de aplicación), se sigue justo donde se dejó.
const CLAVE_RONDA_GUARDADA = "domuno-ronda-en-juego";

// true si al cargar la página se ha recuperado una ronda a medias.
// Se decide al final de este archivo, con cargarRondaGuardada().
/** @type {boolean} */
let rondaRestaurada;

/**
 * @param {Ficha} ficha
 * @returns {FichaGuardada}
 */
function fichaATexto(ficha) {
    return [ficha.numeroA, ficha.colorA, ficha.numeroB, ficha.colorB];
}

/**
 * @param {FichaGuardada} datos
 * @returns {Ficha}
 */
function textoAFicha(datos) {
    return new Ficha(datos[0], datos[1], datos[2], datos[3]);
}

function guardarRonda() {
    try {
        // Una ronda terminada ya no hay que recuperarla.
        if (partidaTerminada) {
            localStorage.removeItem(CLAVE_RONDA_GUARDADA);
            return;
        }

        localStorage.setItem(
            CLAVE_RONDA_GUARDADA,
            JSON.stringify({
                jugador: fichasJugador.map(fichaATexto),
                maquina: fichasMaquina.map(fichaATexto),
                pozo: fichasPozo.map(fichaATexto),
                tablero: tablero.map(fichaATexto),
                turno: turno,
                modo: modoJuego,
                jugadorHaRobado: jugadorHaRobado,
                maquinaHaRobado: maquinaHaRobado,
                ultimaFicha: tablero.indexOf(ultimaFichaColocada),
                numerosQueFaltan: [...numerosQueFaltanJugador]
            })
        );
    } catch (error) {
        // Sin almacenamiento la ronda simplemente no se guarda.
    }
}

function borrarRondaGuardada() {
    try {
        localStorage.removeItem(CLAVE_RONDA_GUARDADA);
    } catch (error) {
        // Nada que borrar.
    }
}

// Comprueba que lo guardado es una ronda válida antes de usarlo,
// por si el dato está corrupto o es de una versión anterior.
/**
 * @param {any} datos Lo leído de localStorage (puede ser cualquier cosa).
 * @returns {boolean}
 */
function rondaGuardadaEsValida(datos) {
    if (!datos || !["jugador", "maquina"].includes(datos.turno)) {
        return false;
    }

    // Una ronda de otro modo de juego no sirve (las guardadas
    // antes de existir el modo "dos" eran contra la máquina).
    if ((datos.modo || "maquina") !== modoJuego) {
        return false;
    }

    const listas = [datos.jugador, datos.maquina, datos.pozo, datos.tablero];

    if (!listas.every(Array.isArray) || datos.tablero.length === 0) {
        return false;
    }

    const todas = listas.flat();

    const fichasCorrectas = todas.every(
        f =>
            Array.isArray(f) &&
            Number.isInteger(f[0]) &&
            f[0] >= 0 &&
            f[0] <= 6 &&
            Number.isInteger(f[2]) &&
            f[2] >= 0 &&
            f[2] <= 6 &&
            colores.includes(f[1]) &&
            colores.includes(f[3])
    );

    if (!fichasCorrectas || todas.length !== 28) {
        return false;
    }

    const distintas = new Set(
        todas.map(f => Math.min(f[0], f[2]) + "-" + Math.max(f[0], f[2]))
    );

    // Las 28 fichas, sin repetir, y una cadena que encaja.
    return (
        distintas.size === 28 &&
        datos.tablero.every((f, i) => i === 0 || datos.tablero[i - 1][2] === f[0])
    );
}

// Recupera la ronda guardada. Devuelve true si lo ha conseguido.
/**
 * @returns {boolean}
 */
function cargarRondaGuardada() {
    let datos;

    try {
        datos = JSON.parse(localStorage.getItem(CLAVE_RONDA_GUARDADA));
    } catch (error) {
        return false;
    }

    if (!rondaGuardadaEsValida(datos)) {
        borrarRondaGuardada();
        return false;
    }

    fichasJugador.length = 0;
    fichasMaquina.length = 0;
    fichasPozo.length = 0;
    tablero.length = 0;
    numerosQueFaltanJugador.clear();

    fichasJugador.push(...datos.jugador.map(textoAFicha));
    fichasMaquina.push(...datos.maquina.map(textoAFicha));
    fichasPozo.push(...datos.pozo.map(textoAFicha));
    tablero.push(...datos.tablero.map(textoAFicha));

    if (Array.isArray(datos.numerosQueFaltan)) {
        datos.numerosQueFaltan.forEach(n => numerosQueFaltanJugador.add(n));
    }

    const primera = tablero[0];
    const ultima = tablero[tablero.length - 1];

    extremoIzquierdo = primera.numeroA;
    colorExtremoIzquierdo = primera.colorA;
    extremoDerecho = ultima.numeroB;
    colorExtremoDerecho = ultima.colorB;

    turno = datos.turno;
    jugadorHaRobado = Boolean(datos.jugadorHaRobado);
    // Contra la máquina, su robo se decide dentro de su turno.
    maquinaHaRobado = modoJuego === "dos" && Boolean(datos.maquinaHaRobado);
    partidaTerminada = false;
    resultadoPartida = null;
    ultimoEfecto = null;
    ultimaFichaColocada = tablero[datos.ultimaFicha] || null;

    return true;
}

/* ---------- Modo de juego ---------- */

// "maquina": una persona contra la máquina.
// "dos": dos personas en el mismo dispositivo, por turnos.
// Internamente los dos lados se siguen llamando "jugador" y
// "maquina"; en modo "dos" el lado "maquina" es el Jugador 2.
const CLAVE_MODO = "domuno-modo";
/** @type {ModoJuego[]} */
const MODOS = ["maquina", "dos"];

/** @type {ModoJuego} */
let modoJuego = "maquina";

/**
 * Comprueba que un texto (por ejemplo, leído de localStorage) es
 * un modo de juego válido. Después del if, TypeScript ya sabe que
 * es un ModoJuego.
 * @param {string | null} valor
 * @returns {valor is ModoJuego}
 */
function esModoValido(valor) {
    return /** @type {string[]} */ (MODOS).includes(valor);
}

try {
    const modoGuardado = localStorage.getItem(CLAVE_MODO);

    if (esModoValido(modoGuardado)) {
        modoJuego = modoGuardado;
    }
} catch (error) {
    // Sin almacenamiento se juega contra la máquina.
}

/**
 * @param {string} nuevoModo
 */
function cambiarModo(nuevoModo) {
    if (!esModoValido(nuevoModo)) {
        return;
    }

    modoJuego = nuevoModo;

    try {
        localStorage.setItem(CLAVE_MODO, nuevoModo);
    } catch (error) {
        // No pasa nada si no se puede guardar.
    }
}

// ¿Este lado lo maneja una persona?
/**
 * @param {Quien} quien
 * @returns {boolean}
 */
function esHumano(quien) {
    return quien === "jugador" || modoJuego === "dos";
}

/**
 * @param {Quien} quien
 * @returns {Quien}
 */
function rivalDe(quien) {
    return quien === "jugador" ? "maquina" : "jugador";
}

/**
 * @param {Quien} quien
 * @returns {Ficha[]}
 */
function manoDe(quien) {
    return quien === "jugador" ? fichasJugador : fichasMaquina;
}

/**
 * @param {Quien} quien
 * @returns {boolean}
 */
function haRobadoEsteTurno(quien) {
    return quien === "jugador" ? jugadorHaRobado : maquinaHaRobado;
}

/**
 * @param {Quien} quien
 * @param {boolean} valor
 */
function marcarRobo(quien, valor) {
    if (quien === "jugador") {
        jugadorHaRobado = valor;
    } else {
        maquinaHaRobado = valor;
    }
}

/* ---------- Dificultad ---------- */

// "facil", "normal" o "dificil". Se guarda en localStorage
// para recordarla entre partidas.
const CLAVE_DIFICULTAD = "domuno-dificultad";
/** @type {Dificultad[]} */
const DIFICULTADES = ["facil", "normal", "dificil"];

/** @type {Dificultad} */
let dificultad = "normal";

/**
 * Comprueba que un texto es una dificultad válida.
 * @param {string | null} valor
 * @returns {valor is Dificultad}
 */
function esDificultadValida(valor) {
    return /** @type {string[]} */ (DIFICULTADES).includes(valor);
}

try {
    const dificultadGuardada = localStorage.getItem(CLAVE_DIFICULTAD);

    if (esDificultadValida(dificultadGuardada)) {
        dificultad = dificultadGuardada;
    }
} catch (error) {
    // Si el navegador bloquea localStorage, se queda en "normal".
}

/**
 * @param {string} nuevaDificultad
 */
function cambiarDificultad(nuevaDificultad) {
    if (!esDificultadValida(nuevaDificultad)) {
        return;
    }

    dificultad = nuevaDificultad;

    try {
        localStorage.setItem(CLAVE_DIFICULTAD, nuevaDificultad);
    } catch (error) {
        // No pasa nada si no se puede guardar.
    }
}

/* ---------- Reglas básicas ---------- */

/**
 * @param {Ficha} ficha
 * @returns {boolean}
 */
function puedeJugarIzquierda(ficha) {
    return ficha.numeroA === extremoIzquierdo || ficha.numeroB === extremoIzquierdo;
}

/**
 * @param {Ficha} ficha
 * @returns {boolean}
 */
function puedeJugarDerecha(ficha) {
    return ficha.numeroA === extremoDerecho || ficha.numeroB === extremoDerecho;
}

/**
 * @param {Ficha} ficha
 * @returns {boolean}
 */
function esJugable(ficha) {
    return puedeJugarIzquierda(ficha) || puedeJugarDerecha(ficha);
}

/**
 * @param {Ficha[]} mano
 * @returns {Ficha[]}
 */
function obtenerFichasJugables(mano) {
    return mano.filter(esJugable);
}

/**
 * @param {Ficha} ficha
 */
function girarFicha(ficha) {
    [ficha.numeroA, ficha.numeroB] = [ficha.numeroB, ficha.numeroA];
    [ficha.colorA, ficha.colorB] = [ficha.colorB, ficha.colorA];
}

// Coloca la ficha a la derecha (girándola si hace falta).
// Devuelve true si también coincide el color.
/**
 * @param {Ficha} ficha
 * @returns {boolean} true si también coincide el color.
 */
function jugarFichaDerecha(ficha) {
    if (ficha.numeroA !== extremoDerecho) {
        girarFicha(ficha);
    }

    const coincideColor = ficha.colorA === colorExtremoDerecho;

    tablero.push(ficha);
    ultimaFichaColocada = ficha;

    extremoDerecho = ficha.numeroB;
    colorExtremoDerecho = ficha.colorB;

    return coincideColor;
}

// Coloca la ficha a la izquierda (girándola si hace falta).
// Devuelve true si también coincide el color.
/**
 * @param {Ficha} ficha
 * @returns {boolean} true si también coincide el color.
 */
function jugarFichaIzquierda(ficha) {
    if (ficha.numeroB !== extremoIzquierdo) {
        girarFicha(ficha);
    }

    const coincideColor = ficha.colorB === colorExtremoIzquierdo;

    tablero.unshift(ficha);
    ultimaFichaColocada = ficha;

    extremoIzquierdo = ficha.numeroA;
    colorExtremoIzquierdo = ficha.colorA;

    return coincideColor;
}

/**
 * @param {Ficha} ficha
 * @param {Extremo} lado
 * @returns {boolean} true si también coincide el color.
 */
function jugarEnLado(ficha, lado) {
    return lado === "izquierda" ? jugarFichaIzquierda(ficha) : jugarFichaDerecha(ficha);
}

/**
 * @param {Ficha[]} mano
 * @returns {Ficha | null} La ficha robada, o null si el pozo está vacío.
 */
function robarFicha(mano) {
    if (fichasPozo.length === 0) {
        return null;
    }

    const fichaRobada = fichasPozo.pop();
    mano.push(fichaRobada);

    return fichaRobada;
}

// Efectos de color: número + color bloquea al rival y,
// si además es un doble, el rival roba hasta 2 fichas.
/**
 * @param {Ficha} ficha
 * @param {Quien} quienJuega
 * @param {boolean} coincideColor
 */
function aplicarEfectoColor(ficha, quienJuega, coincideColor) {
    ultimoEfecto = null;

    if (!coincideColor) {
        return;
    }

    if (!esDoble(ficha)) {
        ultimoEfecto = { tipo: "bloqueo", jugador: quienJuega };
        return;
    }

    const manoRival = manoDe(rivalDe(quienJuega));

    let cantidadRobada = 0;

    while (cantidadRobada < 2 && robarFicha(manoRival) !== null) {
        cantidadRobada++;
    }

    ultimoEfecto = {
        tipo: "bloqueo-roba2",
        jugador: quienJuega,
        cantidad: cantidadRobada
    };
}

// Termina una jugada ya colocada: comprueba el final de la
// ronda, aplica el efecto de color y decide el siguiente turno.
/**
 * @param {Ficha} ficha
 * @param {Quien} quienJuega
 * @param {boolean} coincideColor
 */
function terminarJugada(ficha, quienJuega, coincideColor) {
    if (comprobarFinPartida() !== null) {
        return;
    }

    aplicarEfectoColor(ficha, quienJuega, coincideColor);

    // Con efecto, el rival pierde el turno y repite quien jugó.
    turno = ultimoEfecto !== null ? quienJuega : rivalDe(quienJuega);

    // Si el efecto ha dejado la ronda sin salida (pozo vacío
    // y nadie puede jugar), se termina aquí mismo.
    comprobarFinPartida();
}

/* ---------- Acciones de una persona ---------- */

// "quien" es el lado que juega: "jugador" o "maquina" (este
// último solo lo maneja una persona en el modo de dos jugadores).

/**
 * @param {Quien} quien
 * @param {Ficha} ficha
 * @param {Extremo} lado
 * @returns {boolean} false si la jugada no está permitida.
 */
function jugarFicha(quien, ficha, lado) {
    if (turno !== quien || !esHumano(quien) || partidaTerminada) {
        return false;
    }

    const mano = manoDe(quien);

    if (!mano.includes(ficha)) {
        return false;
    }

    const encaja =
        (lado === "izquierda" && puedeJugarIzquierda(ficha)) ||
        (lado === "derecha" && puedeJugarDerecha(ficha));

    if (!encaja) {
        return false;
    }

    ultimoEfecto = null;

    const coincideColor = jugarEnLado(ficha, lado);

    quitarDeMano(mano, ficha);
    marcarRobo(quien, false);

    terminarJugada(ficha, quien, coincideColor);
    guardarRonda();

    return true;
}

/**
 * @param {Quien} quien
 * @returns {boolean} false si ahora no se puede robar.
 */
function robarFichaDe(quien) {
    ultimoEfecto = null;

    const mano = manoDe(quien);

    if (
        turno !== quien ||
        !esHumano(quien) ||
        partidaTerminada ||
        haRobadoEsteTurno(quien) ||
        obtenerFichasJugables(mano).length > 0 ||
        fichasPozo.length === 0
    ) {
        return false;
    }

    // Si el jugador roba es porque no tiene ningún número
    // de los extremos. Lo apuntamos para la máquina difícil.
    if (quien === "jugador") {
        numerosQueFaltanJugador.add(extremoIzquierdo);
        numerosQueFaltanJugador.add(extremoDerecho);
    }

    robarFicha(mano);
    marcarRobo(quien, true);
    guardarRonda();

    return true;
}

// Se puede pasar después de robar (como en UNO: aunque la ficha
// robada encaje, uno puede guardársela) o, sin haber robado,
// solo si no hay jugada y el pozo está vacío. Teniendo jugada
// desde el principio del turno no se puede pasar.
/**
 * @param {Quien} quien
 * @returns {boolean}
 */
function puedePasar(quien) {
    if (haRobadoEsteTurno(quien)) {
        return true;
    }

    return fichasPozo.length === 0 && obtenerFichasJugables(manoDe(quien)).length === 0;
}

// La ficha robada es siempre la última de la mano. Solo hay una
// (se roba una por turno) y es la única que puede encajar: antes
// de robar no había jugada y los extremos no han cambiado.
/**
 * @param {Quien} quien
 * @returns {Ficha | null}
 */
function fichaRobadaDe(quien) {
    const mano = manoDe(quien);

    return haRobadoEsteTurno(quien) && mano.length > 0 ? mano[mano.length - 1] : null;
}

/**
 * @param {Quien} quien
 * @returns {boolean} false si ahora no se puede pasar.
 */
function pasarTurnoDe(quien) {
    ultimoEfecto = null;

    if (turno !== quien || !esHumano(quien) || partidaTerminada || !puedePasar(quien)) {
        return false;
    }

    if (comprobarFinPartida() === null) {
        marcarRobo(quien, false);
        turno = rivalDe(quien);
    }

    guardarRonda();

    return true;
}

// Atajos para el lado "jugador" (los usan las pruebas).
/**
 * @param {Ficha} ficha
 * @param {Extremo} lado
 * @returns {boolean}
 */
function jugarFichaJugador(ficha, lado) {
    return jugarFicha("jugador", ficha, lado);
}

/**
 * @returns {boolean}
 */
function robarFichaJugador() {
    return robarFichaDe("jugador");
}

/**
 * @returns {boolean}
 */
function pasarTurnoJugador() {
    return pasarTurnoDe("jugador");
}

/* ---------- La máquina ---------- */

// Número de la ficha que queda en contacto con el extremo.
/**
 * @param {Ficha} ficha
 * @param {Extremo} lado
 * @returns {Color}
 */
function colorDeConexion(ficha, lado) {
    if (lado === "izquierda") {
        return ficha.numeroB === extremoIzquierdo ? ficha.colorB : ficha.colorA;
    }

    return ficha.numeroA === extremoDerecho ? ficha.colorA : ficha.colorB;
}

// Calcula qué número quedaría en el extremo donde se juega.
/**
 * @param {Ficha} ficha
 * @param {Extremo} lado
 * @returns {number}
 */
function extremoResultante(ficha, lado) {
    if (lado === "izquierda") {
        return ficha.numeroB === extremoIzquierdo ? ficha.numeroA : ficha.numeroB;
    }

    return ficha.numeroA === extremoDerecho ? ficha.numeroB : ficha.numeroA;
}

/**
 * @param {Ficha} ficha
 * @param {Extremo} lado
 * @returns {number} Cuanto más alto, mejor jugada.
 */
function valorarJugadaMaquina(ficha, lado) {
    const colorExtremo =
        lado === "izquierda" ? colorExtremoIzquierdo : colorExtremoDerecho;

    const coincideColor = colorDeConexion(ficha, lado) === colorExtremo;

    // Base: quitarse fichas con muchos puntos.
    let puntuacion = puntosFicha(ficha);

    if (coincideColor && esDoble(ficha)) {
        puntuacion += 100;
    } else if (coincideColor) {
        puntuacion += 50;
    }

    if (dificultad === "dificil") {
        puntuacion += valorarEstrategiaDificil(ficha, lado);
    }

    return puntuacion;
}

// Modo difícil: además de la puntuación normal, la máquina
// intenta dejar extremos que el jugador no tiene y quedarse
// con fichas que pueda seguir jugando después.
/**
 * @param {Ficha} ficha
 * @param {Extremo} lado
 * @returns {number}
 */
function valorarEstrategiaDificil(ficha, lado) {
    const nuevoExtremo = extremoResultante(ficha, lado);

    let extra = 0;

    // Dejar un número que el jugador no tiene: muy bueno.
    if (numerosQueFaltanJugador.has(nuevoExtremo)) {
        extra += 12;
    }

    // +3 por cada ficha que le quedaría y encaja en el nuevo extremo.
    for (const otraFicha of fichasMaquina) {
        if (
            otraFicha !== ficha &&
            (otraFicha.numeroA === nuevoExtremo || otraFicha.numeroB === nuevoExtremo)
        ) {
            extra += 3;
        }
    }

    return extra;
}

/**
 * @param {Ficha[]} jugables
 * @returns {Jugada[]}
 */
function listarJugadasPosibles(jugables) {
    const posibles = [];

    for (const ficha of jugables) {
        if (puedeJugarIzquierda(ficha)) {
            posibles.push({ ficha: ficha, lado: "izquierda" });
        }

        // Un doble o una ficha que encaja igual en los dos
        // lados no necesita contarse dos veces.
        if (
            puedeJugarDerecha(ficha) &&
            !(extremoIzquierdo === extremoDerecho && puedeJugarIzquierda(ficha))
        ) {
            posibles.push({ ficha: ficha, lado: "derecha" });
        }
    }

    return posibles;
}

/**
 * @param {Ficha[]} jugables
 * @returns {Jugada | null}
 */
function elegirMejorJugadaMaquina(jugables) {
    const posibles = listarJugadasPosibles(jugables);

    if (posibles.length === 0) {
        return null;
    }

    // Modo fácil: una jugada válida al azar.
    if (dificultad === "facil") {
        return elementoAleatorio(posibles);
    }

    // Normal y difícil: la mejor puntuación; si hay empate,
    // una de las mejores al azar.
    let mejorPuntuacion = -Infinity;
    let mejores = [];

    for (const jugada of posibles) {
        const puntuacion = valorarJugadaMaquina(jugada.ficha, jugada.lado);

        if (puntuacion > mejorPuntuacion) {
            mejorPuntuacion = puntuacion;
            mejores = [jugada];
        } else if (puntuacion === mejorPuntuacion) {
            mejores.push(jugada);
        }
    }

    return elementoAleatorio(mejores);
}

// ¿Jugar esta ficha ahora mismo daría un efecto de color?
/**
 * @param {Ficha} ficha
 * @returns {boolean}
 */
function daEfectoAhora(ficha) {
    return (
        (puedeJugarIzquierda(ficha) &&
            colorDeConexion(ficha, "izquierda") === colorExtremoIzquierdo) ||
        (puedeJugarDerecha(ficha) &&
            colorDeConexion(ficha, "derecha") === colorExtremoDerecho)
    );
}

// Modo difícil: tras robar una ficha que encaja, la máquina puede
// guardársela y pasar (la misma opción que tiene el jugador).
// Lo hace si jugarla ahora no da efecto y guardarla sale barato:
// un doble (por si luego da un bloqueo +2) o una ficha de pocos
// puntos. Cerca del final no se arriesga.
/**
 * @param {Ficha} ficha
 * @returns {boolean}
 */
function maquinaSeGuardaLaRobada(ficha) {
    if (dificultad !== "dificil" || daEfectoAhora(ficha)) {
        return false;
    }

    if (fichasMaquina.length <= 3 || fichasJugador.length <= 3) {
        return false;
    }

    return esDoble(ficha) || puntosFicha(ficha) <= 4;
}

// La máquina juega su turno completo. Deja en maquinaHaRobado
// si ha tenido que robar, para que la interfaz lo cuente.
/**
 * @returns {boolean}
 */
function jugarTurnoMaquina() {
    if (turno !== "maquina" || esHumano("maquina") || partidaTerminada) {
        return false;
    }

    ultimoEfecto = null;
    maquinaHaRobado = false;

    let jugables = obtenerFichasJugables(fichasMaquina);

    // Sin jugadas: roba una sola ficha, igual que el jugador.
    if (jugables.length === 0 && fichasPozo.length > 0) {
        const robada = robarFicha(fichasMaquina);
        maquinaHaRobado = true;
        jugables = obtenerFichasJugables(fichasMaquina);

        if (jugables.length > 0 && maquinaSeGuardaLaRobada(robada)) {
            jugables = [];
        }
    }

    if (jugables.length === 0) {
        if (comprobarFinPartida() === null) {
            turno = "jugador";
        }

        guardarRonda();

        return true;
    }

    const jugada = elegirMejorJugadaMaquina(jugables);
    const coincideColor = jugarEnLado(jugada.ficha, jugada.lado);

    quitarDeMano(fichasMaquina, jugada.ficha);

    terminarJugada(jugada.ficha, "maquina", coincideColor);
    guardarRonda();

    return true;
}

/* ---------- Final de la ronda ---------- */

/**
 * @param {Ficha[]} mano
 * @returns {number}
 */
function calcularPuntos(mano) {
    return mano.reduce((total, ficha) => total + puntosFicha(ficha), 0);
}

/**
 * @returns {Resultado}
 */
function decidirGanadorPorBloqueo() {
    const puntosJugador = calcularPuntos(fichasJugador);
    const puntosMaquina = calcularPuntos(fichasMaquina);

    if (puntosJugador < puntosMaquina) {
        return "jugador";
    }

    if (puntosMaquina < puntosJugador) {
        return "maquina";
    }

    return "empate";
}

// Bloqueada: pozo vacío y nadie puede jugar.
/**
 * @returns {boolean}
 */
function partidaBloqueada() {
    return (
        fichasPozo.length === 0 &&
        obtenerFichasJugables(fichasJugador).length === 0 &&
        obtenerFichasJugables(fichasMaquina).length === 0
    );
}

// Devuelve "jugador", "maquina" o "empate" si la ronda
// ha terminado, o null si sigue.
/**
 * @returns {Resultado | null} El resultado, o null si la ronda sigue.
 */
function comprobarFinPartida() {
    if (partidaTerminada) {
        return resultadoPartida;
    }

    if (fichasJugador.length === 0) {
        resultadoPartida = "jugador";
    } else if (fichasMaquina.length === 0) {
        resultadoPartida = "maquina";
    } else if (partidaBloqueada()) {
        resultadoPartida = decidirGanadorPorBloqueo();
    } else {
        return null;
    }

    partidaTerminada = true;

    return resultadoPartida;
}

// Puntos que gana el ganador de la ronda: la suma de las
// fichas que le quedan al perdedor (como en el dominó clásico).
/**
 * @returns {number}
 */
function puntosGanadosEnRonda() {
    if (resultadoPartida === "jugador") {
        return calcularPuntos(fichasMaquina);
    }

    if (resultadoPartida === "maquina") {
        return calcularPuntos(fichasJugador);
    }

    return 0;
}

// Al cargar: se sigue la ronda guardada o se reparte una nueva.
rondaRestaurada = cargarRondaGuardada();

if (!rondaRestaurada) {
    iniciarRonda();
}
