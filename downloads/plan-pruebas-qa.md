# Plan de pruebas y QA · [Nombre de tu juego]

> Plantilla de estudio de la guía «Videojuegos desde Cero con IA».

## 1. Alcance
- Versión probada: [v0.x]
- Equipo objetivo: [CPU, GPU, RAM, sistema operativo]
- Meta de rendimiento: [60 FPS estables = 16,7 ms por fotograma]

## 2. Casos de prueba
| ID | Precondición | Pasos | Resultado esperado | Resultado obtenido | Estado |
|----|--------------|-------|--------------------|--------------------|--------|
| P-01 | Partida nueva | Tocar un enemigo | Vidas baja de 3 a 2 y hay invulnerabilidad breve | [ ] | [Pasa/Falla] |

## 3. Reporte de error (uno por error)
- **Título:** [qué falla, dónde]
- **Severidad:** Bloqueante / Crítico / Mayor / Menor
- **Pasos para reproducir:** 1. … 2. … 3. …
- **Esperado:** [...]
- **Obtenido:** [...]
- **Frecuencia:** [siempre, 3 de 5 intentos…]
- **Versión y equipo:** [...]
- **Evidencia:** [captura o video]

## 4. Pruebas de juego con personas
| Persona | ¿Entendió el objetivo sin ayuda? | ¿Dónde se atascó? | Cita textual | Acción |
|---------|----------------------------------|-------------------|--------------|--------|

## 5. Criterio de salida
- [ ] Cero errores bloqueantes o críticos abiertos.
- [ ] Todos los casos «Debe» pasan.
- [ ] Rendimiento medido en el equipo objetivo.
- [ ] Suite automatizada en verde.
