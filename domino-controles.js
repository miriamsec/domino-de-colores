/*
   JUGAR UNA FICHA
   Esta función la usan el arrastre, los toques en los extremos,
   el doble clic y las flechas del teclado (ver domino-arrastre.js).
*/
function jugarFichaEnLado(ficha, lado) {
    if (partidaTerminada) {
        return false;
    }

    if (!puedeMoverFichas()) {
        mostrarMensaje(textoEspera());
        return false;
    }

    const quien = turno;

    const jugadaCorrecta =
        jugarFicha(
            quien,
            ficha,
            lado
        );

    if (!jugadaCorrecta) {
        sonidoError();

        mostrarMensaje(
            lado === "izquierda"
                ? "Esa ficha no encaja en el extremo izquierdo."
                : "Esa ficha no encaja en el extremo derecho."
        );

        return false;
    }

    fichaSeleccionada = null;

    actualizarInterfazVisual();
    sonidoColocar();

    if (partidaTerminada) {
        mostrarMensajeResultado();
        return true;
    }

    // Con efecto de color, quien ha jugado repite.
    if (turno === quien) {
        mostrarMensajeEfecto();
        mostrarAnimacionEfecto(ultimoEfecto);
        activarControlesJugador();
        return true;
    }

    if (enModoDos()) {
        mostrarPantallaPase(describirJugada(quien, true, false));
    } else {
        ejecutarTurnoMaquinaVisual();
    }

    return true;
}


// La usan el botón Robar y el propio pozo.
function robarTurnoActual() {

    if (!puedeMoverFichas()) {
        mostrarMensaje(textoEspera());
        return;
    }

    const roboCorrecto =
        robarFichaDe(turno);

    if (roboCorrecto) {
        fichaSeleccionada = null;

        actualizarInterfazVisual();
        sonidoRobar();

        const jugablesJugador =
            obtenerFichasJugables(
                manoDe(turno)
            );

        if (jugablesJugador.length > 0) {
            mostrarMensaje(
                "La ficha robada encaja: juégala o guárdatela y pulsa Pasar."
            );

        } else {
            mostrarMensaje(
                "La ficha robada no sirve. Pasas el turno."
            );
        }

    } else {

        if (
            obtenerFichasJugables(
                manoDe(turno)
            ).length > 0
        ) {
            mostrarMensaje(
                "Tienes una ficha jugable. No puedes robar."
            );

        } else if (haRobadoEsteTurno(turno)) {
            mostrarMensaje(
                "Ya has robado una ficha este turno. Debes pasar."
            );

        } else if (fichasPozo.length === 0) {
            mostrarMensaje(
                "El pozo está vacío. Debes pasar el turno."
            );

        } else {
            mostrarMensaje(
                "No puedes robar en este momento."
            );
        }
    }
}

document
    .querySelector("#btn-robar")
    .addEventListener("click", robarTurnoActual);

const zonaPozo = document.querySelector(".zona-pozo");

zonaPozo.addEventListener("click", function () {
    // Inactivo, el pozo es solo decoración y no dice nada.
    if (zonaPozo.classList.contains("pozo--activo")) {
        robarTurnoActual();
    }
});

zonaPozo.addEventListener("keydown", function (event) {
    if (
        zonaPozo.classList.contains("pozo--activo") &&
        (event.key === "Enter" || event.key === " ")
    ) {
        event.preventDefault();
        robarTurnoActual();
    }
});

// La usan el botón Pasar y el pase automático.
function pasarTurnoActual() {

    if (!puedeMoverFichas()) {
        mostrarMensaje(textoEspera());
        return;
    }

    cancelarPaseAutomatico();

    const quien = turno;
    const habiaRobado = haRobadoEsteTurno(quien);
    const seLaGuarda =
        habiaRobado &&
        obtenerFichasJugables(manoDe(quien)).length > 0;

    const paseCorrecto =
        pasarTurnoDe(quien);

    if (paseCorrecto) {
        fichaSeleccionada = null;

        actualizarInterfazVisual();

        if (partidaTerminada) {
            mostrarMensajeResultado();
            return;
        }

        if (enModoDos()) {
            mostrarPantallaPase(describirJugada(quien, false, habiaRobado));
            return;
        }

        const resumen = seLaGuarda
            ? "Te guardas la ficha y pasas el turno."
            : "Has pasado el turno.";

        mostrarMensaje(resumen);

        if (turno === "maquina") {
            ejecutarTurnoMaquinaVisual(resumen);
        }

    } else {

        if (
            obtenerFichasJugables(
                manoDe(turno)
            ).length > 0
        ) {
            mostrarMensaje(
                "Tienes una ficha jugable. No puedes pasar."
            );

        } else if (
            fichasPozo.length > 0 &&
            !haRobadoEsteTurno(turno)
        ) {
            mostrarMensaje(
                "No puedes pasar todavía. Debes robar una ficha."
            );

        } else {
            mostrarMensaje(
                "No puedes pasar en este momento."
            );
        }
    }
}

document
    .querySelector("#btn-pasar")
    .addEventListener("click", pasarTurnoActual);

/*
   EMPEZAR UNA RONDA
   Pinta el reparto actual y arranca el primer turno.
   Se usa al cargar la página y en cada ronda nueva, sin recargar.
*/
function empezarRonda() {
    fichaSeleccionada = null;
    ladoVisible = "jugador";
    pasePendiente = false;

    const pantallaPase = document.querySelector("#pantalla-pase");

    if (pantallaPase) {
        pantallaPase.hidden = true;
    }

    marcadorRegistrado = false;
    puntosDeEstaRonda = 0;

    document
        .querySelector("#resultado-partida")
        .classList.remove("visible");

    mostrarRondas();
    actualizarBotonNuevaPartida();
    actualizarInterfazVisual();

    // En el menú, "Jugar" pasa a "Continuar ronda" si hay una a medias.
    const botonJugar = document.querySelector(".pantalla-inicio .boton-jugar");

    if (botonJugar) {
        botonJugar.textContent = rondaRestaurada ? "Continuar ronda" : "Jugar";
    }

    if (enModoDos()) {
        // Se tapa la mano hasta que quien empieza diga que está listo.
        ladoVisible = turno;
        mostrarPantallaPase(
            rondaRestaurada
                ? "Ronda recuperada."
                : `Ronda ${rondas.ronda}. ${nombreDe(rivalDe(turno))} ha puesto la ficha inicial.`
        );
        return;
    }

    if (turno === "maquina") {
        ejecutarTurnoMaquinaVisual();
    } else {
        mostrarMensaje(
            (rondaRestaurada ? "Ronda recuperada. " : "") + textoTuTurno()
        );
    }
}

// Reparte de nuevo. Si la ronda anterior había terminado, pasa
// a la siguiente (o empieza de cero si alguien llegó a 100).
function empezarNuevaPartida() {
    // Cualquier turno de la máquina que estuviera pendiente
    // pertenece a la ronda anterior y se descarta.
    idRonda++;
    turnoMaquinaEnEspera = false;
    cancelarPaseAutomatico();

    limpiarArrastreTactil();
    avanzarRondaSiCorresponde();
    rondaRestaurada = false;
    iniciarRonda();
    empezarRonda();
}

// Si la máquina tenía que empezar mientras el jugador estaba
// en el menú, juega en cuanto se entra en el tablero.
document
    .querySelector("#check-juego")
    .addEventListener("change", function () {
        if (turnoMaquinaEnEspera) {
            ejecutarTurnoMaquinaVisual();
        }
    });

empezarRonda();

const botonNuevaPartida =
    document.querySelector("#btn-nueva-partida");

botonNuevaPartida.addEventListener("click", function () {
    // Si la ronda ha terminado, el botón pasa a la siguiente ronda
    // (los puntos se conservan).
    if (partidaTerminada) {
        empezarNuevaPartida();
        return;
    }

    // A mitad de ronda: empezar de cero borra los puntos.
    const hayPuntos =
        rondas.jugador > 0 ||
        rondas.maquina > 0 ||
        rondas.ronda > 1;

    if (
        hayPuntos &&
        !confirm("¿Empezar una partida nueva? Se perderán los puntos acumulados.")
    ) {
        return;
    }

    reiniciarPuntos();
    empezarNuevaPartida();
});

const botonSiguienteRonda =
    document.querySelector("#btn-siguiente-ronda");

if (botonSiguienteRonda) {
    botonSiguienteRonda.addEventListener("click", empezarNuevaPartida);
}
