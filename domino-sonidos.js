/*
   SONIDOS
   Todos los sonidos se generan con la Web Audio API del navegador,
   así que no hace falta ningún archivo de audio.
*/

const CLAVE_SONIDO = "domuno-sonido";

let sonidoActivado = true;

try {
    sonidoActivado = localStorage.getItem(CLAVE_SONIDO) !== "off";
} catch (error) {
    // Si no se puede leer localStorage, el sonido queda activado.
}

let contextoAudio = null;

// El navegador solo deja crear el audio después de que el usuario
// haya tocado algo, por eso se crea la primera vez que se necesita.
function obtenerContextoAudio() {
    if (!sonidoActivado) {
        return null;
    }

    // Safari antiguo usa el nombre webkitAudioContext (no está en los tipos).
    const ClaseAudio =
        window.AudioContext || /** @type {any} */ (window).webkitAudioContext;

    if (!ClaseAudio) {
        return null;
    }

    if (contextoAudio === null) {
        contextoAudio = new ClaseAudio();
    }

    if (contextoAudio.state === "suspended") {
        contextoAudio.resume();
    }

    return contextoAudio;
}

// Toca una nota corta.
// frecuencia: en Hz · inicio: segundos desde ahora · duracion: segundos
/**
 * @param {number} frecuencia En Hz.
 * @param {number} inicio Segundos desde ahora.
 * @param {number} duracion En segundos.
 * @param {OscillatorType} [tipo]
 * @param {number} [volumen]
 */
function tocarNota(frecuencia, inicio, duracion, tipo, volumen) {
    const audio = obtenerContextoAudio();

    if (audio === null) {
        return;
    }

    const oscilador = audio.createOscillator();
    const ganancia = audio.createGain();

    const momento = audio.currentTime + inicio;

    oscilador.type = tipo || "sine";
    oscilador.frequency.setValueAtTime(frecuencia, momento);

    // Sube rápido y se apaga poco a poco para que no "chasquee".
    ganancia.gain.setValueAtTime(0.0001, momento);
    ganancia.gain.exponentialRampToValueAtTime(volumen || 0.2, momento + 0.01);
    ganancia.gain.exponentialRampToValueAtTime(0.0001, momento + duracion);

    oscilador.connect(ganancia);
    ganancia.connect(audio.destination);

    oscilador.start(momento);
    oscilador.stop(momento + duracion + 0.05);
}

// Golpe seco de ficha contra la mesa.
function sonidoColocar() {
    tocarNota(180, 0, 0.09, "triangle", 0.35);
    tocarNota(90, 0, 0.12, "sine", 0.3);
}

// Ficha que se desliza del pozo a la mano.
function sonidoRobar() {
    tocarNota(520, 0, 0.08, "sine", 0.12);
    tocarNota(390, 0.06, 0.1, "sine", 0.12);
}

// Combo de número + color: arpegio hacia arriba.
function sonidoCombo() {
    tocarNota(523, 0, 0.12, "square", 0.08);
    tocarNota(659, 0.08, 0.12, "square", 0.08);
    tocarNota(784, 0.16, 0.2, "square", 0.08);
}

// Error: la ficha no encaja.
function sonidoError() {
    tocarNota(160, 0, 0.15, "sawtooth", 0.08);
}

function sonidoVictoria() {
    const notas = [523, 659, 784, 1047];

    notas.forEach(function (nota, indice) {
        tocarNota(nota, indice * 0.12, 0.3, "triangle", 0.2);
    });
}

function sonidoDerrota() {
    const notas = [392, 330, 262];

    notas.forEach(function (nota, indice) {
        tocarNota(nota, indice * 0.18, 0.35, "triangle", 0.18);
    });
}

/**
 * @param {boolean} activado
 */
function cambiarSonido(activado) {
    sonidoActivado = activado;

    try {
        localStorage.setItem(CLAVE_SONIDO, activado ? "on" : "off");
    } catch (error) {
        // No pasa nada si no se puede guardar.
    }
}
