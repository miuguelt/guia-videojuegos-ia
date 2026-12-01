# Auditoría de las guías educativas del workspace

**Fecha:** 30 de noviembre de 2026
**Alcance:** las nueve guías educativas de `_projects`, medidas con los mismos criterios con los que
se revisó `guia-videojuegos-ia`.
**Naturaleza:** análisis y recomendaciones. Solo se modificó `guia-videojuegos-ia`; las otras ocho
guías se midieron sin tocarlas.

## Cómo se midió

Un barrido estático sobre todas las páginas de cada guía contó: artefactos de gobernanza de la
Regla 10.3, laboratorios con clasificación declarada, preguntas de comprobación, carriles de trabajo
con IA, prompts, estaciones de evidencia, metadatos de descripción, enlaces de salto accesibles,
dependencias externas, scripts de módulo, temporizadores en JavaScript, léxico fuera del español de
Colombia, fecha de vigencia visible y herramientas de IA nombradas.

Lo que el barrido **no** mide: calidad pedagógica, exactitud de los contenidos y claridad de la
redacción. Un número alto de laboratorios no garantiza que enseñen bien. Las cifras sirven para
priorizar dónde mirar, no para calificar.

## Panorama

| Guía | Páginas | Palabras | Gobernanza | Labs | Preguntas | Carriles IA | Prompts | Estaciones | Con descripción |
|---|---:|---:|:---:|---:|---:|---:|---:|---:|:---:|
| `guia-videojuegos-ia` | 15 | 35 351 | 7/7 | 22 | 33 | 26 | 23 | 11 | 15/15 |
| `guia-blockchain-videojuego-ia` | 16 | 14 379 | 7/7 | 8 | 0 | 0 | 18 | 0 | 0/16 |
| `copilot365-guia` | 8 | 47 684 | 7/7 | 1 | 0 | 0 | 36 | 0 | 0/8 |
| `guia-notebooklm` | 28 | 35 630 | 7/7 | 0 | 0 | 0 | 0 | 0 | 15/28 |
| `guia-teams` | 3 | 53 682 | 7/7 | 24 | 0 | 0 | 0 | 0 | 3/3 |
| `guia-antigravity-sdk` | 8 | 6 968 | 7/7 | 0 | 0 | 0 | 0 | 0 | 0/8 |
| `guia-gemini-antigravity` | 7 | 3 526 | 7/7 | 0 | 0 | 0 | 0 | 0 | 0/7 |
| `Guia IA para Administrativos` | 203 | 441 466 | 7/7 | 80 | 0 | 0 | 0 | 0 | 10/203 |
| `capacitacion-ia` | 3 | 14 321 | 7/7 | 0 | 0 | 0 | 10 | 0 | 2/3 |

**Lo primero que salta:** las nueve guías tienen los siete artefactos de gobernanza. La suite de la
Regla 10.3 está adoptada en todo el workspace, y eso es sólido.

**Lo segundo:** `guia-videojuegos-ia` es la única con **preguntas de comprobación (33), carriles de
trabajo con IA (26) y estaciones de evidencia (11)**. Las otras ocho tienen cero en al menos dos de
esas tres columnas. No es que estén mal construidas: es que el patrón pedagógico que esta guía
desarrolló —comprobar, ofrecer dos carriles de trabajo con IA y recoger evidencia por hito— no se
propagó al resto.

## Hallazgos por prioridad

### 1. Dependencia externa que rompe el uso sin red — `Guia IA para Administrativos`

Veinte páginas cargan `https://cdn.plot.ly/plotly-2.35.2.min.js` desde internet. Están todas en
`docs/lectura/materiales--ia--lab-*`, es decir, materiales de laboratorio, no las páginas del portal.
Aun así, en un aula sin red o detrás de un firewall institucional esas páginas se abren sin sus
gráficos y el aprendiz no ve el resultado que la actividad espera.

**Qué hacer:** descargar la biblioteca a la carpeta de la guía y referenciarla de forma relativa, o
sustituir los gráficos por SVG generados en el momento de preparar el material. Es el único hallazgo
del workspace que impide cumplir el requisito de funcionar sin red.

### 2. Scripts de módulo que no funcionan bajo `file://`

- `guia-blockchain-videojuego-ia`: dos, en `arena-de-reliquias/app/index.html` y su compilación en
  `dist/`. **Matiz importante:** no son páginas del portal, sino una aplicación aparte construida con
  herramientas web. Para esa aplicación, `type="module"` es correcto; lo que no corresponde es
  contarla como parte del portal offline-first.
- `guia-teams`: uno, en `index.dev.html`. Es un archivo de desarrollo, no la página publicada.

**Qué hacer:** nada en el código. Lo que falta es declarar el límite: dejar escrito en el `AGENTS.md`
de cada guía qué carpetas son portal offline-first y cuáles son aplicaciones de ejemplo con sus
propias reglas. Hoy una auditoría automática no puede distinguirlo y genera alarmas falsas.

### 3. Páginas sin metadato de descripción

`Guia IA para Administrativos` (193 de 203), `guia-notebooklm` (13 de 28), `copilot365-guia` (8 de 8),
`guia-blockchain-videojuego-ia` (16 de 16), `guia-antigravity-sdk` (8 de 8) y
`guia-gemini-antigravity` (7 de 7).

**Qué hacer:** una línea `<meta name="description">` por página, con lo que esa página enseña. Es
mecánico, mejora la búsqueda dentro del material y ayuda a quien comparte un enlace suelto. En
`guia-videojuegos-ia` se resolvió en una sola pasada.

### 4. Material sin fecha de vigencia

Siete de las nueve guías no dicen en ninguna parte cuándo se revisaron ni contra qué versiones de
herramientas. En material sobre IA, donde las herramientas y sus condiciones cambian cada pocos
meses, el lector no tiene cómo saber si lo que lee sigue siendo cierto.

**Qué hacer:** una línea visible en la portada con el mes de revisión y las versiones verificadas.
Cuesta minutos y es la diferencia entre material datable y material que envejece en silencio.

### 5. Portales multipágina sin ninguna comprobación de aprendizaje

`guia-notebooklm` (28 páginas), `guia-antigravity-sdk` (8) y `guia-gemini-antigravity` (7) no tienen
laboratorios ni preguntas de comprobación. Son materiales de lectura. La Regla 10.3 exige
interactividad veraz por encima de cuatro unidades temáticas, y las tres la superan.

**Qué hacer:** el mínimo con mejor relación entre esfuerzo y efecto es el chequeo de tres preguntas
que ya existe en `guia-videojuegos-ia`: `quiz-engine.js` y `quiz-ui.js` son dos archivos pequeños,
genéricos y sin datos propios —las preguntas viven en el HTML—, así que se copian y se usan tal cual.

### 6. El método de prompts no llegó a todas las guías

`guia-notebooklm` no enseña CRTT+L ni aplica V.E.R.A.; `guia-gemini-antigravity` no aplica V.E.R.A.
Varias otras incluyen prompts sueltos sin el método: `copilot365-guia` tiene 36 prompts y
`guia-blockchain-videojuego-ia` 18, pero ninguna tiene carriles de trabajo con IA que expliquen
cuándo conviene el agente en el entorno de desarrollo y cuándo el chat web.

**Qué hacer:** `Test-PromptCanon.ps1` ya existe y se puede ejecutar sobre cualquiera de ellas hoy
mismo para ver el estado real. Incorporar el auditor visual de los cinco pilares que se acaba de
construir para el Módulo 5 (`analyzePromptPillars`) es barato: es una función pura sin dependencias.

### 7. Ninguna guía advierte sobre licencias del material generado con IA

Fuera de `guia-videojuegos-ia`, donde se acaba de añadir, ninguna explica que el plan con el que se
genera un activo determina si se puede usar comercialmente, ni que «gratis» puede implicar atribución
obligatoria. `capacitacion-ia` nombra ocho herramientas de IA, incluida una de voz, sin una sola
línea sobre derechos de uso.

**Qué hacer:** es un recuadro de texto reutilizable. El del Módulo 4 de `guia-videojuegos-ia` está
redactado para copiarse: tres reglas, un procedimiento de verificación y la marca `[POR CONFIRMAR]`
en todo dato que envejece.

### 8. Enlaces de salto accesibles ausentes

`Guia IA para Administrativos` (72 páginas), `guia-notebooklm` (26), `copilot365-guia` (7),
`guia-blockchain-videojuego-ia` (7). Sin el enlace de salto, quien navega con teclado debe recorrer
toda la navegación lateral en cada página.

**Qué hacer:** una línea de HTML y tres de CSS por guía, copiables de esta.

### 9. Temporizadores en JavaScript

El barrido cuenta `setTimeout` y `setInterval` en el JavaScript de cada guía:
`guia-gemini-antigravity` 17, `guia-notebooklm` y `guia-antigravity-sdk` 14,
`capacitacion-ia` 14, `Guia IA para Administrativos` 20.

**Matiz necesario:** la regla prohíbe los temporizadores que **simulan procesamiento ficticio** en un
laboratorio, no cualquier uso. Un aviso que se oculta solo, o una medición aplazada un fotograma, son
usos legítimos. En `guia-videojuegos-ia` los tres que aparecen están todos en
`js/vendor/devbrain-evidence.js`, un componente externo que no simula nada: por eso la suite de
pruebas lo deja fuera de la comprobación deliberadamente.

**Qué hacer:** revisarlos uno a uno en las guías con más de diez y separar los que simulan espera.
Solo esos incumplen.

### 10. Léxico fuera del español de Colombia

`copilot365-guia` concentra 53 apariciones de términos como «pulsa», «computador», «archivo» o
«mouse»; las demás tienen entre una y dos. El validador de `guia-videojuegos-ia` ya comprueba esta
lista en cada página y falla si aparece alguna.

**Qué hacer:** `copilot365-guia` merece una revisión editorial completa; en el resto basta la
corrección puntual. Copiar esa aserción a la suite de pruebas de cada guía evita que vuelva.

## Lo más reutilizable de `guia-videojuegos-ia`

Cuatro piezas están listas para copiarse tal cual, porque son genéricas y no guardan datos propios:

1. **`js/core/quiz-engine.js` y `js/ui/quiz-ui.js`** — chequeo de comprensión con retroalimentación
   por opción y botón de reinicio. Las preguntas viven en el HTML.
2. **El recuadro de licencias de activos de IA** del Módulo 4, con las tres reglas y el procedimiento
   de verificación.
3. **`analyzePromptPillars`** del Módulo 5 — auditor de los cinco pilares CRTT+L: función pura, sin
   dependencias, con sus cuatro estados probados.
4. **El patrón de estación de evidencia** (`data-evidence-station` más `deliverables.registry.json`),
   que es lo que convierte una guía de lectura en una con portafolio.

## Una advertencia sobre estas cifras

Las columnas miden presencia, no calidad. `guia-teams` aparece con 24 laboratorios en 3 páginas y
53 682 palabras: puede ser un material muy rico en una sola página larga, o un conteo inflado por la
forma del marcado. `Guia IA para Administrativos`, con 203 páginas y 441 466 palabras, es por tamaño
un proyecto distinto a los demás y merece su propia revisión, no una comparación de una línea.

Antes de actuar sobre cualquiera de estos puntos conviene abrir la guía y mirarla. La tabla dice
dónde mirar primero; no dice qué está bien o mal enseñado.
