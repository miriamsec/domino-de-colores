# DomUno · Dominó de colores

[![Pruebas](https://github.com/miriamsec/domino-de-colores/actions/workflows/pruebas.yml/badge.svg)](https://github.com/miriamsec/domino-de-colores/actions/workflows/pruebas.yml)

<p align="center">
    <img src="capturas/juego.webp" alt="Partida de DomUno en el ordenador: fichas de colores en la mesa y el extremo donde encaja la ficha elegida iluminado en verde" width="640">
    <img src="capturas/movil.webp" alt="DomUno en el móvil" width="150">
</p>

**DomUno** es un juego web basado en el dominó tradicional, pero con algunas mecánicas inspiradas en UNO.

El juego utiliza las 28 fichas clásicas del dominó doble-seis, aunque en este caso cada mitad de la ficha tiene también un color. Gracias a eso, además de hacer coincidir los números como en un dominó normal, se pueden activar efectos especiales cuando también coincide el color.

Se puede jugar contra la máquina o a **2 jugadores en el mismo dispositivo**, y todo funciona directamente desde el navegador.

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

- Si el jugador no tiene ninguna ficha jugable, roba una ficha del pozo (con el botón **Robar** o clicando el propio pozo).
- Solo se puede robar **una ficha por turno**.
- Si la ficha robada tampoco sirve, el turno **se pasa solo**.
- Si la ficha robada encaja, se elige (como en UNO): **jugarla** o **guardársela** pulsando **Pasar**. Sirve, por ejemplo, para esperar a que coincida el color y provocar un bloqueo; a cambio, el rival juega y esa ficha suma puntos si pierdes la ronda.
- Si el pozo está vacío y no hay ninguna jugada posible, también se pasa solo.
- Con una jugada desde el principio del turno no se puede pasar, como en el dominó clásico. El botón **Pasar** solo se activa para guardarse la ficha robada.
- La máquina en modo **difícil** también se guarda a veces la ficha robada (dobles o fichas de pocos puntos que ahora no darían efecto, y nunca cerca del final de la ronda).

### Guías visuales

- **Semáforo de turnos**: el borde del tablero está verde cuando te toca y rojo mientras juega el rival. Tu mano además se apaga cuando no es tu turno.
- **Robar** y el **pozo** brillan cuando robar es lo único que puedes hacer; fuera de ese momento el pozo no reacciona al ratón.
- Si la ficha robada encaja, se marca como **NUEVA** y **Pasar** se ilumina para recordar que puedes guardártela.

## Mecánica de colores

La base del juego sigue siendo la del dominó tradicional: para jugar una ficha tiene que coincidir el número. El color no decide si una ficha se puede colocar o no; solo activa efectos especiales después de una jugada válida.

| Jugada                               | Efecto                                                                              |
| ------------------------------------ | ----------------------------------------------------------------------------------- |
| Mismo número                         | Jugada normal: el turno pasa al rival.                                              |
| Mismo número y mismo color           | El rival pierde su turno y el jugador vuelve a jugar.                               |
| Doble con mismo número y mismo color | El rival pierde su turno, roba hasta 2 fichas del pozo y el jugador vuelve a jugar. |

- Las fichas normales tienen dos colores diferentes.
- Los dobles son monocolor: las dos mitades tienen el mismo color.
- Los colores son rojo, amarillo, azul y verde.
- Los colores de los dobles se reparten de forma equilibrada: se parte de dos posiciones de cada color y se elimina una al azar, así que el reparto siempre es 2-2-2-1.

## Modo 2 jugadores

En el menú de inicio se elige entre **🤖 1 jugador** (contra la máquina) y **👥 2 jugadores**. El modo elegido se recuerda para la próxima vez; cambiarlo empieza una partida nueva.

Con 2 jugadores se juega por turnos en el mismo ordenador o móvil:

- Abajo se ven siempre las fichas de quien tiene el turno; las del rival están boca abajo.
- Entre turnos aparece la pantalla **«Turno del Jugador N»**, que tapa la mano mientras se pasa el dispositivo. Muestra lo que acaba de hacer el otro (por ejemplo, «Jugador 1 ha jugado 3|5 a la izquierda») y la mano no se ve hasta pulsar **Estoy listo**.
- Si un efecto de color hace repetir turno, no hace falta pasar el dispositivo.
- Las reglas, los efectos y los puntos son los mismos. La dificultad y el marcador de victorias/derrotas solo se usan contra la máquina.
- Si se recarga la página a mitad de ronda, la ronda se recupera con la mano tapada.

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

## Sistema de puntos

Una **partida** se juega a varias **rondas**. Gana la partida el primero que llegue a **100 puntos**.

1. **Cada ficha vale la suma de sus dos mitades.** `6|4` vale 10 puntos y `0|0` vale 0.
2. **Quien gana la ronda se lleva los puntos de las fichas que le quedan al rival.** Las fichas propias no cuentan.
    > Ganas y a la máquina le quedan `5|3` y `2|1` → sumas 8 + 3 = **11 puntos**.
3. **En una ronda bloqueada** se cuentan las dos manos: gana quien tiene menos y se lleva los puntos del rival.
    > Tú tienes 7 puntos en la mano y la máquina 12 → ganas tú y sumas **12**.
4. **En un empate nadie suma.**

Por eso conviene quitarse pronto las fichas altas: si pierdes la ronda, son las que más puntos le dan al rival.

Durante la partida, el panel de información muestra los puntos acumulados de cada uno y lo que vale tu mano en ese momento. Al terminar una ronda, el resultado explica de dónde salen los puntos (por ejemplo, `5|3 + 2|1 = 11`) y unas barras muestran lo que le falta a cada uno para llegar a 100.

### Rondas y partidas

- Al terminar una ronda aparece el botón **Siguiente ronda**, que reparte de nuevo y conserva los puntos.
- El botón **Nueva partida**, a mitad de ronda, empieza de cero (pide confirmación si ya hay puntos).

Las rondas nuevas empiezan al momento, sin recargar la página ni pasar por el menú principal.

### La ronda no se pierde al recargar

La ronda en juego se guarda en `localStorage` después de cada jugada, robo o pase. Si recargas la página, cierras la pestaña o el móvil la cierra al cambiar de aplicación, al volver la ronda sigue exactamente donde estaba: tus fichas, el tablero, el pozo, de quién es el turno y si ya habías robado. El botón del menú pasa a decir **Continuar ronda**.

Al terminar la ronda o pulsar **Nueva partida**, lo guardado se borra. Si los datos guardados están dañados o no son una ronda válida, se ignoran y se reparte una ronda nueva.

### Marcador

El juego guarda un marcador con las victorias y derrotas del jugador en `localStorage`, así que se mantiene aunque se recargue la página. Los empates no suman ni victoria ni derrota. Si el navegador bloquea el almacenamiento (por ejemplo, en algunos modos privados), el juego funciona igual, pero no se guarda nada.

## Sonidos y animaciones

Los sonidos se generan con la Web Audio API, sin archivos de audio: colocar ficha, robar, combos de color, victoria y derrota. Se pueden quitar con el botón **Sonido**.

Los combos de color muestran un cartel y un destello de colores en el tablero, la última ficha colocada se resalta y al ganar sale confeti (salvo si el sistema tiene activado "reducir movimiento").

### Cursor dinámico

Con ratón, la flecha se cambia por una mano que apunta a la pantalla:

- Se inclina según hacia dónde la muevas y vuelve a su sitio al pararse.
- Deja una estela con los cuatro colores del juego.
- Se ilumina con un anillo dorado sobre lo que se puede tocar (botones, fichas jugables, extremos del tablero).
- Al hacer clic se encoge un poco y lanza una onda de color.

La punta del dedo está siempre exactamente donde está el ratón, así que la animación no resta precisión. Mientras se arrastra una ficha, el navegador muestra su propio cursor de arrastre. En pantallas táctiles y con "reducir movimiento" activado se usa el cursor normal.

## Pantallas

- **Inicio**: logo de DomUno y tres opciones: _Jugar_, _Reglas del juego_ y _Salir_.
- **Reglas del juego**: panel con las reglas principales (cómo colocar, colores, dobles, robar, pasar y final de la partida).
- **Salida**: pantalla de despedida con el botón _Volver al inicio_.

## Accesibilidad

- Se puede jugar entero con teclado.
- Los mensajes de la partida y el resultado se anuncian en los lectores de pantalla (`aria-live`).
- Al terminar una ronda, el foco pasa al botón _Siguiente ronda_.
- En el móvil se puede hacer zoom.

## Cómo ejecutarlo

El proyecto no necesita instalación ni dependencias externas.

1. Descarga o clona el repositorio.
2. Abre la carpeta del proyecto.
3. Abre `index.html` en un navegador.

También se puede ejecutar con una extensión como Live Server desde Visual Studio Code.

### Instalarlo como app

Cuando el juego está publicado en una web (por ejemplo en Vercel), se puede **instalar** como una app y **funciona sin internet**:

- **Android (Chrome):** menú ⋮ → _Instalar aplicación_ o _Añadir a pantalla de inicio_.
- **iPhone (Safari):** botón Compartir → _Añadir a pantalla de inicio_.
- **Ordenador (Chrome o Edge):** icono de instalar en la barra de direcciones.

Al abrir `index.html` con doble clic el juego funciona igual, pero no se puede instalar: los navegadores solo lo permiten desde una web (`https`) o desde `localhost` (Live Server).

Las actualizaciones llegan solas: la app abre al momento con la versión guardada y descarga la nueva para la siguiente vez. Si se añade o se renombra un archivo, hay que incluirlo en la lista `ARCHIVOS` de `sw.js` y subir el número de `VERSION`.

Las imágenes están en formato **WebP** (unos 0,55 MB en total, frente a los 7 MB de los PNG originales) para que el juego cargue rápido también en el móvil.

## Pruebas

Las reglas del juego tienen pruebas automáticas. Solo hace falta tener [Node.js](https://nodejs.org/) instalado (no hay que instalar ninguna librería):

```bash
npm test
```

Comprueban el reparto, los colores de los dobles, los efectos de color, las reglas de robar y pasar, el final de la ronda, los puntos, que la ronda se recupera bien al recargar y el modo 2 jugadores (que cada uno solo pueda mover en su turno, que nadie mueva las fichas de la máquina y que una ronda guardada de un modo no se cargue en el otro). Además simulan 9000 rondas completas contra la máquina (3000 por dificultad) y 300 a 2 jugadores para asegurarse de que ninguna se queda atascada ni se pierden fichas.

Además, **GitHub revisa el código y ejecuta estas pruebas solo** cada vez que se sube algo (archivo `.github/workflows/pruebas.yml`). El resultado aparece como ✅ o ❌ junto a cada commit y en la etiqueta del principio de este README.

## Revisar el código: ESLint, tipos y Prettier

Para desarrollar se usan dos herramientas. **No forman parte del juego**: el juego sigue sin cargar ninguna librería, y estas solo se instalan en el ordenador de quien programa.

- **ESLint** busca errores: nombres mal escritos, variables que no se usan, `==` en vez de `===`… Como los archivos del juego comparten funciones y variables, `eslint.config.js` lee lo que declara cada archivo y se lo pasa a los demás. Así avisa si se usa un nombre que no existe en ningún archivo.
- **Tipos con JSDoc**: el código sigue siendo JavaScript normal, pero lleva comentarios que dicen qué es cada cosa, por ejemplo `@param {Ficha} ficha` o `@param {Extremo} lado`. Los tipos del juego (`Ficha`, `Color`, `Quien`, `Extremo`, `Efecto`…) están al principio de `domino-logica.js`. **TypeScript** los lee (solo para revisar, no cambia nada al ejecutar) y avisa de errores como escribir `"izquierdo"` en vez de `"izquierda"`, pasar un número donde va una ficha o `"Jugador 1"` donde va `"jugador"`. La configuración está en `jsconfig.json`.
- **Prettier** deja todo el código con el mismo formato (sangría de 4 espacios, comillas dobles, líneas de hasta 90 caracteres…). Su configuración está en `.prettierrc.json`.

La primera vez hay que instalarlas (hace falta [Node.js](https://nodejs.org/)):

```bash
npm install
```

Comandos:

| Comando                   | Qué hace                                                              |
| ------------------------- | --------------------------------------------------------------------- |
| `npm run lint`            | Busca errores con ESLint.                                             |
| `npm run lint:arreglar`   | Arregla solo los errores que ESLint sabe corregir.                    |
| `npm run tipos`           | Revisa los tipos JSDoc con TypeScript.                                |
| `npm run formato`         | Da formato a todos los archivos con Prettier.                         |
| `npm run formato:revisar` | Comprueba el formato sin cambiar nada.                                |
| `npm run revisar`         | Lo hace todo: ESLint, tipos, formato y pruebas. Úsalo antes de subir. |

**En Visual Studio Code**, al abrir el proyecto aparece una sugerencia para instalar las extensiones **ESLint** y **Prettier** (están en `.vscode/extensions.json`). Con ellas, los errores se subrayan mientras escribes y el código se formatea solo al guardar (`.vscode/settings.json`).

Los tipos no necesitan ninguna extensión: VS Code lee `jsconfig.json` y subraya en rojo los errores de tipos al momento. Además, al pasar el ratón por encima de una función muestra qué recibe y qué devuelve, y al escribir sugiere los valores posibles (por ejemplo, `"izquierda"` o `"derecha"`).

## Estructura del proyecto

| Archivo                         | Contenido                                                                                                                                 |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `index.html`                    | Estructura principal: pantalla de inicio, reglas, salida y zona de juego.                                                                 |
| `styles.css`                    | Estilos, animaciones, diseño responsive, fichas y tablero.                                                                                |
| `domino-logica.js`              | Creación y reparto de fichas (`iniciarRonda()`), reglas, turnos, la máquina y el final de la ronda. No toca el HTML.                      |
| `domino-interfaz.js`            | Pinta las fichas, actualiza la pantalla, muestra mensajes, gestiona el marcador y las rondas a 100 puntos.                                |
| `domino-controles.js`           | Botones y acciones del jugador. Contiene `jugarFichaEnLado()`, que usan todas las formas de colocar una ficha, y `empezarNuevaPartida()`. |
| `domino-arrastre.js`            | Arrastrar y soltar con ratón (HTML Drag and Drop API), con el dedo (Pointer Events), con toques y con teclado.                            |
| `domino-sonidos.js`             | Sonidos del juego generados con la Web Audio API.                                                                                         |
| `domino-cursor.js`              | Cursor dinámico con forma de mano para el ratón.                                                                                          |
| `tests/logica.test.js`          | Pruebas automáticas de las reglas (`npm test`).                                                                                           |
| `package.json`                  | Comandos (`npm test`, `npm run lint`…) y las herramientas de desarrollo; el juego no tiene dependencias.                                  |
| `package-lock.json`             | Versiones exactas de ESLint y Prettier, para que todo el mundo use las mismas.                                                            |
| `jsconfig.json`                 | Configuración de los tipos: TypeScript revisa los comentarios JSDoc de los archivos del juego.                                            |
| `eslint.config.js`              | Configuración de ESLint.                                                                                                                  |
| `.prettierrc.json`              | Configuración de Prettier.                                                                                                                |
| `.vscode/`                      | Extensiones recomendadas y formato al guardar en VS Code.                                                                                 |
| `fondo-madera.webp`             | Textura del marco del tablero.                                                                                                            |
| `fondonegro.webp`               | Fondo de la zona central del tablero.                                                                                                     |
| `inicio nuevo/logo-domuno.webp` | Logo principal del juego.                                                                                                                 |
| `inicio nuevo/inicioIn.webp`    | Fondo de la pantalla de inicio.                                                                                                           |
| `inicio nuevo/qr-domino.png`    | Código QR de la pantalla de inicio.                                                                                                       |
| `capturas/`                     | Capturas del juego que se ven en este README.                                                                                             |
| `manifest.json`                 | Nombre, colores e iconos de la app instalable.                                                                                            |
| `sw.js`                         | Service worker: guarda el juego para que funcione sin internet.                                                                           |
| `domino-instalable.js`          | Registra el service worker cuando el juego está en una web.                                                                               |
| `iconos/`                       | Iconos de la app (192 y 512 px, versión recortable y favicon).                                                                            |
| `.github/workflows/pruebas.yml` | Ejecuta `npm test` en GitHub con cada subida.                                                                                             |

## Cómo se conectan los archivos

Los scripts se cargan en este orden desde `index.html`. Cada uno usa lo que ya está cargado antes, o funciones de otros archivos que solo se llaman más tarde, cuando el jugador hace algo:

```
domino-logica.js    → estado de la ronda y reglas (no toca el HTML)
domino-sonidos.js   → sonidos (independiente)
domino-arrastre.js  → arrastrar y soltar; llama a jugarFichaEnLado()
domino-interfaz.js  → dibuja en pantalla el estado de la lógica
domino-controles.js → botones; une interfaz y lógica
domino-cursor.js    → cursor (independiente)
domino-instalable.js → registra sw.js para instalar la app (independiente)
```

La regla principal es que **`domino-logica.js` no sabe nada del HTML**: solo cambia el estado (manos, tablero, turno…) y la interfaz lo dibuja. Por eso las pruebas pueden cargar la lógica sola en Node.

No se usan módulos de JavaScript (`import`/`export`) a propósito: los navegadores no cargan módulos al abrir `index.html` con doble clic (`file://`), y el juego debe funcionar así, sin servidor.

## Tecnologías utilizadas

- HTML, CSS y JavaScript (sin librerías)
- DOM
- `localStorage`
- HTML Drag and Drop API
- Pointer Events
- Web Audio API
- PWA: manifest y service worker (app instalable y sin conexión)
- GitHub Actions (pruebas automáticas)
- ESLint, TypeScript (tipos con JSDoc) y Prettier (solo para desarrollar)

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
15. Desglose de puntos al final de cada ronda y barras de progreso hasta 100.
16. Cursor dinámico con forma de mano.
17. Pruebas automáticas de las reglas.
18. Modo 2 jugadores en el mismo dispositivo, con pantalla para pasar el turno sin ver la mano del otro.
19. Imágenes en WebP para una carga rápida.
20. Instalable como app en el móvil y el ordenador, y jugable sin internet.
21. Pruebas automáticas en GitHub con cada subida.
22. Código revisado con ESLint y con formato uniforme gracias a Prettier.
23. Tipos con JSDoc revisados por TypeScript, sin cambiar a TypeScript.
