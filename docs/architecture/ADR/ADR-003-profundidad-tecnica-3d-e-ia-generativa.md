# ADR-003: Profundidad técnica del tramo 3D y tratamiento de la IA generativa

- **Fecha:** 2026-11-30
- **Estado:** Aceptado
- **Reemplaza parcialmente:** el alcance del Módulo 8 descrito en ADR-001.

## Contexto

El Módulo 8 funcionaba como mapa de traducción conceptual de 2D a 3D: una tabla de equivalencias de
nodos, un diagrama de pipeline, seis líneas de GDScript y dos laboratorios. Una revisión del
contenido encontró tres problemas que no se podían resolver con ajustes de redacción.

1. **El código presentado como profesional enseñaba el error más común del paso a 3D.** Tanto el
   fragmento del módulo como `centinela-del-faro/scripts/jugador_3d.gd` movían al personaje en
   espacio global (`Vector3(entrada.x, 0, entrada.y)`). Con la cámara girada, la tecla de avanzar
   deja de ir hacia adelante. Además, `velocity.y = 0.0` en el suelo impedía el salto, la gravedad
   estaba escrita a mano y `look_at()` por fotograma giraba de golpe.
2. **Faltaba todo lo que distingue el 3D de aficionado del profesional**, y no solo en el Módulo 8:
   animación con `AnimationTree`, navegación 3D, nivel de detalle, culling, llamadas de dibujo,
   perfilado, presupuesto de fotograma en milisegundos y elección de motor de render. El único
   presupuesto que se enseñaba era contar triángulos y luces.
3. **La «era de la IA» del portal se limitaba a IA de código.** Ninguna de las quince páginas
   nombraba una herramienta de generación de malla, textura, voz o música, y no existía ninguna
   advertencia sobre licencias ni derechos del material generado.

## Decisión

**1. El prototipo 3D del repositorio es material didáctico, no una maqueta.** `jugador_3d.gd` pasa a
calcular el movimiento respecto a la base de la cámara aplanada sobre el plano del suelo, leer la
gravedad de `ProjectSettings`, saltar con `is_on_floor()` y girar con `lerp_angle()`. La escena
declara capas de física 3D, colisión real del faro, audio posicional y un nodo con
`visibility_range` como ejemplo vivo de nivel de detalle. La suite headless verifica el
comportamiento, no solo la existencia de los nodos: hay aserciones que giran el personaje y
comprueban que la dirección de avance cambia con la cámara.

**2. El presupuesto gráfico se enseña en milisegundos y por plataforma objetivo.** `evaluate2dTo3dLab`
valida formato, triángulos, llamadas de dibujo, materiales únicos y luces con sombra contra umbrales
distintos para PC, portátil sin tarjeta dedicada y navegador, y devuelve el reparto del fotograma.

El modelo de costo es explícito: **cada luz con sombra agrega un pase de render completo**, porque el
motor debe recorrer la geometría otra vez para construir su mapa de sombras. De ahí que el laboratorio
pueda rechazar una escena que respeta todos los límites por separado: con dos luces con sombra el
motor recorre la geometría tres veces. Esa es la lección que el conteo de triángulos no transmite.

Los coeficientes son una estimación para dimensionar la escena, y el propio laboratorio lo dice: la
cifra real la da el perfilador sobre el equipo de destino.

**3. El motor de render no cambia; se enseña la decisión.** El proyecto sigue en `gl_compatibility`
porque debe correr en portátiles sin tarjeta dedicada y exportarse a navegador en el Módulo 9. En
lugar de migrar a Forward+, el módulo explica las tres opciones y qué se renuncia con cada una: sin
luz indirecta en tiempo real, sin oclusión ambiental y sin niebla volumétrica.

**4. La IA generativa de activos entra con su carga legal, no como catálogo.** El Módulo 8 añade un
carril de generadores de malla y rigging, y el Módulo 4 uno de imagen, voz y música. Las tres reglas
que se enseñan son las que dejan proyectos sin publicar:

- el derecho suele depender del plan vigente **cuando se generó** el activo, no de cuándo se publica;
- «gratis» puede significar uso comercial con atribución obligatoria, o ninguna licencia comercial;
- tener licencia de uso no equivale a ser dueño, y hay litigios abiertos en música generativa.

Toda condición de precio o licencia se marca `[POR CONFIRMAR]`, siguiendo la práctica que el Módulo 2
ya aplicaba a tarifas comerciales, porque las fuentes disponibles son mayoritariamente de los propios
proveedores o de sitios con comisión. El procedimiento de verificación —ir a los términos oficiales y
anotar la respuesta con la fecha— se enseña como parte de V.E.R.A., no como una nota al pie.

**5. El hito H08 pasa de evidencia de conocimiento a evidencia de desempeño.** Era el único hito
avanzado en el que el aprendiz describía el salto a 3D por escrito sin construir ni medir nada. Ahora
exige tres cifras tomadas del editor —triángulos, llamadas de dibujo y milisegundos por fotograma— y
el registro de origen y licencia de cada activo.

**6. El Módulo 8 pasa de 3 a 4 horas** (total del curso: 31). Lo avanzado vive en acordeones
`details.accordion-card`, el patrón que el Módulo 6 ya usa, para que el cuerpo del módulo no crezca
en tiempo de clase.

## Alternativas descartadas

- **Migrar el proyecto a Forward+** para enseñar iluminación moderna: excluiría a los equipos del aula
  y rompería la exportación a navegador del Módulo 9, que es el cierre del curso.
- **Añadir un cuarto ejercicio a la escalera** del Módulo 8: la prueba de coherencia estructural exige
  exactamente tres pasos (A, B, C) en los once módulos. Se profundizaron los tres existentes.
- **Publicar una tabla de precios de generadores de IA**: envejece en semanas y las fuentes
  disponibles no son independientes. Se enseña el procedimiento de verificación en su lugar.
- **Dividir `simulators-visual.js` y `visual-labs-ui.js`** para cumplir el presupuesto modular: la
  división obligaría a que varios archivos extiendan un mismo objeto global, un patrón más frágil que
  el actual. Los laboratorios nuevos se escribieron en módulos aparte
  (`simulators-visual-extra.js`, `visual-labs-extra-ui.js`) para no engordar los existentes. La
  excepción queda registrada en `docs/architecture/exceptions.md`.

## Consecuencias

- *Positivas:* el aprendiz ejecuta y mide un prototipo 3D en lugar de describirlo; el código que
  inspecciona es ejemplar y está cubierto por pruebas de comportamiento; el portal nombra herramientas
  de IA generativa con sus condiciones legales y un procedimiento para verificarlas.
- *Negativas:* el Módulo 8 ocupa una hora más de clase; las condiciones de licencia marcadas
  `[POR CONFIRMAR]` obligan a una revisión periódica, y la fecha de vigencia del portal debe
  actualizarse con cada repaso.
