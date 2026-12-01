# Excepciones temporales al presupuesto modular

El objetivo del proyecto es 250 líneas por archivo y 40 por función, con revisión obligatoria en
400 y 80. Las excepciones vigentes se registran aquí con su motivo y su condición de salida.

| Archivo | Líneas | Motivo | Condición de salida |
|---|---|---|---|
| `js/ui/visual-labs-ui.js` | ~1 230 | Reúne el dibujo en canvas de siete laboratorios. Dividirlo obligaría a que varios archivos extiendan el mismo objeto global `SimulatorsVisual`, un patrón más frágil que el actual y sensible al orden de carga de las etiquetas `script`. | Dividir cuando se migre a módulos con nombre, si alguna vez se abandona la restricción de `file://` sin servidor. |
| `js/core/simulators-visual.js` | ~860 | Lógica pura de los mismos siete laboratorios, con ayudantes compartidos (`clamp`, `round2`, `LEVEL_COLS`, `COLLISION_LAYERS`). | Igual que el anterior: la división tiene sentido junto con el paso a módulos con nombre. |
| `js/registro-entregables.js` | ~460 | Archivo generado por `Publish-GuideEvidenceRegistry.ps1` a partir de `deliverables.registry.json`. No se edita a mano. | No aplica: es un artefacto generado. |
| `js/data/centinela-bundle.js` | generado | Empaquetado binario del proyecto Godot para la descarga sin servidor. | No aplica: es un artefacto generado. |

**Medida tomada en su lugar.** Los laboratorios añadidos en noviembre de 2026 (comparador de motores
del Módulo 2, auditor de prompts del Módulo 5, semáforo de publicación del Módulo 9 y reloj de red
del Módulo 10) se escribieron en módulos aparte, `js/core/simulators-visual-extra.js` y
`js/ui/visual-labs-extra-ui.js`, para no engordar los dos archivos que ya superaban el umbral.

La decisión completa está en
[ADR-003](ADR/ADR-003-profundidad-tecnica-3d-e-ia-generativa.md).
