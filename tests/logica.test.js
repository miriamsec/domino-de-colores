/*
   PRUEBAS DE LA LÓGICA DEL JUEGO
   Ejecutar con:  npm test   (o  node tests/logica.test.js)

   No necesitan navegador ni librerías: cargan domino-logica.js en un
   contexto aislado de Node y comprueban las reglas.
*/

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const codigo = fs.readFileSync(path.join(__dirname, "..", "domino-logica.js"), "utf8");

// Crea una partida nueva e independiente. Si se le pasa un
// almacén ya usado, es como recargar la página con ese localStorage.
function crearJuego(almacen = {}) {
    const contexto = {
        Math,
        localStorage: {
            getItem: clave => (clave in almacen ? almacen[clave] : null),
            setItem: (clave, valor) => {
                almacen[clave] = String(valor);
            },
            removeItem: clave => {
                delete almacen[clave];
            }
        }
    };

    vm.createContext(contexto);
    vm.runInContext(codigo, contexto);

    return code => vm.runInContext(code, contexto);
}

let pasadas = 0;
let fallidas = 0;

function prueba(nombre, funcion) {
    try {
        funcion();
        pasadas++;
        console.log("  ✓ " + nombre);
    } catch (error) {
        fallidas++;
        console.log("  ✗ " + nombre + "\n      " + error.message);
    }
}

function comprobar(condicion, mensaje) {
    if (!condicion) {
        throw new Error(mensaje);
    }
}

// Prepara una mesa a medida: tablero con una ficha y manos concretas.
// Las fichas se escriben como [numeroA, colorA, numeroB, colorB].
function prepararMesa(juego, { tablero, jugador, maquina, pozo, turno }) {
    const crear = lista => JSON.stringify(lista || []);

    juego(`
        (function () {
            const nueva = d => new Ficha(d[0], d[1], d[2], d[3]);
            fichasJugador.length = 0;
            fichasMaquina.length = 0;
            fichasPozo.length = 0;
            tablero.length = 0;
            ${crear(jugador)}.forEach(d => fichasJugador.push(nueva(d)));
            ${crear(maquina)}.forEach(d => fichasMaquina.push(nueva(d)));
            ${crear(pozo)}.forEach(d => fichasPozo.push(nueva(d)));
            const inicial = nueva(${JSON.stringify(tablero)});
            tablero.push(inicial);
            extremoIzquierdo = inicial.numeroA;
            colorExtremoIzquierdo = inicial.colorA;
            extremoDerecho = inicial.numeroB;
            colorExtremoDerecho = inicial.colorB;
            turno = "${turno || "jugador"}";
            partidaTerminada = false;
            resultadoPartida = null;
            jugadorHaRobado = false;
        })()
    `);
}

/* ---------------------------------------------------------------- */

console.log("\nReparto");

prueba(
    "hay 28 fichas distintas: 7 + 7 + 14 + 1 en la mesa (una sale de una mano)",
    () => {
        const juego = crearJuego();

        for (let i = 0; i < 200; i++) {
            juego("iniciarRonda()");

            const claves = juego(`
            [...fichasJugador, ...fichasMaquina, ...fichasPozo, ...tablero]
                .map(f => Math.min(f.numeroA, f.numeroB) + "-" + Math.max(f.numeroA, f.numeroB))
        `);

            comprobar(claves.length === 28, "hay " + claves.length + " fichas");
            comprobar(new Set(claves).size === 28, "hay fichas repetidas");
            comprobar(juego("fichasPozo.length") === 14, "el pozo no tiene 14");
            comprobar(
                juego("fichasJugador.length + fichasMaquina.length") === 13,
                "las manos no suman 13"
            );
        }
    }
);

prueba("los dobles son monocolor con reparto 2-2-2-1 y el resto bicolor", () => {
    const juego = crearJuego();

    for (let i = 0; i < 200; i++) {
        juego("iniciarRonda()");

        const todas = juego(
            "[...fichasJugador, ...fichasMaquina, ...fichasPozo, ...tablero]"
        );
        const dobles = todas.filter(f => f.numeroA === f.numeroB);

        comprobar(
            dobles.every(f => f.colorA === f.colorB),
            "un doble tiene dos colores"
        );
        comprobar(
            todas.filter(f => f.numeroA !== f.numeroB).every(f => f.colorA !== f.colorB),
            "una ficha normal tiene un solo color"
        );

        const cuenta = {};
        dobles.forEach(f => {
            cuenta[f.colorA] = (cuenta[f.colorA] || 0) + 1;
        });

        comprobar(
            Object.values(cuenta).sort().join("") === "1222",
            "reparto de dobles " + JSON.stringify(cuenta)
        );
    }
});

prueba("empieza quien tiene el doble más alto (y le toca al otro)", () => {
    const juego = crearJuego();

    for (let i = 0; i < 200; i++) {
        juego("iniciarRonda()");

        const inicial = juego("tablero[0]");
        const dobleJugador = juego(
            "Math.max(-1, ...fichasJugador.filter(esDoble).map(f => f.numeroA))"
        );
        const dobleMaquina = juego(
            "Math.max(-1, ...fichasMaquina.filter(esDoble).map(f => f.numeroA))"
        );

        if (inicial.numeroA === inicial.numeroB) {
            comprobar(
                inicial.numeroA > dobleJugador && inicial.numeroA > dobleMaquina,
                "la ficha inicial no es el doble más alto"
            );
        }
    }
});

/* ---------------------------------------------------------------- */

console.log("\nJugadas y efectos de color");

prueba("solo número: jugada normal y pasa el turno", () => {
    const juego = crearJuego();
    prepararMesa(juego, {
        tablero: [3, "red", 5, "blue"],
        jugador: [
            [5, "green", 1, "yellow"],
            [6, "red", 6, "red"]
        ],
        maquina: [[2, "red", 4, "blue"]],
        pozo: [[0, "red", 1, "blue"]]
    });

    comprobar(juego(`jugarFichaJugador(fichasJugador[0], "derecha")`), "no dejó jugar");
    comprobar(juego("ultimoEfecto") === null, "hubo efecto");
    comprobar(juego("turno") === "maquina", "no pasó el turno");
    comprobar(juego("extremoDerecho") === 1, "el extremo no cambió a 1");
});

prueba("número + color: el rival pierde el turno", () => {
    const juego = crearJuego();
    prepararMesa(juego, {
        tablero: [3, "red", 5, "blue"],
        jugador: [
            [1, "yellow", 5, "blue"],
            [6, "red", 6, "red"]
        ],
        maquina: [[2, "red", 4, "blue"]],
        pozo: [[0, "red", 1, "blue"]]
    });

    // 1|5 se gira para que el 5 azul toque el 5 azul.
    comprobar(juego(`jugarFichaJugador(fichasJugador[0], "derecha")`), "no dejó jugar");
    comprobar(juego("ultimoEfecto.tipo") === "bloqueo", "no hubo bloqueo");
    comprobar(juego("turno") === "jugador", "el turno no se quedó en el jugador");
});

prueba("doble + color: el rival pierde el turno y roba 2", () => {
    const juego = crearJuego();
    prepararMesa(juego, {
        tablero: [3, "red", 5, "blue"],
        jugador: [
            [5, "blue", 5, "blue"],
            [6, "red", 6, "red"]
        ],
        maquina: [[2, "red", 4, "blue"]],
        pozo: [
            [0, "red", 1, "blue"],
            [1, "red", 2, "blue"],
            [0, "green", 2, "blue"]
        ]
    });

    juego(`jugarFichaJugador(fichasJugador[0], "derecha")`);

    comprobar(juego("ultimoEfecto.tipo") === "bloqueo-roba2", "no fue bloqueo-roba2");
    comprobar(juego("ultimoEfecto.cantidad") === 2, "no robó 2");
    comprobar(juego("fichasMaquina.length") === 3, "la máquina no tiene 3 fichas");
    comprobar(juego("fichasPozo.length") === 1, "el pozo no bajó a 1");
    comprobar(juego("turno") === "jugador", "el turno no se quedó en el jugador");
});

prueba("doble + color con pozo vacío: bloquea pero roba 0", () => {
    const juego = crearJuego();
    prepararMesa(juego, {
        tablero: [3, "red", 5, "blue"],
        jugador: [
            [5, "blue", 5, "blue"],
            [3, "red", 1, "red"]
        ],
        maquina: [[3, "red", 4, "blue"]],
        pozo: []
    });

    juego(`jugarFichaJugador(fichasJugador[0], "derecha")`);

    comprobar(juego("ultimoEfecto.cantidad") === 0, "robó algo de un pozo vacío");
    comprobar(juego("turno") === "jugador", "no se quedó el turno");
});

prueba("una ficha que no encaja no se puede jugar", () => {
    const juego = crearJuego();
    prepararMesa(juego, {
        tablero: [3, "red", 5, "blue"],
        jugador: [
            [1, "yellow", 2, "blue"],
            [3, "red", 4, "blue"]
        ],
        maquina: [[2, "red", 4, "blue"]],
        pozo: []
    });

    comprobar(
        !juego(`jugarFichaJugador(fichasJugador[0], "izquierda")`),
        "dejó jugar 1|2"
    );
    comprobar(
        !juego(`jugarFichaJugador(fichasJugador[1], "derecha")`),
        "dejó jugar 3|4 a la derecha"
    );
    comprobar(juego("fichasJugador.length") === 2, "la mano cambió");
});

/* ---------------------------------------------------------------- */

console.log("\nRobar y pasar");

prueba("no se puede robar ni pasar teniendo una ficha jugable", () => {
    const juego = crearJuego();
    prepararMesa(juego, {
        tablero: [3, "red", 5, "blue"],
        jugador: [[3, "yellow", 2, "blue"]],
        maquina: [[2, "red", 4, "blue"]],
        pozo: [[0, "red", 1, "blue"]]
    });

    comprobar(!juego("robarFichaJugador()"), "dejó robar");
    comprobar(!juego("pasarTurnoJugador()"), "dejó pasar");
});

prueba("solo se roba una ficha por turno y después se puede pasar", () => {
    const juego = crearJuego();
    prepararMesa(juego, {
        tablero: [3, "red", 5, "blue"],
        jugador: [[1, "yellow", 2, "blue"]],
        maquina: [[2, "red", 4, "blue"]],
        pozo: [
            [0, "red", 1, "blue"],
            [0, "green", 2, "blue"]
        ]
    });

    comprobar(!juego("pasarTurnoJugador()"), "dejó pasar sin robar");
    comprobar(juego("robarFichaJugador()"), "no dejó robar");
    comprobar(!juego("robarFichaJugador()"), "dejó robar dos veces");
    comprobar(juego("pasarTurnoJugador()"), "no dejó pasar tras robar");
    comprobar(juego("turno") === "maquina", "no pasó el turno");
});

prueba("tras robar una ficha que encaja, se puede jugar o guardársela y pasar", () => {
    const mesa = {
        tablero: [3, "red", 5, "blue"],
        jugador: [[1, "yellow", 2, "blue"]],
        maquina: [
            [2, "red", 4, "blue"],
            [6, "red", 6, "red"]
        ],
        pozo: [
            [0, "red", 1, "blue"],
            [5, "green", 0, "yellow"]
        ]
    };

    // Opción 1: guardársela.
    const guardar = crearJuego();
    prepararMesa(guardar, mesa);
    comprobar(guardar("robarFichaJugador()"), "no dejó robar");
    comprobar(
        guardar("obtenerFichasJugables(fichasJugador).length") === 1,
        "la robada no encaja"
    );
    comprobar(
        guardar("fichaRobadaDe('jugador').numeroA") === 5,
        "no identifica la ficha robada"
    );
    comprobar(guardar("pasarTurnoJugador()"), "no dejó guardársela y pasar");
    comprobar(guardar("turno") === "maquina", "no pasó el turno");
    comprobar(
        guardar("fichasJugador.length") === 2,
        "la ficha guardada no sigue en la mano"
    );
    comprobar(guardar("fichaRobadaDe('jugador')") === null, "sigue marcada como robada");

    // Opción 2: jugarla.
    const jugar = crearJuego();
    prepararMesa(jugar, mesa);
    jugar("robarFichaJugador()");
    comprobar(
        jugar("jugarFichaJugador(fichasJugador[1], 'derecha')"),
        "no dejó jugar la ficha robada"
    );
});

prueba(
    "la máquina difícil a veces se guarda la ficha robada; en normal siempre la juega",
    () => {
        // La máquina no tiene jugada y roba el doble 1|1 amarillo:
        // encaja a la derecha (1 azul) sin coincidir color.
        const mesa = {
            tablero: [3, "red", 1, "blue"],
            jugador: [
                [2, "red", 4, "blue"],
                [2, "green", 2, "green"],
                [4, "red", 6, "blue"],
                [0, "red", 6, "green"]
            ],
            maquina: [
                [2, "yellow", 4, "green"],
                [6, "yellow", 6, "yellow"],
                [0, "blue", 2, "red"],
                [4, "yellow", 0, "green"]
            ],
            pozo: [
                [0, "green", 0, "green"],
                [1, "yellow", 1, "yellow"]
            ],
            turno: "maquina"
        };

        for (const [nivel, seLaGuarda] of [
            ["dificil", true],
            ["normal", false]
        ]) {
            const juego = crearJuego();
            juego(`cambiarDificultad("${nivel}")`);
            prepararMesa(juego, mesa);
            juego("jugarTurnoMaquina()");

            comprobar(juego("maquinaHaRobado"), nivel + ": no robó");
            comprobar(juego("turno") === "jugador", nivel + ": no pasó el turno");
            comprobar(
                (juego("fichasMaquina.length") === 5) === seLaGuarda,
                nivel + (seLaGuarda ? ": no se la guardó" : ": se la guardó")
            );
        }
    }
);

/* ---------------------------------------------------------------- */

console.log("\nFinal de la ronda y puntos");

prueba("quedarse sin fichas gana y suma lo que le queda al rival", () => {
    const juego = crearJuego();
    prepararMesa(juego, {
        tablero: [3, "red", 5, "blue"],
        jugador: [[5, "green", 1, "yellow"]],
        maquina: [
            [5, "red", 3, "blue"],
            [2, "red", 1, "blue"]
        ],
        pozo: [[0, "red", 1, "blue"]]
    });

    juego(`jugarFichaJugador(fichasJugador[0], "derecha")`);

    comprobar(juego("partidaTerminada"), "no terminó");
    comprobar(juego("resultadoPartida") === "jugador", "no ganó el jugador");
    comprobar(juego("puntosGanadosEnRonda()") === 11, "no sumó 8 + 3 = 11");
});

prueba("ronda bloqueada: gana quien tiene menos y se lleva los puntos del rival", () => {
    const juego = crearJuego();
    prepararMesa(juego, {
        tablero: [3, "red", 5, "blue"],
        jugador: [
            [1, "yellow", 2, "blue"],
            [4, "red", 0, "green"]
        ],
        maquina: [[6, "red", 6, "red"]],
        pozo: []
    });

    comprobar(juego("pasarTurnoJugador()"), "no dejó pasar");
    comprobar(juego("partidaTerminada"), "no detectó el bloqueo");
    comprobar(
        juego("resultadoPartida") === "jugador",
        "no ganó quien tiene menos (7 vs 12)"
    );
    comprobar(juego("puntosGanadosEnRonda()") === 12, "no se llevó los 12 del rival");
});

prueba("ronda bloqueada con los mismos puntos: empate y nadie suma", () => {
    const juego = crearJuego();
    prepararMesa(juego, {
        tablero: [3, "red", 5, "blue"],
        jugador: [[6, "yellow", 2, "blue"]],
        maquina: [[4, "red", 4, "red"]],
        pozo: []
    });

    juego("pasarTurnoJugador()");

    comprobar(juego("resultadoPartida") === "empate", "no fue empate");
    comprobar(juego("puntosGanadosEnRonda()") === 0, "alguien sumó");
});

/* ---------------------------------------------------------------- */

console.log("\nRonda guardada al recargar la página");

// Foto del estado para comparar antes y después de "recargar".
const FOTO = `JSON.stringify({
    jugador: fichasJugador, maquina: fichasMaquina, pozo: fichasPozo,
    tablero: tablero, turno: turno, robado: jugadorHaRobado,
    extremos: [extremoIzquierdo, colorExtremoIzquierdo, extremoDerecho, colorExtremoDerecho],
    ultima: tablero.indexOf(ultimaFichaColocada),
    faltan: [...numerosQueFaltanJugador]
})`;

prueba("al recargar se recupera la ronda exactamente igual", () => {
    for (let intento = 0; intento < 200; intento++) {
        const almacen = {};
        const juego = crearJuego(almacen);

        // Jugar unas cuantas acciones al azar.
        const acciones = Math.floor(Math.random() * 12);

        for (let i = 0; i < acciones && !juego("partidaTerminada"); i++) {
            if (juego("turno") === "maquina") {
                juego("jugarTurnoMaquina()");
            } else {
                juego(`(() => {
                    const jugables = obtenerFichasJugables(fichasJugador);
                    if (jugables.length > 0) {
                        const f = jugables[0];
                        return jugarFichaJugador(f, puedeJugarIzquierda(f) ? "izquierda" : "derecha");
                    }
                    return robarFichaJugador() || pasarTurnoJugador();
                })()`);
            }
        }

        if (juego("partidaTerminada")) {
            continue;
        }

        const antes = juego(FOTO);
        const recargado = crearJuego(almacen);

        comprobar(recargado("rondaRestaurada") === true, "no recuperó la ronda");
        comprobar(recargado(FOTO) === antes, "el estado recuperado es distinto");
    }
});

prueba("si ya había robado, al recargar no puede volver a robar", () => {
    let comprobadas = 0;

    // Se juegan rondas reales hasta encontrar momentos en los que el
    // jugador ha robado una ficha que no le sirve.
    for (let intento = 0; intento < 500 && comprobadas < 20; intento++) {
        const almacen = {};
        const juego = crearJuego(almacen);
        let pasos = 0;

        while (!juego("partidaTerminada") && pasos++ < 200) {
            if (juego("turno") === "maquina") {
                juego("jugarTurnoMaquina()");
                continue;
            }

            const jugables = juego("obtenerFichasJugables(fichasJugador).length");

            if (
                jugables === 0 &&
                juego("fichasPozo.length") > 0 &&
                !juego("jugadorHaRobado")
            ) {
                juego("robarFichaJugador()");

                if (juego("obtenerFichasJugables(fichasJugador).length") === 0) {
                    const recargado = crearJuego(almacen);

                    comprobar(recargado("rondaRestaurada"), "no recuperó la ronda");
                    comprobar(
                        recargado("jugadorHaRobado") === true,
                        "olvidó que ya había robado"
                    );
                    comprobar(
                        !recargado("robarFichaJugador()"),
                        "dejó robar otra vez tras recargar"
                    );
                    comprobadas++;
                    break;
                }
            }

            juego(`(() => {
                const jugables = obtenerFichasJugables(fichasJugador);
                if (jugables.length > 0) {
                    const f = jugables[0];
                    return jugarFichaJugador(f, puedeJugarIzquierda(f) ? "izquierda" : "derecha");
                }
                return robarFichaJugador() || pasarTurnoJugador();
            })()`);
        }
    }

    comprobar(comprobadas > 0, "no se encontró ningún caso para comprobar");
});

prueba("una ronda terminada no se recupera: se reparte otra", () => {
    const almacen = {};
    const juego = crearJuego(almacen);

    while (!juego("partidaTerminada")) {
        if (juego("turno") === "maquina") {
            juego("jugarTurnoMaquina()");
        } else {
            juego(`(() => {
                const jugables = obtenerFichasJugables(fichasJugador);
                if (jugables.length > 0) {
                    const f = jugables[0];
                    return jugarFichaJugador(f, puedeJugarIzquierda(f) ? "izquierda" : "derecha");
                }
                return robarFichaJugador() || pasarTurnoJugador();
            })()`);
        }
    }

    comprobar(!("domuno-ronda-en-juego" in almacen), "no borró la ronda terminada");

    const recargado = crearJuego(almacen);
    comprobar(recargado("rondaRestaurada") === false, "recuperó una ronda terminada");
    comprobar(
        recargado("tablero.length") === 1 && !recargado("partidaTerminada"),
        "no repartió de nuevo"
    );
});

prueba("datos guardados corruptos o con trampas se ignoran", () => {
    const corruptos = [
        "esto no es JSON",
        JSON.stringify({ turno: "jugador" }),
        JSON.stringify({
            jugador: [[6, "red", 6, "red"]],
            maquina: [],
            pozo: [],
            tablero: [[6, "red", 6, "red"]],
            turno: "jugador"
        })
    ];

    for (const dato of corruptos) {
        const juego = crearJuego({ "domuno-ronda-en-juego": dato });

        comprobar(
            juego("rondaRestaurada") === false,
            "aceptó datos malos: " + dato.slice(0, 30)
        );
        comprobar(
            juego(
                "fichasJugador.length + fichasMaquina.length + fichasPozo.length + tablero.length"
            ) === 28,
            "no repartió una ronda válida"
        );
    }
});

console.log("\nModo 2 jugadores");

prueba(
    "contra la máquina, una persona no puede mover las fichas del lado de la máquina",
    () => {
        const juego = crearJuego();

        prepararMesa(juego, {
            tablero: [3, "red", 4, "blue"],
            jugador: [[1, "green", 2, "yellow"]],
            maquina: [
                [4, "green", 5, "yellow"],
                [6, "red", 6, "red"]
            ],
            pozo: [[0, "red", 0, "red"]],
            turno: "maquina"
        });

        comprobar(
            juego(`jugarFicha("maquina", fichasMaquina[0], "derecha")`) === false,
            "ha podido jugar por la máquina"
        );
        comprobar(
            juego(`robarFichaDe("maquina")`) === false,
            "ha podido robar por la máquina"
        );
    }
);

prueba("con 2 jugadores, el Jugador 2 juega, roba y pasa como el Jugador 1", () => {
    const juego = crearJuego();
    juego(`cambiarModo("dos")`);

    prepararMesa(juego, {
        tablero: [3, "red", 4, "blue"],
        jugador: [[1, "green", 2, "yellow"]],
        maquina: [
            [4, "green", 5, "yellow"],
            [5, "red", 6, "green"]
        ],
        pozo: [[0, "red", 0, "red"]],
        turno: "maquina"
    });

    comprobar(
        juego(`jugarFicha("jugador", fichasJugador[0], "derecha")`) === false,
        "el Jugador 1 ha jugado fuera de su turno"
    );
    comprobar(
        juego(`jugarFicha("maquina", fichasMaquina[0], "derecha")`) === true,
        "el Jugador 2 no puede jugar"
    );
    comprobar(juego("turno") === "jugador", "el turno no pasa al Jugador 1");
    comprobar(juego("extremoDerecho") === 5, "la ficha no se ha colocado bien");

    // El Jugador 1 no tiene jugada: roba (un 0|0 que no sirve) y pasa.
    comprobar(juego(`robarFichaDe("jugador")`) === true, "el Jugador 1 no puede robar");
    comprobar(juego(`pasarTurnoDe("jugador")`) === true, "el Jugador 1 no puede pasar");
    comprobar(juego("turno") === "maquina", "el turno no vuelve al Jugador 2");

    // El Jugador 2 tiene una ficha que encaja: no puede pasar.
    comprobar(
        juego(`pasarTurnoDe("maquina")`) === false,
        "el Jugador 2 ha pasado teniendo jugada"
    );
});

prueba("con 2 jugadores, el efecto de color también hace repetir al Jugador 2", () => {
    const juego = crearJuego();
    juego(`cambiarModo("dos")`);

    prepararMesa(juego, {
        tablero: [3, "red", 4, "blue"],
        jugador: [
            [1, "green", 2, "yellow"],
            [0, "red", 1, "red"]
        ],
        maquina: [
            [4, "blue", 5, "yellow"],
            [5, "green", 6, "red"]
        ],
        pozo: [],
        turno: "maquina"
    });

    comprobar(
        juego(`jugarFicha("maquina", fichasMaquina[0], "derecha")`) === true,
        "no se pudo jugar"
    );
    comprobar(juego("ultimoEfecto && ultimoEfecto.tipo") === "bloqueo", "no hay bloqueo");
    comprobar(juego("turno") === "maquina", "el Jugador 2 no repite");
});

prueba("una ronda guardada de un modo no se recupera en el otro", () => {
    const almacen = {};
    const juego = crearJuego(almacen);
    juego(`cambiarModo("dos")`);
    juego("iniciarRonda()");

    // Misma memoria, pero contra la máquina: se reparte de nuevo.
    almacen["domuno-modo"] = "maquina";
    const otro = crearJuego(almacen);
    comprobar(
        otro("rondaRestaurada") === false,
        "se ha recuperado una ronda de 2 jugadores contra la máquina"
    );

    // Y en modo 2 jugadores sí se recupera.
    const juegoDos = crearJuego(almacen);
    juegoDos(`cambiarModo("dos")`);
    juegoDos("iniciarRonda()");
    const enMesa = juegoDos("tablero.length");
    const recuperado = crearJuego(almacen);
    comprobar(recuperado("modoJuego") === "dos", "no recuerda el modo");
    comprobar(
        recuperado("rondaRestaurada") === true,
        "no se recupera la ronda de 2 jugadores"
    );
    comprobar(recuperado("tablero.length") === enMesa, "la ronda recuperada es distinta");
});

prueba("300 rondas completas a 2 jugadores sin errores", () => {
    for (let ronda = 0; ronda < 300; ronda++) {
        const juego = crearJuego();
        juego(`cambiarModo("dos"); iniciarRonda();`);

        for (let paso = 0; paso < 500 && !juego("partidaTerminada"); paso++) {
            const ok = juego(`(() => {
                const quien = turno;
                const jugables = obtenerFichasJugables(manoDe(quien));
                if (jugables.length > 0) {
                    const f = jugables[Math.floor(Math.random() * jugables.length)];
                    return jugarFicha(quien, f, puedeJugarIzquierda(f) ? "izquierda" : "derecha");
                }
                if (fichasPozo.length > 0 && !haRobadoEsteTurno(quien)) {
                    return robarFichaDe(quien);
                }
                return pasarTurnoDe(quien);
            })()`);

            comprobar(ok, "un jugador no pudo hacer una acción válida");
        }

        comprobar(juego("partidaTerminada"), "una ronda no ha terminado");
        comprobar(
            juego(
                "fichasJugador.length + fichasMaquina.length + fichasPozo.length + tablero.length"
            ) === 28,
            "se han perdido o duplicado fichas"
        );
    }
});

console.log("\nPartidas completas simuladas");

prueba("3000 rondas por dificultad sin errores ni rondas infinitas", () => {
    const juego = crearJuego();

    for (const dificultad of ["facil", "normal", "dificil"]) {
        juego(`cambiarDificultad("${dificultad}")`);

        for (let ronda = 0; ronda < 3000; ronda++) {
            juego("iniciarRonda()");

            let pasos = 0;

            while (!juego("partidaTerminada")) {
                comprobar(++pasos < 500, "ronda infinita");

                if (juego("turno") === "maquina") {
                    comprobar(juego("jugarTurnoMaquina()"), "la máquina no pudo actuar");
                } else {
                    // Un jugador aleatorio que respeta las reglas.
                    const ok = juego(`(() => {
                        const jugables = obtenerFichasJugables(fichasJugador);
                        if (jugables.length > 0) {
                            const f = jugables[Math.floor(Math.random() * jugables.length)];
                            return jugarFichaJugador(f, puedeJugarIzquierda(f) ? "izquierda" : "derecha");
                        }
                        if (fichasPozo.length > 0 && !jugadorHaRobado) {
                            return robarFichaJugador();
                        }
                        return pasarTurnoJugador();
                    })()`);

                    comprobar(ok, "el jugador no pudo hacer una acción válida");
                }

                comprobar(
                    juego(
                        "fichasJugador.length + fichasMaquina.length + fichasPozo.length + tablero.length"
                    ) === 28,
                    "se han perdido o duplicado fichas"
                );
                comprobar(
                    juego(
                        "tablero.every((f, i) => i === 0 || tablero[i - 1].numeroB === f.numeroA)"
                    ),
                    "la cadena del tablero no encaja"
                );
            }
        }
    }
});

console.log(`\n${pasadas} pasadas, ${fallidas} fallidas\n`);
process.exit(fallidas > 0 ? 1 : 0);
