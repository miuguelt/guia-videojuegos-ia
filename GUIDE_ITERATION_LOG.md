# GUIDE_ITERATION_LOG · Bitácora de Iteraciones

## Iteración 1 · 2026-11-19
- **Registro y estructura base:** Proyecto `guia-videojuegos-ia` registrado en DevBrain (puerto `34182`, perfil estático con `guide.manifest.json`, `deliverables.registry.json`, `WEB-DESIGN-BRIEF.md` y `ADR-001`).
- **Construcción del portal educativo:**
  - Paleta **Verde Salvia (Biofílica)** en modo claro predeterminado + modo oscuro suave (`Bosque Suave`) con tipografía fluida en `clamp()` / `rem`.
  - 11 páginas HTML offline-first (`index.html`, módulos 1 a 9 y `glosario.html`) con soporte `file://`, navegación en 4 pestañas metodológicas, flujo agnóstico en dos carriles (agente IA en IDE y chat web), prompts **CRTT+L**, listas de auditoría **V.E.R.A.**, estaciones `H01`–`H09` y **Portafolio de Evidencias** exportable en Markdown.
  - 9 simuladores deterministas en los 4 estados (`valido`, `invalido`, `vacio`, `reset`) compartidos vía UMD con `tests/portal.test.mjs` al 100 % de cobertura de funciones.
- **Construcción del proyecto base Godot 4 (`centinela-del-faro/`):**
  - Generador determinista de activos locales en Node (`tools/godot-asset-lib.cjs` + `tools/generate-godot-assets.mjs`) produciendo 7 sprites PNG y 3 efectos WAV reales.
  - 9 scripts GDScript 4 (`EstadoJuego`, jugador, dron FSM, cristal, baliza, HUD, coordinador de nivel, menú y pantalla final) y 9 escenas `.tscn` `format=3` validadas por `tests/godot-project.test.mjs`.
- **Ajustes y hallazgos durante la verificación:**
  - Ante cuota agotada (`429 RESOURCE_EXHAUSTED`) en `image-generator`, se generaron 10 ilustraciones vectoriales editoriales `img/*.svg` coherentes con la paleta Verde Salvia.
  - Tras la auditoría visual en navegador (`1440x900` y `390x844`), se ajustó `border-radius: 0.65rem` y `max-inline-size: 100%` en `.badge` dentro de `css/components.css` para mejorar el acabado de insignias largas en móvil.

## Iteración 2 · 2026-11-19 (Instalación local de Godot 4.7.2 y Blender 5.3.0 + validación real)
- Se descargaron, verificaron por SHA-256 e instalaron en modo usuario bajo `%LOCALAPPDATA%\Programs\` **Godot Engine 4.7.2** y **Blender 5.3.0**, agregando ambos al `PATH` de usuario y creando sus accesos directos en el Menú Inicio.
- Se ejecutó la importación real de activos (`--headless --import --quit`), carga de la escena principal con autoload `EstadoJuego` (`--headless --quit-after 3`) e instanciación completa + `_ready()` de las 9 escenas `.tscn` y 9 scripts `.gd` en Godot 4.7.2 sin errores ni advertencias.

## Iteración 3 · 2026-11-19 (Las 4 mejoras recomendadas de experiencia, 3D real y QA Godot)
- **Mejora 1 · Pipeline 3D real (Blender 5.3 + Godot 4):** Se creó `tools/generar_faro_blender.py` para modelar y exportar en segundo plano `centinela-del-faro/assets/models/faro_estilizado.glb` (292 triángulos, paleta Verde Salvia), acompañado de `centinela-del-faro/scripts/jugador_3d.gd` (`CharacterBody3D`), `centinela-del-faro/scenes/niveles/prototipo_3d.tscn` (`SpringArm3D` + `Camera3D` + `HUD`) y el bloque guiado en `modulo-8-salto-2d-a-3d.html`.
- **Mejora 2 · Suite headless de jugabilidad en Godot 4 (`npm run test:godot`):** Se implementó `centinela-del-faro/tests/test_jugabilidad.gd` junto con `tools/run-godot-tests.mjs`, alcanzando **21 aserciones `PASS:`** reales (guardado/corrupción JSON con `JSON.new().parse`, invulnerabilidad, FSM de patrulla/persecución/retorno, cristales/baliza en Zonas 1 y 2 e instanciación de `prototipo_3d.tscn`), con cero fugas `ObjectDB`.
- **Mejora 3 · Mini-juego Canvas espejo en Módulo 6:** Se desarrolló `js/core/mini-centinela-engine.js` (UMD, sin `setTimeout`/`setInterval`, 100 % cobertura de funciones, líneas y ramas en `tests/portal.test.mjs`) y `js/ui/mini-centinela-ui.js`, integrado dentro de `#m6-fase-3` en `modulo-6-construccion-centinela.html` con D-pad accesible, teclado `WASD`/flechas y simulación de impacto/reinicio.
- **Mejora 4 · Comparador equivalente en 4 motores y lanzador directo:** Se incorporó en `modulo-9-publicacion-multimotor.html` la sección independiente con 4 pestañas (`Godot 4`, `Unity C#`, `Phaser 3 TS`, `Unreal Engine 5 C++`), el script `abrir-en-godot.ps1` (editor, juego 2D o `-Scene3D`) y se actualizaron `README.md` y `centinela-del-faro/README.md`.

## Iteración 4 · 2026-11-29 (Cierre de brechas: Guía del Docente, Módulo 10 Multijugador y Módulo 11 IA de Enemigos)
- **Acompañante docente (`guia-docente.html`):** Se incorporó el manual paso a paso para instructores que aprenden a la par del grupo, con rutina de 4 pasos antes/durante clase, orden sugerido de apertura (M1–M11), preguntas guía, errores frecuentes en aula y protocolo en vivo con **CRTT+L + V.E.R.A.**.
- **Módulo 10 (`modulo-10-multijugador-red.html`):** Multijugador tradicional en red en Godot 4 (`ENetMultiplayerPeer`, `MultiplayerSpawner`, `MultiplayerSynchronizer`, `@rpc` y autoridad de servidor), Simulador 10 determinista (`evaluateMultiplayerLab`) y estación `H10`.
- **Módulo 11 (`modulo-11-ia-enemigos-navegacion.html`):** IA táctica de enemigos (`NavigationRegion2D`, `NavigationAgent2D`, `RayCast2D` y FSM de 5 estados con alerta justa), Simulador 11 determinista (`evaluateEnemyAiLab`) y estación `H11`.
- **Validación:** `npm run test:ci` en verde (`12/12`, `100 %` funciones y líneas), `Test-DevBrainEducationalGuide.ps1 -Strict`, `Test-GuideDeliverables.ps1 -Strict` (`11` estaciones), `Test-PromptCanon.ps1` y `Test-WebQuality.ps1` con `0` errores y `0` advertencias.

## Iteración 5 · 2026-11-29 (Coherencia 11 módulos/30 h, puente 2 tramos, Game Design, escalera A/B/C y laboratorios visuales)
- **Coherencia curricular y puente en 2 tramos (`index.html`, `README.md`, `guia-docente.html`, `glosario.html`, M1–M11):**
  - Se unificaron todas las insignias de M1–M11 a `Módulo X de 11`, el flujo `M1–M8 → M10–M11 → cierre en M9` (30 horas sugeridas en 5 etapas en el Diagrama 0.1) y los términos de Game Design y editor Godot 4 en `glosario.html` y `guia-docente.html`.
  - Se añadió en `index.html` la sección de **Ruta completa en 2 tramos**: **Tramo 1 (esta guía: Godot 4 + Game Design)** y **Tramo 2 opcional Web3** con enlace relativo `../guia-blockchain-videojuego-ia/index.html`.
- **Game Design, lectura de código y 8 micro-hitos (`modulo-3`, `modulo-5`, `modulo-6`, `modulo-7`):**
  - Módulo 3 incorporó el esquema MDA ligero, el bucle riesgo-recompensa, la elección guiada del segundo juego paralelo y la Regla de los 4 pasos de Diseño de Niveles (`img/nivel-4-pasos-diseno.svg`).
  - Módulo 5 incorporó la anatomía visual del editor (`img/godot4-editor-anatomia.svg`) y la guía de 5 minutos para leer `.gd`/`.tscn` y ajustar `@export` en el Inspector.
  - Módulo 6 completó los 8 micro-hitos en Fase 3 con pasos exactos en el editor, `img/godot4-senales-inspector.svg`, comparativa de diseño entre `zona_muelle.tscn` y `zona_torre.tscn` y lectura guiada de `jugador.gd` y `dron_patrulla.gd`. Módulo 7 añadió el protocolo de *playtesting* silencioso.
- **Escalera de 3 ejercicios (A/B/C) y laboratorios visuales en Canvas/Web Audio:**
  - Los 11 módulos (`M1`–`M11`) integraron `<section class="exercise-ladder">` con **Ejercicio A** (desarmar `centinela-del-faro/`), **Ejercicio B** (modificar con prompt CRTT+L incompleto) y **Ejercicio C** (avance paralelo de un segundo juego propio hasta itch.io).
  - Se crearon `js/core/simulators-visual.js` (UMD puro, cero `setTimeout`/`setInterval`), `js/ui/visual-labs-ui.js` y sus estilos en `css/components.css`, enlazando los contenedores interactivos en M1 (`#lab1-visual-canvas`), M3 (`#lab3-level-canvas`), M4 (`#lab4-sprite-preview` y `#lab4-audio-demo` Web Audio), M6 (`#lab6-signals-canvas`), M7 (`#lab7-feel-canvas`), M8 (`#lab8-springarm-canvas`) y M11 (`#lab11-ai-canvas`).
- **Ilustraciones SVG y estabilidad en pruebas Godot (`img/`, `centinela-del-faro/tests/test_jugabilidad.gd`):**
  - Se rotularon los 12 SVGs conceptuales existentes y se crearon 3 nuevos (`godot4-editor-anatomia.svg`, `godot4-senales-inspector.svg`, `nivel-4-pasos-diseno.svg`), sumando **16 SVGs válidos** (`15/16` con rótulos `<text>` en `es-CO`, además de la portada ilustrativa `portada-centinela-faro.svg`).
  - Se estabilizó `centinela-del-faro/tests/test_jugabilidad.gd` silenciando los reproductores `AudioCristal`, `AudioDano` y `AudioVictoria` antes de liberar las escenas (`0 / 10` fallos en prueba de estrés).
- **Validación verificada (#21):** `npm run test:ci` (`14/14` en verde, `100.00 %` funciones y líneas, `97.89 %` ramas; `simulators-visual.js` al `100.00 %` funciones/líneas y `96.53 %` ramas), `npm run test:godot` (`21/21 PASS:`, `GODOT_TESTS_PASSED`, cero fugas), `Test-PromptCanon.ps1` en verde (`Canon de prompts verificado: solo CRTT+L y V.E.R.A.`) y `Test-DevBrainEducationalGuide.ps1` (`"status": "passed"`, `0` errores, `0` advertencias).

## Iteración 6 · 2026-11-29 (Onboarding desde cero en Godot 4, juego en portada, empaquetado `.zip` y correcciones de usabilidad)
- **Manual visual de Godot 4 desde cero (`primeros-pasos-godot.html`):** Se creó la página dedicada (enlazada en el menú lateral de las 15 páginas HTML, en Inicio y en el Módulo 5) que explica qué herramienta cumple cada rol, cómo descargar e importar `project.godot`, los 5 paneles clave del editor, un experimento seguro de 3 minutos en el Inspector y cómo aplicar entregas de IA en Godot 4.
- **Portada renovada, juego en vivo y acceso directo al proyecto (`index.html`, `js/core/zip-bundle.js`, `js/data/centinela-bundle.js`, `tools/package-centinela-zip.ps1`):**
  - Se eliminó el hueco en blanco de ~290 px al inicio de `index.html` reubicando los anclajes vacíos al cierre y ocultándolos en CSS cuando están vacíos.
  - Se añadió la sección **«Por dónde empezar en 5 minutos»**, el mini-juego jugable de **Centinela del Faro** directo en Inicio (con auto-activación al hacer clic o usar `WASD`/Flechas y cruceta continua mejorada en `js/ui/mini-centinela-ui.js`), lanzadores locales en `localhost:8051` (`/api/teaching/guides/open-local` para abrir Godot 4 o la carpeta del juego) y generación determinista de `centinela-del-faro.zip` en navegador (`ZipBundle`) más `downloads/centinela-del-faro.zip`.
- **Comprensión desde cero, salto directo a simuladores y correcciones reales (`modulo-1`..`modulo-11`, `simulators-production.js`, `visual-labs-ui.js`):**
  - Los 11 módulos incorporaron en su Fase 1 el recuadro **«En palabras simples»** y el botón **`[data-jump-phase]`** para saltar directo a la Fase 3 y probar su simulador o laboratorio visual.
  - Se corrigió `evaluatePromptCrttlLab` en `js/core/simulators-production.js` para aceptar prohibiciones naturales (`No uses KinematicBody2D...`) y se reubicaron etiquetas/píldoras en `#lab6-signals-canvas` (`js/ui/visual-labs-ui.js`) evitando todo recorte o solapamiento.
- **Validación verificada (#22):** `npm run test:ci` (`14/14`, `100.00 %` funciones/líneas, `98.02 %` ramas), `npm run test:godot` (`21/21 PASS:` en Godot 4.7.2), `Test-PromptCanon.ps1`, `Test-DevBrainEducationalGuide.ps1 -Strict`, `Test-GuideDeliverables.ps1 -Strict`, `Test-WebQuality.ps1` (`37 archivos, 0 errores, 0 advertencias`) y verificación completa en navegador sobre `http://localhost:8051/guides/guia-videojuegos-ia/` (`0` errores de consola y `0` fallos de red).

## Iteración 7 · 2026-11-29 (Profundización técnica progresiva M1–M11, 2 laboratorios visuales extra y Zona 3 real en Godot 4)
- **Profundización progresiva en los 11 módulos (`modulo-1`..`modulo-11`, `js/core/quiz-engine.js`, `js/ui/quiz-ui.js`, `css/components.css`):**
  - Se integraron acordeones desplegables (`<details class="accordion-card">`) en la Fase 1 de `M1`–`M11` cubriendo coordenadas 2D/3D y vectores normalizados (`M1`), árbol de decisión de motor (`M2`), alcance de juego paralelo (`M3`), spritesheets e importación de píxel (`M4`), acciones `InputMap` y comandos literales de Git (`M5`), capas físicas `Layer/Mask` y lectura guiada de scripts (`M6`), lectura de errores reales y `CPUParticles2D` (`M7`), colisiones y luces en 3D (`M8`), exportación paso a paso a Windows e itch.io (`M9`), anatomía de `@rpc` y prueba de 2 ventanas locales (`M10`), y desglose real de la Zona 3 táctica (`M11`).
  - Cada módulo `M1`–`M11` incorporó en Fase 1 una comprobación rápida interactiva de 3 preguntas (`[data-quiz-block]`) respaldada por el módulo UMD puro `QuizEngine` (`js/core/quiz-engine.js`) y en Fase 3 soluciones desplegables (`<details class="solution-details">`) para los ejercicios A y B.
- **2 laboratorios visuales nuevos en Canvas (`js/core/simulators-visual.js`, `js/ui/visual-labs-ui.js`):**
  - `#lab1-vectors-canvas` en `M1` (`computeVectorExploration`) para comparar vectores diagonales `(1, 1)` sin normalizar frente a vector normalizado `0,71`.
  - `#lab6-layers-canvas` en `M6` (`evaluateCollisionLayers`) para visualizar máscaras binarias entre `Jugador` (Layer 2), `Muros` (Layer 1), `Cristales` (Layer 4) y `Enemigos` (Layer 8).
- **Evolución real de `centinela-del-faro/` en Godot 4.7.2 (`tools/godot-asset-lib.cjs`, `downloads/centinela-del-faro.zip`, `js/data/centinela-bundle.js`):**
  - Se generó la hoja animada `assets/sprites/guardiana_sheet.png` (128×32, 4 fotogramas; `8 PNG + 3 WAV`) conectada a `AnimatedSprite2D` en `jugador.tscn`/`jugador.gd`, `CPUParticles2D` (`Destello`) en `cristal_energia.tscn`/`cristal_energia.gd`, capas/máscaras explícitas en `project.godot` y entidades, y la nueva **Zona 3 táctica jugable** (`scenes/niveles/zona_faro_tactico.tscn` con `TileMapLayer`, malla horneada `NavigationRegion2D`, 5 cristales y 2 enemigos `DronTactico` en `scripts/dron_tactico.gd` con `NavigationAgent2D` y `RayCast2D`).
- **Validación verificada (#23):** `npm run package:game` (`centinela-del-faro.zip` 87 624 bytes y 64 archivos en `centinela-bundle.js`), `npm run test:ci` (`14/14` en verde, `100,00 %` funciones/líneas, `97,89 %` ramas), `npm run test:godot` (`29/29 PASS:`, `GODOT_TESTS_PASSED`), `Test-PromptCanon.ps1`, `Test-DevBrainEducationalGuide.ps1 -Strict`, `Test-GuideDeliverables.ps1 -Strict`, `Test-WebQuality.ps1` (`39 archivos, 0 errores, 0 advertencias`) y QA en navegador sobre `http://localhost:8051/guides/guia-videojuegos-ia/`.

## Iteración 8 · 2026-11-30 (Módulo 8 a nivel profesional, coherencia transversal y auditoría del workspace)

- **Código 3D de referencia corregido (`centinela-del-faro/`):** `scripts/jugador_3d.gd` pasó a calcular el movimiento **respecto a la base de la cámara aplanada sobre el plano del suelo**, que es el error número uno al pasar de 2D a 3D y que el propio módulo presentaba como enfoque profesional. Se añadieron gravedad desde `ProjectSettings`, salto con `is_on_floor()` y la acción `saltar`, giro interpolado con `lerp_angle()` con guarda para dirección casi vertical, capas `3d_physics` espejando las 2D, colisión real del faro, `AudioStreamPlayer3D` y un nodo con `visibility_range` como ejemplo de nivel de detalle.
- **Módulo 8 reescrito:** callout «cuándo NO pasar a 3D», tabla de equivalencias ampliada con animación y navegación, acordeones de escala y ejes Blender→Godot, elección de motor de render (Forward+ / Mobile / Compatibility), comparación antipatrón contra solución con los dos bloques de GDScript, SVG del presupuesto de fotograma, protocolo «malla de IA → producción» en siete pasos, acordeones de animación 3D con `AnimationTree` y de perfilado con los monitores de Godot, y un tercer prompt CRTT+L.
- **Era de la IA:** carril nuevo de generadores de malla y rigging en el Módulo 8 (Meshy, Tripo, Rodin, Mixamo, Rigify) y de imagen, voz y música en el Módulo 4, con el recuadro de licencias que antes no existía en ninguna página: el derecho depende del plan vigente **al generar**, «gratis» puede exigir atribución, y tener licencia no es ser dueño. Toda condición marcada `[POR CONFIRMAR]`.
- **Simulador 8 ampliado:** `evaluate2dTo3dLab` incorpora llamadas de dibujo, materiales únicos y plataforma objetivo con umbrales propios, y devuelve el reparto del fotograma en milisegundos. El modelo de costo es explícito: cada luz con sombra agrega un pase de render, de modo que una escena puede respetar todos los límites por separado y aun así no caber.
- **Hito H08 elevado de `conocimiento` a `desempeño`:** era el único hito avanzado en el que el aprendiz no construía ni medía nada. Ahora exige tres cifras tomadas del editor y el registro de origen y licencia de cada activo.
- **Cuatro laboratorios visuales nuevos** en los módulos que no tenían ninguno: comparador de motores por perfil (M2), auditor de los cinco pilares CRTT+L (M5), semáforo de publicación (M9) y reloj de sincronización en red con interpolación (M10), en `js/core/simulators-visual-extra.js` y `js/ui/visual-labs-extra-ui.js`.
- **Huecos estructurales cerrados:** M11 recibió el bloque de dos carriles de IA que era el único módulo sin él; M10 y M11, su segundo prompt CRTT+L; M9, M10 y M11, el botón de reinicio del chequeo. Los once módulos quedaron uniformes en carriles, prompts y reinicio.
- **Contenido que faltaba:** Git LFS y `.gitattributes` para binarios (M5), perfilado y presupuesto de fotograma (M7), plataformas objetivo y niveles de equipo (M9), navegación `NavigationRegion3D` y `NavigationAgent3D` como puente desde el Módulo 8 (M11).
- **Coherencia transversal:** 79 reemplazos llevaron el portal de «Godot 4.3» a «Godot 4.7 o superior», se unificó Blender 5.3 (el Módulo 8 citaba dos versiones en la misma página), se fijó «corte vertical» como forma canónica, se añadió `<meta name="description">` a las 15 páginas, fecha de vigencia visible en portada y guía docente, `role="status"` en la retroalimentación del chequeo y en el aviso de guardado, y `card-subtle` en los ejercicios de M1, M2, M4 y M5 para que el componente se vea igual en los once. El Módulo 8 pasó de 3 a 4 horas y el curso de 30 a 31, con la secuencia didáctica del manifiesto corregida (sumaba 24 frente a 30 declaradas).
- **Correcciones menores con efecto real:** el reinicio del visor `SpringArm3D` devolvía valores distintos a los iniciales; los informes de los simuladores usaban punto decimal en lugar de coma; `docs/architecture/README.md` contenía un carácter de control que rompía el enlace a las excepciones; `AGENTS.md` enlazaba dos documentos inexistentes; había dos ADR numerados `001`.
- **Documentación de arquitectura:** `ADR-003` registra la decisión de profundidad técnica 3D y el tratamiento de la IA generativa; `docs/architecture/exceptions.md` declara las excepciones vigentes al presupuesto modular; `docs/AUDITORIA_GUIAS_WORKSPACE.md` recoge la auditoría de las nueve guías educativas del workspace.
- **Contención horizontal en pantallas estrechas (Regla 7.4):** medir las 15 páginas a 320 px destapó un desbordamiento que ninguna compuerta detectaba, porque no es un problema de clases sino de cálculo de ancho mínimo. Una rejilla de una sola pista toma como mínimo el ancho de su contenido, así que un identificador como `ProjectSettings.get_setting("physics/3d/default_gravity")` o un bloque de GDScript estiraba el contenedor y arrastraba toda la página. Se corrigió en cuatro lugares: `minmax(0, 1fr)` en los 23 contenedores de una columna y en `.portal-shell`, `.grid-two` e `.ia-lanes`; `max-inline-size: 100%` en `pre`; `overflow-wrap: anywhere` en el código en prosa con su `text-layout-exception` declarada, porque `break-word` no reduce el ancho mínimo intrínseco; y `.btn-row > *` acotado para que una opción de chequeo con etiqueta larga baje de línea. Verificado en las **15 páginas y todas sus fases a 320, 390, 768, 1440, 1920 y 2560 px: cero desbordamientos**. La prueba 12 fija esas invariantes para que no vuelvan.
- **Validación medida:** `npm run test:ci` en verde (**17 pruebas**, **100,00 % funciones**, **100,00 % líneas**, **98,04 % ramas**); `npm run test:godot` con **43 aserciones `PASS:`** contra Godot Engine 4.7.2 y salida `GODOT_TESTS_PASSED`; `Test-PromptCanon.ps1` código `0`; `Test-GuideDeliverables.ps1 -Strict` (`status: passed`, 11 estaciones, portafolio activo); `Test-DevBrainEducationalGuide.ps1 -Strict` (`status: passed`, 0 errores, 0 advertencias); auditoría de la Regla 7.4 sobre 3 194 archivos del workspace sin ningún hallazgo en esta guía; `npm run package:game` regenerado (`89 943` bytes, 64 archivos sincronizados).

## Iteración 9 · 2026-11-30 (Carril de construcción desde cero y evidencia de producto)

Pregunta que originó la iteración: si el contenido guía de verdad al aprendiz en la **construcción**
de videojuegos. La ruta estaba completa en todo menos en el acto de construir, y lo medido fue
concreto: **1 de 15 páginas** traía pasos de editor, **6 de esos 8 bloques** estaban dentro de
acordeones cerrados, **ninguna página** enseñaba a crear un proyecto nuevo ni a declarar el Mapa de
Entrada, la suite de **43 aserciones** tenía **0 referencias** en el portal, y el hito de producto
`H06` pedía una nota de texto libre sobre la carpeta ya resuelta. La decisión completa está en
[`ADR-004`](docs/architecture/ADR/ADR-004-carril-de-construccion-desde-cero.md).

- **Rampa de entrada completada (`primeros-pasos-godot.html`):** paso nuevo para crear un proyecto
  en blanco con sus cuatro decisiones (nombre, carpeta vacía, renderizador `GL Compatibility` y por
  qué) y la primera escena en seis pasos: nodo raíz, hijo visible, guardar como `.tscn`, adjuntar
  script, fijar escena principal y la diferencia entre `F5`, `F6` y `F8`. Antes la página solo
  enseñaba a **importar** el proyecto terminado.
- **Los cinco bloqueos del minuto uno,** que no estaban en ninguna parte: SmartScreen bloqueando el
  ejecutable portable, «no hay escena principal definida», el aviso de conversión entre versiones
  4.x, la reimportación tras borrar `.godot/` y la sangría mixta al pegar código de un chat.
  Registrados como `ERR-09` a `ERR-13` en el glosario, que pasa de 8 a 13 bloqueos.
- **Módulo 6 reestructurado: de lectura guiada a construcción.** Los 8 bloques «Pasos en Godot 4»
  subieron al cuerpo visible de la Fase 3 y la «Lectura guiada» de `jugador.gd` y `dron_patrulla.gd`
  bajó a un acordeón, declarada como la respuesta para comparar **después** de intentar cada hito.
  El encabezado dejó de ofrecer «inspeccionarlo, jugarlo y recrearlo» como tres opciones
  equivalentes: la ruta es construir en carpeta propia.
- **Hito 0, que no tiene prompt:** proyecto, carpetas, las **6 acciones del Mapa de Entrada**, los
  **5 nombres de capas de física**, `git init` y el `PROJECT_CONTEXT.md` propio. Es lo único que la
  IA no puede hacer, y omitirlo deja al jugador del Hito 2 sin moverse **sin ningún error en rojo**.
- **Nueve bloques «Comprueba antes de seguir»** (Hito 0 al 8) con qué tecla presionar, qué debe
  verse u oírse, el fallo más probable con su causa, y qué verifica la suite automática.
- **La suite de pruebas deja de ser invisible:** el Módulo 6 enseña `npm run test:godot`, explica
  qué comprueban las aserciones y pide escribir la comprobación equivalente para la escena propia.
- **`H06` pasa de nota libre a evidencia de producto:** 4 campos (ruta del proyecto propio,
  resultado de las pruebas, tres capturas del juego propio y un *commit* por hito), 5 ítems de
  chequeo observables y un criterio que nombra los comportamientos exigidos. Misma corrección que la
  Iteración 8 aplicó a `H08`, ahora sobre el hito donde más pesaba. Registro en versión `2.5.0`.
- **El contrato del registro se renderiza en las 11 estaciones.** `js/registro-entregables.js` era
  código muerto que ninguna página cargaba: ahora `portal-ui.js` lo lee y pinta el criterio de
  aceptación, lo que el registro debe incluir y la lista de chequeo. El guardado no cambió, sigue
  siendo una nota por estación, para no partir el Portafolio exportable.
- **El juego propio del aprendiz recibe andamio:** carpeta `plantilla-juego-propio/` con el Hito 0
  resuelto (renderizador, resolución, 6 acciones, 5 capas, `.gitignore` y `PROJECT_CONTEXT.md` con
  huecos), dejando la escena principal y el Autoload sin definir **a propósito**. Nueva página
  `tu-segundo-juego.html` con las tres opciones del Módulo 3, los 6 hitos con criterio observable y
  mensaje de *commit*, y el hilo completo de qué avanza ese proyecto en cada módulo. El portal pasa
  de 15 a **16 páginas**, enlazadas desde las 16.
- **Herramienta de empaquetado generalizada:** `tools/package-centinela-zip.ps1` produce ahora dos
  paquetes y dos módulos de descarga offline (`CentinelaBundle` y `PlantillaBundle`), y
  `portal-ui.js` enruta cada botón al suyo con su propio mensaje de estado.
- **Defectos de contenido corregidos, lo que el portal enseñaba sin que existiera:**
  - El Ejercicio B del Módulo 8 afirmaba que el `.glb` del repositorio «trae tres animaciones en un
    `AnimationPlayer` importado». `faro_estilizado.glb` es un edificio estático, `tools/generar_faro_blender.py`
    no crea ninguna acción y **ninguna de las 12 escenas declara `AnimationPlayer`**. El ejercicio
    ahora parte de la verdad —`Jugador3D` es una cápsula sin animaciones— y empieza por comprobar
    qué trae el modelo que el aprendiz consiga, anotando los nombres reales de las pistas.
  - Los bloques «PROFESIONAL» de los módulos 6 y 8 eran fragmentos sin firma de función: un
    `return {}` suelto da error de parseo al pegarlo. Ahora son funciones completas y copiables,
    tomadas del código real (`_leer_diccionario_guardado()` y `direccion_relativa_a_camara()`).
  - `Tween` / `create_tween()` no aparecía en el portal **ni en el proyecto**, en una guía con un
    módulo dedicado al *game feel*. Entra como herramienta del tercer pilar en el Módulo 7, con las
    tres decisiones que lo hacen funcionar y dónde no usarlo, y se implementa en `cristal_energia.gd`
    como golpe de recogida.
  - El Módulo 1 presentaba `Input.get_vector("mover_izquierda", …)` **cuatro módulos antes** de que
    el Módulo 5 enseñara el Mapa de Entrada. Aviso en el sitio donde aparece el código.
  - `_process` y `_physics_process` se contrastaban sin regla de decisión. Ahora es explícita: si el
    resultado puede chocar con algo va en `_physics_process`; si solo se ve, en `_process`.
  - `change_scene_to_file` aparecía **una vez** en todo el portal, con cinco escenas que
    transicionan. Se explica en el Hito 7, junto con por qué el Autoload del Hito 1 es lo único que
    sobrevive al cambio de escena.
  - `AudioStreamPlayer` aparecía cuatro veces en el portal y **una sola en el módulo de audio**. El
    Módulo 4 añade los tres nodos de reproducción, el volumen en decibelios (y por qué `0` no es
    silencio), los buses y el bucle de música, que se activa en la importación y no en el nodo.
  - El HUD se enseñaba solo como `CanvasLayer`, sin anclas ni contenedores. El Hito 6 añade anclaje
    y `HBoxContainer`/`VBoxContainer`, porque la interfaz por coordenadas funciona en la pantalla
    del aprendiz y se desarma al exportar.
  - Las ramas del Módulo 8 (prototipo 3D) y del Módulo 10 (red, con **cero líneas de red** en el
    proyecto) no se declaraban como tales. Las dos lo declaran ahora: son prototipos aparte, el
    entregable del Módulo 9 sigue siendo el juego 2D y su evidencia es la decisión argumentada.
  - El título de la escalera se escribía de dos formas («Escalera de 3 ejercicios» en 7 módulos y
    «Escalera de práctica en 3 niveles» en 4), lo que hacía que una búsqueda por una de ellas
    pareciera revelar módulos sin escalera. Unificado en los once.
  - `centinela-del-faro/PROJECT_CONTEXT.md` nombraba `pantalla_victoria.gd` y `pantalla_derrota.gd`,
    que no existen. Corregido a `pantalla_final.gd`, con la suite de pruebas y la regla de
    interpolaciones documentadas.
- **Horas:** el Módulo 6 pasa de 4 a **6 horas** y el curso de 31 a **33**; la fase de apropiación
  del manifiesto, de 7 a 9. Construir no cabía en las 4 horas que bastaban para leer. Actualizado en
  el manifiesto, el catálogo, la portada, la guía docente y el README.
- **Guía docente:** recuadro nuevo sobre qué cambia en el Módulo 6 (el aprendiz construye en su
  carpeta y la referencia se queda cerrada), por qué el Hito 0 decide la clase y cómo usar los
  bloques de comprobación como ritmo de la sesión.
- **Prueba 13 nueva** (`tests/portal.test.mjs`): vigila la rampa de entrada, los `ERR-09` a
  `ERR-13`, el Hito 0 con sus 6 acciones y 5 capas, los 8 bloques de pasos de editor, los 9 de
  comprobación, que **ningún hito quede escondido en un acordeón**, el hilo de las 11 estaciones en
  la página del juego propio, que las 16 páginas la enlacen, que la plantilla declare entrada y
  capas y deje escena principal y Autoload sin definir, que `H06` exija 4 campos y 5 comprobaciones,
  la coherencia de horas entre manifiesto y catálogo, el título unificado de la escalera, y que
  `create_tween()` exista en el código y el Módulo 8 no afirme que el `.glb` trae animaciones.
- **Validación medida:** `npm run test:ci` en verde (**18 pruebas**, **100,00 % funciones**,
  **100,00 % líneas**, **98,05 % ramas**); `npm run test:godot` con **64 aserciones `PASS:`** contra
  Godot Engine 4.7.2 y salida `GODOT_TESTS_PASSED` (43 previas más 21: el golpe de recogida
  interpolado, las 6 acciones de entrada y los 5 nombres de capa del Hito 0, el reinicio de partida
  del Hito 8 y el refresco reactivo del HUD del Hito 6); `Validate-HtmlCodeBlocks.ps1 -Mode audit` sobre 16
  archivos con 0 incidencias; `Test-PromptCanon.ps1` código `0`;
  `Test-DevBrainEducationalGuide.ps1 -Strict` (`status: passed`, 0 errores, 0 advertencias);
  `Test-GuideDeliverables.ps1 -Strict` (`status: passed`, 11 estaciones, portafolio activo);
  auditoría estática de la Regla 7.4 con 0 hallazgos y auditoría visual de las **16 páginas en 112
  vistas (320, 390, 768, 1440, 1920 y 2560 px) con 0 hallazgos**; `npm run package:game` regenerando
  `centinela-del-faro.zip` (`90 791` bytes, 64 archivos) y `plantilla-juego-propio.zip`
  (`7 585` bytes, 10 archivos).
- **Pendiente que esta iteración no cierra:** el recorrido de extremo a extremo con una persona
  aprendiz real. Ahora está acotado: partir de `plantilla-juego-propio/` y llegar al Hito 2 con un
  jugador que se mueve, sin abrir la carpeta de referencia. Si algún paso obliga a mirar la
  solución, ese paso está incompleto.


## Iteración 10 · 2026-11-30 (GDD descargable, recuadros «Para comprender mejor» y Ruta Profesional)
- **GDD descargable de «Centinela del Faro» y plantilla en blanco:**
  - `downloads/gdd-centinela-del-faro.html`: documento offline-first e imprimible (`@media print` para guardar como PDF desde el navegador) con las 13 secciones del juego ejemplo alineadas con el Módulo 3 y `centinela-del-faro/PROJECT_CONTEXT.md`.
  - `downloads/plantilla-gdd.md`: plantilla en blanco para que cada persona redacte el GDD de su propio proyecto.
  - Enlaces directos incorporados en `modulo-3-gdd-vertical-slice.html`.
- **Recuadros didácticos en los 11 módulos:**
  - Se añadió el bloque `data-comprender-mejor` («Para comprender mejor») en `modulo-1` a `modulo-11` con una analogía del concepto central y la sección verificable «¿Cómo sé que lo hice bien?».
- **Ruta Profesional (`ruta-profesional.html`):**
  - Nueva página final del portal enlazada desde la barra lateral, `index.html`, `modulo-9-publicacion-multimotor.html` y `modulo-11-ia-enemigos-navegacion.html`.
  - Recorre las 7 fases del ciclo de vida (concepción, preproducción/GDD, prototipo, producción por hitos, pruebas/QA, lanzamiento y mantenimiento) con entregable, errores comunes, 2 diagramas SVG inline del flujo, tabla comparativa «Bien hecho» frente a «Mal hecho», 5 plantillas descargables en `downloads/` (`plantilla-gdd.md`, `plan-hitos-backlog.md`, `plan-pruebas-qa.md`, `checklist-lanzamiento.md`, `postmortem.md`) y autoevaluaciones deterministas sin `setTimeout` (`js/core/route-assessment.js` + `js/ui/route-ui.js`).
  - `deliverables.registry.json` registra la autoevaluación de la ruta (`RUTA-AUTOEVAL`) como evidencia opcional (`required: false`).
- **Validación medida:** `npm run test:ci` en verde (**25 pruebas**, **99,95 % funciones**, **97,94 % líneas**, **100,00 % ramas**, incluyendo `tests/ruta.test.mjs`), `Test-PromptCanon.ps1` código `0`, `Validate-HtmlCodeBlocks.ps1 -Mode audit` sobre `18` archivos con `0` incidencias, `Test-WebQuality.ps1` sobre `47` archivos con `0` errores y `0` advertencias, `Test-DevBrainEducationalGuide.ps1 -Strict` (`status: passed`), `Test-GuideDeliverables.ps1 -Strict` (`status: passed`) y `text-layout-audit.mjs --fail-on-violations` código `0`.

## Iteración 11 · 2026-11-30 (Prototipado rápido de niveles / Greyboxing con IA controlada)
- **Módulo 3 (`modulo-3-gdd-vertical-slice.html`):**
  - Se incorporó la sección práctica **«Cómo prototipar niveles rápido (*Greyboxing* antes del arte)»** con las 3 métricas espaciales mínimas (tamaño del jugador, ancho mínimo de pasillo de `2,5×` a `3×` y zona segura inicial) y nota de equivalencia 3D con `CSGBox3D` hacia el Módulo 8.
  - Se añadió el **Prompt CRTT+L #3** de prototipado controlado en 2 pasos: primero boceto ASCII + JSON validado contra métricas y la Regla de los 4 pasos, y luego traducción controlada a bloques `StaticBody2D` + `ColorRect` sin inventar mecánicas ni romper rutas `res://`.
  - Se amplió el Constructor visual de nivel 8×5 con el botón `#lab3-level-export` y el visor `#lab3-level-export-box` mediante `exportLevelGridSketch` (`js/core/simulators-visual.js` y `js/ui/visual-labs-ui.js`).
- **Módulo 6 y Glosario (`modulo-6-construccion-centinela.html`, `glosario.html`):**
  - Se enlazó el flujo de *greyboxing* en 2 pasos con la construcción de `zona_muelle.tscn` y `zona_torre.tscn` en Godot, y se añadió la definición de *Greyboxing* (Bloqueo geométrico) al glosario.

## Iteración 12 · 2026-12-01 (Práctica paso a paso en Godot 4 M1–M11, Estudio offline de `.wav` y buses de audio)
- **Estudio Offline de Efectos `.wav` (`js/core/audio-synth.js`, `js/ui/audio-synth-ui.js`, `modulo-4-arte-ui-audio.html`):**
  - Se creó el motor puro UMD `GuideAudioSynth` (sin `setTimeout`, 5 preajustes, validación en los 4 estados `valido`/`invalido`/`vacio`/`reset`, síntesis PCM 16-bit mono `RIFF`/`WAVE` a 22050 Hz y generador de fragmento GDScript 4).
  - En el Módulo 4 se integraron las 3 vías de obtención/generación de audio (estudio offline descargable en `.wav`, herramientas gratuitas `jsfxr`/Audacity/script local, e IA/bancos `CC0`), junto con **3 ejemplos completos en Godot 4** (`AudioStreamPlayer`, `AudioStreamPlayer2D`, música `.ogg` en bucle con buses `Master`, `Musica` y `Efectos` y `AudioServer`), Prompt CRTT+L #3 y mini-receta de `AnimatedSprite2D` + `CanvasLayer`.
- **Bloques uniformes «Manos a la obra en Godot 4» (`modulo-1`..`modulo-11`):**
  - Se añadió el bloque `data-godot-hands-on` en la Fase 3 de los 11 módulos combinando pasos en el editor Godot 4, fragmento GDScript 4 o escena mínima, prompt **CRTT+L** replicable en el proyecto propio y comprobación observable (`F5`/`F6`).
- **Buses de audio en proyectos Godot (`centinela-del-faro/default_bus_layout.tres`, `plantilla-juego-propio/default_bus_layout.tres`):**
  - Se configuró la disposición de buses `Master`, `Musica` y `Efectos` en ambos `project.godot` y se regeneraron los paquetes descargables `.zip` y `*-bundle.js` mediante `npm run package:game`.

## Iteración 13 · 2026-12-01 (13 diagramas técnicos SVG, 5 ilustraciones editoriales PNG y UX de «Manos a la obra en Godot 4»)
- **5 ilustraciones editoriales raster en paleta Verde Salvia (`img/*.png`):**
  - Se generaron y exportaron en formato PNG (`1280×720`, sin texto incrustado) `hero-faro-editorial.png` (`index.html`), `primeros-pasos-estudio.png` (`primeros-pasos-godot.html`), `m4-estudio-audio-arte.png` (`modulo-4-arte-ui-audio.html`), `m6-centinela-escena.png` (`modulo-6-construccion-centinela.html`) y `m8-faro-3d-escena.png` (`modulo-8-salto-2d-a-3d.html`).
- **13 diagramas técnicos SVG inline adaptables a modo claro y oscuro:**
  - Se añadió 1 diagrama técnico SVG con variables `var(--...)` dentro de `[data-godot-hands-on]` en cada uno de los 11 módulos (`M1`–`M11`), más el mapa conceptual de las 6 piezas de Godot 4 en `glosario.html` y la línea de tiempo visual del Hito 0 al Hito 6 en `tu-segundo-juego.html`.
- **Diseño dedicado de lectura y copia rápida (`css/components.css`, `js/ui/portal-ui.js`):**
  - Tarjeta acentuada para `[data-godot-hands-on]`, insignia de tiempo estimado (`.hands-on-header`), círculos numerados en pasos, teclas físicas `<kbd>` y función `enhanceHandsOnCodeBlocks()` para dotar de botón **Copiar código** a cada bloque GDScript 4 sin usar `setTimeout`.

## Iteración 14 · 2026-12-01 (Claridad pedagógica ampliada, orden recomendado en menú lateral, licencias oficiales verificadas y `favicon.svg`)
- **Navegación lateral coherente en las 17 páginas HTML:** se ubicó `9. Publicar y Transferir (Cierre)` después de `10. Multijugador en Red` y `11. IA de Enemigos` (respetando el flujo pedagógico `M1–M8 → M10–M11 → cierre M9` sin cambiar las URLs existentes), se reordenó igual el grid de tarjetas en `index.html` y se promovió `Siguiente: Ruta Profesional →` como acción primaria en el cierre de `modulo-9-publicacion-multimotor.html`.
- **Orientación desde cero y autocomprobación (`index.html`, `primeros-pasos-godot.html`, `tu-segundo-juego.html`):**
  - Se añadió en `index.html` el **Mapa rápido de páginas según tu necesidad** para distinguir al primer vistazo rampa de inicio, módulos, juego propio, glosario y ruta profesional/docente.
  - Se incorporó la **Comprobación rápida antes de pasar al Módulo 1** en `primeros-pasos-godot.html` y se corrigieron giros `es-CO` (`Pulsas` → `Presionas`).
  - Se añadió la **Prueba de fuego sin mirar la solución (Hito 0 → Hito 2)** en `tu-segundo-juego.html` con pasos exactos en el editor y 4 diagnósticos inmediatos.
- **Licencias verificadas y micro-glosas en lenguaje llano (`modulo-4-arte-ui-audio.html`, `modulo-8-salto-2d-a-3d.html`):**
  - Se verificaron en fuentes oficiales (`2026-12-01`) las condiciones de uso comercial y plan gratuito de Meshy, Tripo, Hyper3D Rodin y Adobe Mixamo, se explicaron *PBR*, *rigging* y *topología de cuadriláteros* en lenguaje llano y se corrigieron las erratas `rigea` y `Si te salta uno`.
- **Cero `404` por favicon (`img/favicon.svg` + 18 páginas HTML):** se creó el icono SVG offline en paleta Verde Salvia y se enlazó en todas las páginas del portal y en `downloads/gdd-centinela-del-faro.html`, con validación automatizada en `tests/portal.test.mjs`.

## Iteración 15 · 2026-12-01 (Rediseño didáctico en doble capa, mapas mentales visuales, 8 PNG editoriales nuevos y coherencia documental)
- **Doble capa explícita (*Ruta Esencial* + *Profundización*) en los 11 módulos (`modulo-1`..`modulo-11`, `css/components.css`):**
  - Se incorporó al inicio de la Fase 1 de cada módulo la tarjeta visual `[data-mental-map]` (`.mental-map-card`) con insignias `.layer-pill-essential` / `.layer-pill-depth` y 4 micro-pasos escaneables (`Qué traes → Qué ocurre → Qué cambia en el juego → Siguiente paso`) para formar una imagen mental clara del proceso sin perder profundidad técnica.
  - Se diferenciaron visualmente los acordeones técnicos avanzados con `.accordion-card.depth-card` e insignia `Profundización` para separar lo indispensable de la referencia extendida.
- **Cobertura editorial PNG al 100 % en los 11 módulos (`img/`):**
  - Se generaron y exportaron 8 nuevas ilustraciones editoriales PNG (`1280×720`, paleta Verde Salvia, sin texto incrustado): `m1-gameloop-escena.png`, `m2-motores-taller.png`, `m3-vertical-slice-plano.png`, `m5-flujo-ia-git-escena.png`, `m7-gamefeel-laboratorio.png`, `m9-publicacion-mundos.png`, `m10-red-servidor-clientes.png` y `m11-ia-tactica-escena.png` (sumando **13 ilustraciones PNG** junto a las 5 previas).
- **Coherencia documental (`deliverables.registry.json`, `guide.manifest.json`, `tests/portal.test.mjs`):**
  - Se corrigió la desalineación entre `artifacts`, `submission.competencyMap` y `guide.manifest.json` para `H08` (`desempeño`), `H10` (`desempeño`) y `H11` (`producto`), blindando la coherencia y la doble capa con la nueva **Prueba 15** en `tests/portal.test.mjs`.
- **Validación medida:** `npm run test:ci` en verde (**27/27 pruebas**, **100,00 % funciones**, **99,90 % líneas**, **97,38 % ramas**); `npm run test:godot` con **64 aserciones `PASS:`** (`GODOT_TESTS_PASSED`); `Test-PromptCanon.ps1` código `0` y auditoría de bloques HTML sin incidencias.
