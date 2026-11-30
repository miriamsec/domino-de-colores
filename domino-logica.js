/*
   LÓGICA DEL JUEGO
   Fichas, reparto, reglas, turnos, máquina y final de la ronda.
   No toca el HTML: de eso se encarga domino-interfaz.js.
*/

class Ficha {
    constructor(numeroA, colorA, numeroB, colorB) {
        this.numeroA = numeroA;
        this.colorA = colorA;
        this.numeroB = numeroB;
        this.colorB = colorB;
    }
}

const colores = ["red", "yellow", "blue", "green"];

// Estado de la ronda. Los arrays son const y se vacían con
// .length = 0 para que los demás archivos siempre vean los mismos.
const fichasJugador = [];
const fichasMaquina = [];
const fichasPozo = [];
const tablero = [];

let turno = null;
let partidaTerminada = false;
let resultadoPartida = null;
let ultimoEfecto = null;

let jugadorHaRobado = false;
let maquinaHaRobado = false;

// Última ficha que se ha puesto en el tablero (de quien sea).
// La interfaz la usa para animarla en el lado correcto.
let ultimaFichaColocada = null;

let extremoIzquierdo = null;
let colorExtremoIzquierdo = null;
let extremoDerecho = null;
let colorExtremoDerecho = null;

// Números que el jugador NO tiene: cada vez que el jugador
// tiene que robar, es porque no le sirve ningún extremo.
// La máquina en modo difícil usa esta pista.
const numerosQueFaltanJugador = new Set();


/* ---------- Utilidades ---------- */

function elementoAleatorio(lista) {
    return lista[Math.floor(Math.random() * lista.length)];
}

// Algoritmo de Fisher-Yates: baraja el array sin sesgos.
function barajar(lista) {
    for (let i = lista.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [lista[i], lista[j]] = [lista[j], lista[i]];
    }

    return lista;
}

function esDoble(ficha) {
    return ficha.numeroA === ficha.numeroB;
}

function puntosFicha(ficha) {
    return ficha.numeroA + ficha.numeroB;
}


/* ---------- Creación y reparto ---------- */

// Colores de los 7 dobles: dos de cada color menos uno
// eliminado al azar, así el reparto siempre es 2-2-2-1.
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
                colorB = elementoAleatorio(
                    colores.filter(color => color !== colorA)
                );
            }

            nuevas.push(new Ficha(numeroA, colorA, numeroB, colorB));
        }
    }

    return barajar(nuevas);
}

// Devuelve la ficha más alta de una mano según un criterio.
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

    quitarDeMano(
        inicio.quien === "jugador" ? fichasJugador : fichasMaquina,
        inicio.ficha
    );

    tablero.push(inicio.ficha);

    extremoIzquierdo = inicio.ficha.numeroA;
    colorExtremoIzquierdo = inicio.ficha.colorA;
    extremoDerecho = inicio.ficha.numeroB;
    colorExtremoDerecho = inicio.ficha.colorB;

    // Quien pone la ficha inicial ya ha jugado: le toca al otro.
    turno = inicio.quien === "jugador" ? "maquina" : "jugador";
}


/* ---------- Dificultad ---------- */

// "facil", "normal" o "dificil". Se guarda en localStorage
// para recordarla entre partidas.
const CLAVE_DIFICULTAD = "domuno-dificultad";
const DIFICULTADES = ["facil", "normal", "dificil"];

let dificultad = "normal";

try {
    const dificultadGuardada = localStorage.getItem(CLAVE_DIFICULTAD);

    if (DIFICULTADES.includes(dificultadGuardada)) {
        dificultad = dificultadGuardada;
    }
} catch (error) {
    // Si el navegador bloquea localStorage, se queda en "normal".
}

function cambiarDificultad(nuevaDificultad) {
    if (!DIFICULTADES.includes(nuevaDificultad)) {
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

function puedeJugarIzquierda(ficha) {
    return (
        ficha.numeroA === extremoIzquierdo ||
        ficha.numeroB === extremoIzquierdo
    );
}

function puedeJugarDerecha(ficha) {
    return (
        ficha.numeroA === extremoDerecho ||
        ficha.numeroB === extremoDerecho
    );
}

function esJugable(ficha) {
    return puedeJugarIzquierda(ficha) || puedeJugarDerecha(ficha);
}

function obtenerFichasJugables(mano) {
    return mano.filter(esJugable);
}

function girarFicha(ficha) {
    [ficha.numeroA, ficha.numeroB] = [ficha.numeroB, ficha.numeroA];
    [ficha.colorA, ficha.colorB] = [ficha.colorB, ficha.colorA];
}

// Coloca la ficha a la derecha (girándola si hace falta).
// Devuelve true si también coincide el color.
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

function jugarEnLado(ficha, lado) {
    return lado === "izquierda"
        ? jugarFichaIzquierda(ficha)
        : jugarFichaDerecha(ficha);
}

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
function aplicarEfectoColor(ficha, quienJuega, coincideColor) {
    ultimoEfecto = null;

    if (!coincideColor) {
        return;
    }

    if (!esDoble(ficha)) {
        ultimoEfecto = { tipo: "bloqueo", jugador: quienJuega };
        return;
    }

    const manoRival =
        quienJuega === "jugador" ? fichasMaquina : fichasJugador;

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
function terminarJugada(ficha, quienJuega, coincideColor) {
    if (comprobarFinPartida() !== null) {
        return;
    }

    aplicarEfectoColor(ficha, quienJuega, coincideColor);

    const rival = quienJuega === "jugador" ? "maquina" : "jugador";

    // Con efecto, el rival pierde el turno y repite quien jugó.
    turno = ultimoEfecto !== null ? quienJuega : rival;

    // Si el efecto ha dejado la ronda sin salida (pozo vacío
    // y nadie puede jugar), se termina aquí mismo.
    comprobarFinPartida();
}


/* ---------- Acciones del jugador ---------- */

function jugarFichaJugador(ficha, lado) {
    if (turno !== "jugador" || partidaTerminada) {
        return false;
    }

    if (!fichasJugador.includes(ficha)) {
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

    quitarDeMano(fichasJugador, ficha);
    jugadorHaRobado = false;

    terminarJugada(ficha, "jugador", coincideColor);

    return true;
}

function robarFichaJugador() {
    ultimoEfecto = null;

    if (
        turno !== "jugador" ||
        partidaTerminada ||
        jugadorHaRobado ||
        obtenerFichasJugables(fichasJugador).length > 0 ||
        fichasPozo.length === 0
    ) {
        return false;
    }

    // Si el jugador roba es porque no tiene ningún número
    // de los extremos. Lo apuntamos para la máquina difícil.
    numerosQueFaltanJugador.add(extremoIzquierdo);
    numerosQueFaltanJugador.add(extremoDerecho);

    robarFicha(fichasJugador);
    jugadorHaRobado = true;

    return true;
}

function pasarTurnoJugador() {
    ultimoEfecto = null;

    if (
        turno !== "jugador" ||
        partidaTerminada ||
        obtenerFichasJugables(fichasJugador).length > 0 ||
        (fichasPozo.length > 0 && !jugadorHaRobado)
    ) {
        return false;
    }

    if (comprobarFinPartida() !== null) {
        return true;
    }

    jugadorHaRobado = false;
    turno = "maquina";

    return true;
}


/* ---------- La máquina ---------- */

// Número de la ficha que queda en contacto con el extremo.
function colorDeConexion(ficha, lado) {
    if (lado === "izquierda") {
        return ficha.numeroB === extremoIzquierdo ? ficha.colorB : ficha.colorA;
    }

    return ficha.numeroA === extremoDerecho ? ficha.colorA : ficha.colorB;
}

// Calcula qué número quedaría en el extremo donde se juega.
function extremoResultante(ficha, lado) {
    if (lado === "izquierda") {
        return ficha.numeroB === extremoIzquierdo
            ? ficha.numeroA
            : ficha.numeroB;
    }

    return ficha.numeroA === extremoDerecho
        ? ficha.numeroB
        : ficha.numeroA;
}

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
            (otraFicha.numeroA === nuevoExtremo ||
                otraFicha.numeroB === nuevoExtremo)
        ) {
            extra += 3;
        }
    }

    return extra;
}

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

// La máquina juega su turno completo. Deja en maquinaHaRobado
// si ha tenido que robar, para que la interfaz lo cuente.
function jugarTurnoMaquina() {
    if (turno !== "maquina" || partidaTerminada) {
        return false;
    }

    ultimoEfecto = null;
    maquinaHaRobado = false;

    let jugables = obtenerFichasJugables(fichasMaquina);

    // Sin jugadas: roba una sola ficha, igual que el jugador.
    if (jugables.length === 0 && fichasPozo.length > 0) {
        robarFicha(fichasMaquina);
        maquinaHaRobado = true;
        jugables = obtenerFichasJugables(fichasMaquina);
    }

    if (jugables.length === 0) {
        if (comprobarFinPartida() === null) {
            turno = "jugador";
        }

        return true;
    }

    const jugada = elegirMejorJugadaMaquina(jugables);
    const coincideColor = jugarEnLado(jugada.ficha, jugada.lado);

    quitarDeMano(fichasMaquina, jugada.ficha);

    terminarJugada(jugada.ficha, "maquina", coincideColor);

    return true;
}


/* ---------- Final de la ronda ---------- */

function calcularPuntos(mano) {
    return mano.reduce((total, ficha) => total + puntosFicha(ficha), 0);
}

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
function partidaBloqueada() {
    return (
        fichasPozo.length === 0 &&
        obtenerFichasJugables(fichasJugador).length === 0 &&
        obtenerFichasJugables(fichasMaquina).length === 0
    );
}

// Devuelve "jugador", "maquina" o "empate" si la ronda
// ha terminado, o null si sigue.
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
function puntosGanadosEnRonda() {
    if (resultadoPartida === "jugador") {
        return calcularPuntos(fichasMaquina);
    }

    if (resultadoPartida === "maquina") {
        return calcularPuntos(fichasJugador);
    }

    return 0;
}

iniciarRonda();
