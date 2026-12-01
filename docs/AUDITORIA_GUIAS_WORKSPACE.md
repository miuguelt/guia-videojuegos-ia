# Auditoría reconstruida del workspace de guías

**Fecha de revisión:** 2026-12-01  
**Estado:** reconstrucción parcial basada en evidencia local; no es una recuperación literal del informe original.

## Alcance y fuentes

El archivo de auditoría referido en la captura no está presente en este checkout y no se encontró una copia de la captura ni una exportación del gate. Por eso no es posible recuperar su contenido original ni confirmar el contexto exacto de las líneas reportadas. Este documento registra únicamente hechos que pueden comprobarse aquí y separa los resultados actuales de las afirmaciones históricas.

Fuentes locales revisadas:

- `guide.manifest.json`: declara el idioma `es-CO`, una duración sugerida de 30 horas y los checkpoints `CP-01` a `CP-11`.
- `GUIDE_READINESS_REVIEW.md`: describe el recorrido pedagógico y registra pendientes de prueba manual del juego, prueba de usabilidad con una persona aprendiz e ilustraciones raster opcionales.
- `GUIDE_ITERATION_LOG.md`: registra el historial de iteraciones y resultados de validaciones anteriores; esos resultados no se consideran una ejecución actual.
- `README.md`, `package.json`, `tests/`, `tools/` y `src/shared/language_es_co.test.ts`: describen los comandos y validadores disponibles en este checkout.

## Resultados verificados

| Comprobación | Resultado en esta revisión |
|---|---|
| `npm test` | Aprobado: 15 pruebas, 0 fallos. |
| `npm run test:ci` | Aprobado: 15 pruebas; cobertura global de 100 % en funciones y líneas, y 97,89 % en ramas. |
| Gate de idioma: `node --experimental-strip-types --test src/shared/language_es_co.test.ts` | Aprobado: 1 prueba, 0 fallos. El gate no incluye archivos SVG entre sus extensiones; la comprobación léxica de esos recursos se hizo por separado. |
| Búsqueda de los hallazgos léxicos reportados en archivos de contenido | Sin coincidencias en las fuentes de contenido inspeccionadas. La corrección previa se conserva en `img/m1-crud-vs-gameloop.svg`. |
| `tools/prompt-canon/Test-PromptCanon.ps1` | Código de salida 0 y mensaje de canon verificado. PowerShell también mostró un diagnóstico no fatal porque no existe una ruta `_projects` fuera de este checkout. |
| Suite de Godot | Tras importar los recursos con Godot 4.7.2 (`--headless --path centinela-del-faro --import --quit`), `npm run test:godot` aprobó 29 aserciones y terminó con `GODOT_TESTS_PASSED`. En un checkout recién creado, ejecutar la suite antes de importar falla porque aún no existe la caché local de importación. |

## Pendientes y límites

- La inspección manual del juego, la prueba con una persona aprendiz y las ilustraciones raster figuran como pendientes en `GUIDE_READINESS_REVIEW.md`; no se realizaron en esta revisión.
- `GUIDE_READINESS_REVIEW.md` también registra compuertas DevBrain adicionales. Sus scripts no están disponibles en este checkout, salvo `Test-PromptCanon.ps1`, que sí se ejecutó. No se pueden confirmar aquí los resultados históricos de las demás compuertas.
- El manifiesto enlaza documentación oficial externa para varios motores. No se consultaron esas fuentes; las afirmaciones técnicas y de licenciamiento comparativas no se revalidaron.
- La búsqueda local confirma el estado de los archivos de contenido, pero no sustituye la captura o salida original del gate. Para reconstruir el informe exacto hace falta aportar esa captura/exportación y la versión de las reglas que produjo los hallazgos.
