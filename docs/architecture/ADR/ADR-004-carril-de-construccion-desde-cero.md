# ADR-004: El carril de construcción desde cero y la evidencia de producto

- **Fecha:** 2026-11-30
- **Estado:** Aceptado
- **Extiende:** ADR-002 (portal educativo offline-first) y el criterio de evidencia que ADR-003 abrió
  para el hito H08.

## Contexto

Una revisión del portal con una pregunta concreta —si el material guía de verdad al aprendiz en la
**construcción** de videojuegos— encontró que la ruta estaba completa en todo menos en el acto de
construir. Lo medido:

- **Una sola de las 15 páginas traía pasos de editor.** Los 8 bloques «Pasos en Godot 4» del Módulo
  6 son correctos y específicos, pero seis de los ocho vivían dentro de `details.accordion-card`
  cerrados, y el encabezado del módulo ofrecía «inspeccionarlo, jugarlo con F5 y recrearlo» como
  tres opciones equivalentes. La ruta visible era leer.
- **Nadie enseñaba a empezar.** Ninguna página explicaba crear un proyecto nuevo, elegir
  renderizador, añadir un nodo, adjuntar un script, guardar una escena, declarar el Mapa de Entrada
  ni nombrar las capas de física. `primeros-pasos-godot.html` enseñaba a *importar* el proyecto
  terminado. Los hitos 2, 4 y 5 daban por existentes las 6 acciones de entrada y las 5 capas, que
  solo existen porque vienen en `centinela-del-faro/project.godot`.
- **El instrumento de verificación era invisible.** `tests/test_jugabilidad.gd` tenía 43 aserciones
  sobre exactamente lo que el aprendiz construye, y **cero referencias en las 15 páginas**.
- **La evidencia del hito de producto no exigía producto.** `H06` declaraba un solo campo de texto
  libre y dos ítems de chequeo, y sus instrucciones pedían «recorrer los 8 micro-hitos guiados sobre
  `centinela-del-faro/`», es decir, sobre la carpeta ya resuelta. Los `checklist` y `criterion` del
  registro no se renderizaban en ninguna página.
- **El juego propio del aprendiz no tenía andamio.** El Ejercicio C aparece en los once módulos y
  pide construir un segundo juego sin plantilla, sin criterio de aceptación y sin verificación. Las
  tres opciones concretas se nombraban en el Módulo 3 y nunca más.

Ninguna auditoría previa lo había detectado porque todas miden presencia de artefactos y cobertura
de funciones. `docs/AUDITORIA_GUIAS_WORKSPACE.md` lo advierte de su propio método: «las columnas
miden presencia, no calidad».

## Decisión

**1. El Módulo 6 pasa de lectura guiada a construcción, y la referencia pasa a ser la respuesta.**
Los ocho bloques de pasos de editor suben al cuerpo visible de la Fase 3 y la «Lectura guiada» de
`jugador.gd` y `dron_patrulla.gd` baja a un acordeón, declarada como solución para comparar después
de intentar cada hito. Es la mecánica que ADR-003 fijó para lo avanzado, aplicada al contrario:
aquí lo que no debe abrirse primero es la respuesta.

**2. Se añade el Hito 0, que no tiene prompt.** Crear el proyecto con `GL Compatibility`, las
carpetas que los prompts nombran, las 6 acciones del Mapa de Entrada, los 5 nombres de capas de
física, `git init` y el `PROJECT_CONTEXT.md` propio. Es la única parte del trabajo que la IA no
puede hacer, y omitirla produce el fallo más silencioso del proyecto: el jugador del Hito 2 no se
mueve y no aparece ningún error en rojo.

**3. Cada hito cierra con «Comprueba antes de seguir»,** con cuatro datos: qué tecla presionar, qué
debe verse u oírse, el fallo más probable con su causa, y qué verifica la suite automática. El
criterio es observable, no una casilla de conformidad.

**4. La suite de pruebas se vuelve una herramienta del aprendiz.** El Módulo 6 enseña
`npm run test:godot`, explica qué comprueban las aserciones y —en el Ejercicio B aplicado a
verificar en lugar de a construir— pide escribir la comprobación equivalente para la escena propia.

**5. `H06` pasa de nota libre a evidencia de producto.** Cuatro campos (ruta del proyecto propio,
resultado de las pruebas, tres capturas del juego propio y un *commit* por hito), cinco ítems de
chequeo observables y un criterio que nombra los comportamientos exigidos. Es la misma corrección
que ADR-003 aplicó a `H08`, sobre el hito donde más importaba.

**6. El contrato del registro se renderiza en las once estaciones.** `js/registro-entregables.js`
dejaba de ser código muerto: `portal-ui.js` lo lee y pinta el criterio de aceptación, lo que el
registro debe incluir y la lista de chequeo. Antes ese contrato existía solo en el JSON y ningún
aprendiz lo veía. El flujo de guardado no cambia: sigue siendo una nota por estación en
`localStorage`, para no partir el Portafolio exportable.

**7. El juego propio del aprendiz recibe andamio y página propia.** `plantilla-juego-propio/` trae
el Hito 0 resuelto y deja la escena principal y el Autoload sin definir **a propósito**, porque son
los hitos 1 y 6. `tu-segundo-juego.html` reúne las tres opciones del Módulo 3, los seis hitos con su
criterio observable y su mensaje de *commit*, y el hilo completo de qué avanza ese proyecto en cada
módulo. El paquete descargable se genera desde la misma herramienta que el del juego base.

**8. La rampa de entrada se completa en `primeros-pasos-godot.html`:** crear un proyecto en blanco
con sus cuatro decisiones, la primera escena en seis pasos (nodo raíz, hijo visible, guardar,
adjuntar script, escena principal, `F5`/`F6`/`F8`), y los cinco bloqueos del minuto uno, que se
registran como `ERR-09` a `ERR-13` en el glosario. Entre ellos, la sangría por tabulación de
GDScript, que no es sintaxis para escribir sino un riesgo al **pegar** lo que la IA devuelve, y que
antes aparecía una sola vez en todo el portal.

**9. El Módulo 6 pasa de 4 a 6 horas; el curso, de 31 a 33.** La fase de apropiación sube de 7 a 9
horas. Construir no cabía en las 4 horas que bastaban para leer.

**10. Se corrige lo que el portal enseñaba sin que existiera.**

| Defecto | Corrección |
|---|---|
| El Ejercicio B del Módulo 8 afirmaba que el `.glb` del repositorio «trae tres animaciones en un `AnimationPlayer` importado». `faro_estilizado.glb` es un edificio estático y ninguna de las 12 escenas declara `AnimationPlayer`. | El ejercicio parte de la verdad —`Jugador3D` es una cápsula sin animaciones— y empieza por comprobar qué trae el modelo que el aprendiz consiga, anotando los nombres reales de las pistas. |
| Los bloques «PROFESIONAL» de los módulos 6 y 8 eran fragmentos sin firma de función: un `return {}` suelto da error de parseo al pegarlo. | Ahora son funciones completas y copiables, tomadas del código real (`_leer_diccionario_guardado()` y `direccion_relativa_a_camara()`). |
| `Tween` / `create_tween()` no aparecía en el portal ni en el proyecto, en una guía con un módulo dedicado al *game feel*. | Entra como herramienta del tercer pilar en el Módulo 7 y se implementa en `cristal_energia.gd` como golpe de recogida, con dos aserciones nuevas que comprueban el comportamiento. Un repaso posterior del Módulo 6 destapó que cuatro de los nueve bloques «Comprueba antes de seguir» afirmaban cosas que la suite no verificaba: se añadieron las aserciones faltantes (las 6 acciones de entrada y los 5 nombres de capa del Hito 0, el refresco reactivo del HUD del Hito 6 y el reinicio de partida del Hito 8) en lugar de rebajar el texto. La suite pasa de 43 a 64 aserciones. |
| El Módulo 1 presentaba `Input.get_vector("mover_izquierda", …)` cuatro módulos antes de que el Módulo 5 enseñara el Mapa de Entrada. | Un aviso en el sitio donde aparece el código, apuntando al Hito 0. |
| `_process` y `_physics_process` se contrastaban sin regla de decisión. | Regla explícita: si el resultado puede chocar con algo, va en `_physics_process`; si solo se ve, en `_process`. |
| `change_scene_to_file` aparecía una vez en todo el portal, con cinco escenas que transicionan. | Se explica en el Hito 7, junto con por qué el Autoload del Hito 1 es lo único que sobrevive al cambio. |
| `AudioStreamPlayer` aparecía cuatro veces en el portal y **una sola en el módulo de audio**. | El Módulo 4 añade los tres nodos de reproducción, el volumen en decibelios (y por qué `0` no es silencio), los buses y el bucle de música, que se activa en la importación y no en el nodo. |
| El HUD se enseñaba solo como `CanvasLayer`, sin anclas ni contenedores. | El Hito 6 añade anclaje y `HBoxContainer`/`VBoxContainer`, porque colocar interfaz por coordenadas funciona en la pantalla del aprendiz y se desarma al exportar. |
| Las ramas del Módulo 8 (prototipo 3D) y del Módulo 10 (red) no se declaraban como tales, y el Módulo 10 pedía construir multijugador sobre un proyecto con cero líneas de red. | Las dos lo declaran explícitamente: son prototipos aparte, el entregable del Módulo 9 sigue siendo el juego 2D, y su evidencia es la decisión argumentada. |
| El título de la escalera se escribía de dos formas, lo que hacía que una búsqueda por una de ellas pareciera revelar módulos sin escalera. | Unificado en los once. |
| `PROJECT_CONTEXT.md` del juego base nombraba `pantalla_victoria.gd` y `pantalla_derrota.gd`, que no existen. | Corregido a `pantalla_final.gd`, con la suite de pruebas y la regla de interpolaciones documentadas. |

## Alternativas descartadas

- **Dejar el Módulo 6 como estaba y solo endurecer la evidencia.** Pedir pruebas de una construcción
  que el material no guía produce aprendices bloqueados, no aprendices que construyen.
- **Enseñar sintaxis de GDScript.** Contradice la tesis del portal, que es dirigir la IA con CRTT+L
  y verificar con V.E.R.A. La excepción es la sangría por tabulación, que es un riesgo al pegar y no
  una habilidad de escritura, y por eso entra en la rampa de entrada y no como una lección.
- **Publicar instantáneas del proyecto por hito** (una rama o carpeta con el estado esperado tras
  cada micro-hito). Resuelve el atasco y elimina el aprendizaje: con el estado siguiente disponible,
  nadie termina el hito actual. La referencia completa cumple ese papel de rescate sin invitar a
  saltarse el paso.
- **Soportar varios campos de evidencia por estación en el almacenamiento.** Obligaría a cambiar la
  serialización de `evidenceNotes` y el Portafolio exportable. Los campos del registro se renderizan
  como lo que el registro debe incluir, y lo observable se marca con casillas; el guardado sigue
  siendo una nota por estación.
- **Un cuarto ejercicio en la escalera.** La prueba de coherencia estructural exige exactamente tres
  pasos en los once módulos, como ya había descartado ADR-003.

## Consecuencias

- *Positivas:* el aprendiz construye en su propia carpeta desde un proyecto vacío y puede comprobar
  cada hito sin depender de que alguien se lo revise; el juego propio deja de ser un enunciado
  repartido en once páginas; el contrato de evidencia es visible donde se llena; y lo que el portal
  enseña existe en el código, con pruebas que lo comprueban.
- *Negativas:* el Módulo 6 ocupa dos horas más de clase y el curso llega a 33 horas; hay una página
  y una carpeta más que mantener, y `plantilla-juego-propio/project.godot` duplica a propósito la
  configuración de entrada y capas del juego base, así que un cambio en esas acciones hay que
  aplicarlo en los dos sitios. La prueba 13 vigila esa duplicación.
- *Pendiente:* la prueba de recorrido de extremo a extremo con una persona aprendiz real sigue sin
  ejecutarse. Ahora es más fácil de acotar: basta partir de la plantilla y llegar al Hito 2 sin
  abrir la carpeta de referencia.
