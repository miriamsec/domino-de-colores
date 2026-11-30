# DomUno · Dominó de colores

**DomUno** es un juego web basado en el dominó tradicional, pero con algunas mecánicas inspiradas en UNO.

El juego utiliza las 28 fichas clásicas del dominó doble-seis, aunque en este caso cada mitad de la ficha tiene también un color. Gracias a eso, además de hacer coincidir los números como en un dominó normal, se pueden activar efectos especiales cuando también coincide el color.

La partida enfrenta a un jugador contra la máquina y todo funciona directamente desde el navegador.

## Cómo jugar

Al empezar una partida se crean las 28 fichas y se reparten de esta forma:

- 7 fichas para el jugador.
- 7 fichas para la máquina.
- 14 fichas en el pozo.

La primera ficha se coloca automáticamente. Para decidir quién empieza, primero se compara el doble más alto que tenga cada uno. Si hace falta, se compara la ficha con mayor suma de puntos y, si todavía hay empate, se decide al azar.

### Colocar una ficha

Durante el turno del jugador, las fichas se colocan arrastrándolas hasta uno de los dos extremos del tablero. Al coger una ficha, el extremo donde encaja se ilumina en verde y el que no, en rojo.

También se puede jugar de otras formas:

- **Tocar** la ficha y después tocar el extremo (cómodo en móvil).
- **Arrastrar con el dedo** en pantallas táctiles.
- **Doble clic** en la ficha: si solo encaja en un lado, se coloca sola.
- **Teclado**: <kbd>Tab</kbd> para llegar a una ficha, <kbd>Enter</kbd> para elegirla y las flechas <kbd>←</kbd> <kbd>→</kbd> para jugarla en ese extremo.

Para poder colocarla, uno de sus números tiene que coincidir con el número del extremo correspondiente.

### Robar y pasar

- Si el jugador no tiene ninguna ficha jugable, roba una ficha del pozo.
- Solo se puede robar **una ficha por turno**.
- Si la ficha robada puede jugarse, hay que colocarla.
- Si la ficha robada tampoco sirve, se pasa el turno.
- Si el pozo está vacío y no hay ninguna jugada posible, también se pasa.

## Mecánica de colores

La base del juego sigue siendo la del dominó tradicional: para jugar una ficha tiene que coincidir el número. El color no decide si una ficha se puede colocar o no; solo activa efectos especiales después de una jugada válida.

| Jugada | Efecto |
| --- | --- |
| Mismo número | Jugada normal: el turno pasa al rival. |
| Mismo número y mismo color | El rival pierde su turno y el jugador vuelve a jugar. |
| Doble con mismo número y mismo color | El rival pierde su turno, roba hasta 2 fichas del pozo y el jugador vuelve a jugar. |

- Las fichas normales tienen dos colores diferentes.
- Los dobles son monocolor: las dos mitades tienen el mismo color.
- Los colores son rojo, amarillo, azul y verde.
- Los colores de los dobles se reparten de forma equilibrada: se parte de dos posiciones de cada color y se elimina una al azar, así que el reparto siempre es 2-2-2-1.

## La máquina

La máquina juega automáticamente, con una pequeña pausa antes de cada movimiento para que su turno no sea instantáneo. Si le toca empezar mientras sigues en el menú, espera a que entres en el tablero.

Cuando tiene varias posibilidades, analiza qué fichas puede colocar a la izquierda y a la derecha y da prioridad a:

1. Dobles que también coincidan en color.
2. Fichas que coincidan en número y color.
3. Jugadas normales por coincidencia de número.

Si tiene varias jugadas parecidas, intenta quitarse las fichas con más puntos.

La máquina sigue la misma regla de robo que el jugador: si no tiene ficha jugable roba una sola; si sirve la juega y, si no, pasa.

### Dificultad

Desde los controles se puede elegir la dificultad, que se guarda para la próxima vez:

- **Fácil**: la máquina juega una ficha válida al azar.
- **Normal**: busca combinaciones de color y se quita las fichas con más puntos.
- **Difícil**: además, recuerda qué números no tiene el jugador (cuando le ha tocado robar) e intenta dejarle esos extremos, y se guarda fichas que pueda seguir jugando.

## Final de la ronda

La ronda termina cuando uno de los dos jugadores se queda sin fichas, o cuando queda **bloqueada**: el pozo está vacío y ninguno de los dos puede jugar. En ese caso se suman los puntos de las fichas que le quedan a cada uno:

- Gana quien tenga menos puntos.
- Si los dos tienen los mismos puntos, la ronda termina en empate.

### Partidas a 100 puntos

Cada ronda, quien gana suma los puntos de las fichas que le quedan al rival. Gana la partida el primero que llegue a **100 puntos**.

- Al terminar una ronda aparece el botón **Siguiente ronda**, que reparte de nuevo y conserva los puntos.
- El botón **Nueva partida**, a mitad de ronda, empieza de cero (pide confirmación si ya hay puntos).

Las rondas nuevas empiezan al momento, sin recargar la página ni pasar por el menú principal.

### Marcador

El juego guarda un marcador con las victorias y derrotas del jugador en `localStorage`, así que se mantiene aunque se recargue la página. Los empates no suman ni victoria ni derrota. Si el navegador bloquea el almacenamiento (por ejemplo, en algunos modos privados), el juego funciona igual, pero no se guarda nada.

## Sonidos y animaciones

Los sonidos se generan con la Web Audio API, sin archivos de audio: colocar ficha, robar, combos de color, victoria y derrota. Se pueden quitar con el botón **Sonido**.

Los combos de color muestran un cartel y un destello de colores en el tablero, la última ficha colocada se resalta y al ganar sale confeti (salvo si el sistema tiene activado "reducir movimiento").

## Pantallas

- **Inicio**: logo de DomUno y tres opciones: *Jugar*, *Reglas del juego* y *Salir*.
- **Reglas del juego**: panel con las reglas principales (cómo colocar, colores, dobles, robar, pasar y final de la partida).
- **Salida**: pantalla de despedida con el botón *Volver al inicio*.

## Accesibilidad

- Se puede jugar entero con teclado.
- Los mensajes de la partida y el resultado se anuncian en los lectores de pantalla (`aria-live`).
- Al terminar una ronda, el foco pasa al botón *Siguiente ronda*.
- En el móvil se puede hacer zoom.

## Cómo ejecutarlo

El proyecto no necesita instalación ni dependencias externas.

1. Descarga o clona el repositorio.
2. Abre la carpeta del proyecto.
3. Abre `index.html` en un navegador.

También se puede ejecutar con una extensión como Live Server desde Visual Studio Code.

## Estructura del proyecto

| Archivo | Contenido |
| --- | --- |
| `index.html` | Estructura principal: pantalla de inicio, reglas, salida y zona de juego. |
| `styles.css` | Estilos, animaciones, diseño responsive, fichas y tablero. |
| `domino-logica.js` | Creación y reparto de fichas (`iniciarRonda()`), reglas, turnos, la máquina y el final de la ronda. No toca el HTML. |
| `domino-interfaz.js` | Pinta las fichas, actualiza la pantalla, muestra mensajes, gestiona el marcador y las rondas a 100 puntos. |
| `domino-controles.js` | Botones y acciones del jugador. Contiene `jugarFichaEnLado()`, que usan todas las formas de colocar una ficha, y `empezarNuevaPartida()`. |
| `domino-arrastre.js` | Arrastrar y soltar con ratón (HTML Drag and Drop API), con el dedo (Pointer Events), con toques y con teclado. |
| `domino-sonidos.js` | Sonidos del juego generados con la Web Audio API. |
| `fondo-madera.png` | Textura del marco del tablero. |
| `fondonegro.png` | Fondo de la zona central del tablero. |
| `inicio nuevo/logo-domuno.png` | Logo principal del juego. |
| `inicio nuevo/inicioIn.png` | Fondo de la pantalla de inicio. |
| `inicio nuevo/qr-domino.png` | Código QR de la pantalla de inicio. |

## Tecnologías utilizadas

- HTML, CSS y JavaScript (sin librerías)
- DOM
- `localStorage`
- HTML Drag and Drop API
- Pointer Events
- Web Audio API

## Funcionalidades principales

1. Creación automática de las 28 fichas del dominó doble-seis.
2. Asignación aleatoria de colores, con reparto equilibrado para los dobles.
3. Reparto aleatorio de fichas y selección automática de la ficha inicial.
4. Jugadas a izquierda o derecha, validadas por coincidencia de número.
5. Efectos especiales cuando también coincide el color: bloqueo del rival y robo de hasta 2 fichas con los dobles.
6. Robo de una sola ficha por turno y pase si tampoco sirve, con las mismas reglas para jugador y máquina.
7. Máquina con tres niveles de dificultad.
8. Detección de victoria, derrota, partidas bloqueadas y empates.
9. Partidas a 100 puntos por rondas, sin recargar la página.
10. Marcador guardado en `localStorage`.
11. Pantalla de inicio, panel de reglas y pantalla de salida.
12. Arrastrar y soltar con ratón y táctil, además de toques, doble clic y teclado.
13. Sonidos y animaciones de combos, fichas colocadas y victoria.
14. Diseño adaptable a ordenador, tablet y móvil.
