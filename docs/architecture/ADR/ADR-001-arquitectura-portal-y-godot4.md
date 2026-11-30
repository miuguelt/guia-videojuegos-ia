# ADR-001 · Arquitectura del Portal Educativo Offline-First y del Proyecto Base en Godot 4

- **Estado:** Aceptada
- **Fecha:** 2026-11-19
- **Contexto:** Desarrolladores con experiencia previa en aplicaciones web y bases de datos (CRUD) necesitan aprender desde nivel cero a diseñar, producir y publicar videojuegos dirigiendo herramientas de inteligencia artificial sin escribir código manual.

## Decisión
1. **Portal multipágina estático nativo (`file://`):** Se implementa en HTML5, CSS3 y JavaScript UMD sin herramientas de empaquetado (cero Vite/Webpack en el portal) y sin dependencias de red externas, permitiendo abrir `index.html` directamente desde el sistema de archivos local.
2. **Motor principal del proyecto de referencia:** Se elige **Godot 4.3+** con renderizador `GL Compatibility` para `centinela-del-faro/` por tres razones verificables:
   - Licencia libre MIT sin regalías ni restricciones comerciales.
   - Peso reducido y ejecución fluida en equipos estándar con Windows 11.
   - Almacenamiento en texto plano legible y editable directamente por asistentes de IA (`.godot`, `.tscn` v3, `.gd` en GDScript 4).
3. **Transferencia multimotor explícita:** El Módulo 2 compara 8 motores (4 libres y 4 privativos) y el Módulo 9 entrega la equivalencia exacta de nodos, código y prompts CRTT+L para trasladar la arquitectura de *Centinela del Faro* hacia Unity (C#), Unreal Engine 5 (Blueprints/C++) y Phaser 3 (TypeScript/JavaScript).
4. **Gobernanza de IA:** Todas las instrucciones de la guía siguen el método único **CRTT+L** (*Contexto, Rol, Tarea, Tono y Límites*) y toda revisión posterior sigue el protocolo **V.E.R.A.** (*Verificar, Examinar, Revisar, Atribuir*), evitando el término extranjero prohibido en el ecosistema y consolidando un **Portafolio de Evidencias** exportable en Markdown.

## Consecuencias
- El aprendiz puede estudiar toda la guía y probar los 9 simuladores offline con doble clic en `index.html`.
- Para ejecutar y editar en vivo el juego `centinela-del-faro/`, solo requiere descargar Godot Engine 4.3+ (gratuito y portable en Windows).
- La estructura de nodos y scripts queda validada de forma automatizada en `tests/godot-project.test.mjs` aunque Godot no esté instalado en entornos de integración continua ligeros.
