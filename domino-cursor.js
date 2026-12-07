/*
   CURSOR DINÁMICO
   Cambia la flecha del ratón por una mano que apunta a la pantalla:
   se inclina según hacia dónde se mueve, deja una estela con los
   cuatro colores del juego, se ilumina sobre lo que se puede tocar
   y hace una onda al hacer clic.

   - Solo se activa con ratón (no en pantallas táctiles).
   - Si el sistema tiene "reducir movimiento", se queda el cursor normal.
   - La punta del dedo está exactamente donde está el ratón:
     la animación nunca resta precisión al jugar.
*/

(function () {
    const conRaton =
        window.matchMedia &&
        window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    const reducirMovimiento =
        window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!conRaton || reducirMovimiento) {
        return;
    }

    // Punto de la imagen que coincide con el ratón (punta del dedo).
    const PUNTA_X = 15;
    const PUNTA_Y = 2;

    // Elementos sobre los que la mano "se enciende".
    const SELECTOR_INTERACTIVO =
        "button:not(:disabled), label, select, a, [role='button'], .extremo-tablero.extremo--visible";

    const COLORES_ESTELA = ["#e53935", "#fdd835", "#1e88e5", "#43a047"];
    const LONGITUD_ESTELA = 8;

    /* ---------- Crear los elementos ---------- */

    const cursor = document.createElement("div");
    cursor.className = "cursor-mano";
    cursor.setAttribute("aria-hidden", "true");

    // Mano dibujada con formas simples: primero todas con un borde
    // grueso (la silueta) y encima las mismas rellenas.
    const formas = `
        <rect x="11.5" y="1" width="7" height="21" rx="3.5"/>
        <rect x="17.5" y="13" width="5.5" height="11" rx="2.75"/>
        <rect x="22" y="15" width="5.5" height="10" rx="2.75"/>
        <rect x="26.5" y="17.5" width="4.5" height="8.5" rx="2.25"/>
        <rect x="7" y="18" width="24" height="17" rx="7"/>
        <rect x="1.5" y="19.5" width="11" height="5.5" rx="2.75" transform="rotate(32 7 22)"/>
    `;

    cursor.innerHTML = `
        <span class="cursor-anillo"></span>
        <svg class="cursor-svg" viewBox="0 0 33 44" width="33" height="44">
            <g class="cursor-silueta">${formas}</g>
            <g class="cursor-relleno">${formas}</g>
            <path class="cursor-pliegues" d="M18 18.5v4 M22.5 19.5v4 M27 21v3.5"/>
            <rect class="cursor-puno" x="9" y="34" width="19" height="7" rx="2.5"/>
        </svg>
    `;

    const estela = [];

    for (let i = 0; i < LONGITUD_ESTELA; i++) {
        const punto = document.createElement("span");
        punto.className = "cursor-estela";
        punto.setAttribute("aria-hidden", "true");
        punto.style.background = COLORES_ESTELA[i % COLORES_ESTELA.length];
        document.body.appendChild(punto);

        estela.push({ elemento: punto, x: 0, y: 0 });
    }

    document.body.appendChild(cursor);
    document.documentElement.classList.add("cursor-dinamico");

    /* ---------- Estado ---------- */

    let ratonX = -100;
    let ratonY = -100;
    let anteriorX = -100;
    let inclinacion = 0;
    let escala = 1;
    let visible = false;
    let animando = false;

    /* ---------- Bucle de animación ---------- */

    function animar() {
        // La inclinación sigue a la velocidad horizontal: al mover
        // a la derecha la mano se inclina hacia la derecha, y vuelve
        // poco a poco a su sitio al pararse.
        const velocidadX = ratonX - anteriorX;
        const objetivo = Math.max(-28, Math.min(28, velocidadX * 1.6));

        inclinacion += (objetivo - inclinacion) * 0.18;
        anteriorX = ratonX;

        const escalaObjetivo = cursor.classList.contains("cursor--pulsando")
            ? 0.86
            : cursor.classList.contains("cursor--activo")
              ? 1.12
              : 1;

        escala += (escalaObjetivo - escala) * 0.3;

        cursor.style.transform =
            `translate(${ratonX - PUNTA_X}px, ${ratonY - PUNTA_Y}px) ` +
            `rotate(${inclinacion.toFixed(2)}deg) scale(${escala.toFixed(3)})`;

        // Cada punto de la estela persigue al anterior.
        let siguienteX = ratonX;
        let siguienteY = ratonY;
        let movimiento = Math.abs(inclinacion) + Math.abs(escalaObjetivo - escala) * 50;

        estela.forEach(function (punto, indice) {
            punto.x += (siguienteX - punto.x) * 0.45;
            punto.y += (siguienteY - punto.y) * 0.45;

            const distancia = Math.hypot(ratonX - punto.x, ratonY - punto.y);
            movimiento += distancia;

            const tamano = 1 - indice / LONGITUD_ESTELA;

            punto.elemento.style.transform = `translate(${punto.x}px, ${punto.y}px) scale(${tamano.toFixed(2)})`;
            punto.elemento.style.opacity = visible
                ? Math.min(0.75, distancia / 40).toFixed(2)
                : "0";

            siguienteX = punto.x;
            siguienteY = punto.y;
        });

        // Si todo está quieto, se para el bucle para no gastar batería.
        if (movimiento > 0.5) {
            requestAnimationFrame(animar);
        } else {
            animando = false;
        }
    }

    function despertar() {
        if (!animando) {
            animando = true;
            requestAnimationFrame(animar);
        }
    }

    function mostrar(siONo) {
        visible = siONo;
        cursor.classList.toggle("cursor--visible", siONo);
    }

    /* ---------- Eventos ---------- */

    document.addEventListener(
        "pointermove",
        function (event) {
            if (event.pointerType !== "mouse") {
                // Con el dedo en un portátil táctil, se esconde la mano.
                mostrar(false);
                return;
            }

            if (!visible) {
                // Al aparecer, la estela sale desde el ratón y no desde la esquina.
                anteriorX = event.clientX;
                for (const punto of estela) {
                    punto.x = event.clientX;
                    punto.y = event.clientY;
                }
            }

            ratonX = event.clientX;
            ratonY = event.clientY;

            mostrar(true);

            // El destino puede no ser un elemento (por ejemplo, el documento).
            const destino = event.target instanceof Element ? event.target : null;
            const objetivo = destino ? destino.closest(SELECTOR_INTERACTIVO) : null;
            const fichaJugable = destino
                ? destino.closest(".fichas-jugador .ficha.jugable")
                : null;

            cursor.classList.toggle("cursor--activo", Boolean(objetivo || fichaJugable));

            despertar();
        },
        { passive: true }
    );

    document.addEventListener("pointerdown", function (event) {
        if (event.pointerType !== "mouse") {
            return;
        }

        cursor.classList.add("cursor--pulsando");
        lanzarOnda(event.clientX, event.clientY);
        despertar();
    });

    document.addEventListener("pointerup", function () {
        cursor.classList.remove("cursor--pulsando");
        despertar();
    });

    // Al arrastrar una ficha con el ratón el navegador usa su propio
    // cursor de arrastre, así que la mano se esconde mientras tanto.
    document.addEventListener("dragstart", function () {
        cursor.classList.remove("cursor--pulsando");
        mostrar(false);
        despertar();
    });

    document.addEventListener("dragend", function (event) {
        // Algunos navegadores dan (0, 0) en dragend: entonces se
        // espera al siguiente movimiento para saber dónde está.
        if (event.clientX !== 0 || event.clientY !== 0) {
            ratonX = event.clientX;
            ratonY = event.clientY;
            mostrar(true);
        }
        despertar();
    });

    // Fuera de la ventana no se ve la mano.
    document.documentElement.addEventListener("mouseleave", function () {
        mostrar(false);
        despertar();
    });

    document.addEventListener("visibilitychange", function () {
        if (document.hidden) {
            mostrar(false);
        }
    });

    /* ---------- Onda al hacer clic ---------- */

    let colorOnda = 0;

    function lanzarOnda(x, y) {
        const onda = document.createElement("span");

        onda.className = "cursor-onda";
        onda.setAttribute("aria-hidden", "true");
        onda.style.left = x + "px";
        onda.style.top = y + "px";
        onda.style.borderColor = COLORES_ESTELA[colorOnda];

        colorOnda = (colorOnda + 1) % COLORES_ESTELA.length;

        document.body.appendChild(onda);

        onda.addEventListener("animationend", function () {
            onda.remove();
        });
    }
})();
