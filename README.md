# Guía Práctica: Creación de Videojuegos desde Cero en la Era de la IA

Portal educativo multipágina **100 % offline-first** (`file://`) pensado para desarrolladores web acostumbrados a bases de datos y CRUD que desean dar el salto hacia la creación de videojuegos 2D y 3D **dirigiendo inteligencia artificial** con el método **CRTT+L** y comprobando resultados con el protocolo **V.E.R.A.**

## Qué incluye este repositorio
- **Portal educativo completo (`index.html`, `guia-docente.html`, 11 módulos y `glosario.html`, 30 horas sugeridas en flujo M1–M8 → M10–M11 → cierre en M9):**
  1. Del CRUD al *Game Loop* (60 FPS, `deltaTime`, estados y entrada continua).
  2. Comparativa real de 8 motores del mercado (4 libres: Godot 4, Phaser 3, GDevelop, Bevy; 4 privativos: Unity, Unreal Engine 5, GameMaker, Construct 3).
  3. Diseño mínimo: GDD de 1 página, marco MDA, bucle riesgo-recompensa, diseño de niveles en 4 pasos y corte vertical (*vertical slice*).
  4. Gráficos, UI y audio híbrido (IA con consistencia + bibliotecas libres de derechos CC0).
  5. Entorno Godot 4 (anatomía del editor y lectura de `.gd`/`.tscn`), puntos de guardado con Git, `PROJECT_CONTEXT.md` y flujo en 2 carriles (IDE agéntico y chat web).
  6. Construcción guiada en 8 micro-hitos de **Centinela del Faro**.
  7. *Game feel*, balanceo, pruebas de jugabilidad y depuración con IA.
  8. El salto de 2D a 3D (cámaras `SpringArm3D`, modelos `.glb`, iluminación y Blender + IA).
  9. Publicación real (itch.io, Windows, Web) y traducción de la arquitectura a otros motores y géneros (módulo de cierre).
  10. Multijugador tradicional en red en Godot 4 (`ENetMultiplayerPeer`, servidor autoritativo, `@rpc` y sincronización).
  11. IA táctica de enemigos, navegación `A*` (`NavigationAgent2D`) y percepción en tiempo real (`RayCast2D`).
- **Proyecto jugable de referencia (`centinela-del-faro/`):** Videojuego 2D *Top-Down* completo para **Godot 4.3+** con 3 zonas jugables (`zona_muelle`, `zona_torre` y `zona_faro_tactico` con `TileMapLayer` y `NavigationRegion2D`), jugador con `AnimatedSprite2D`, cristales con `CPUParticles2D`, drones patrulleros y `DronTactico` con `RayCast2D` + `NavigationAgent2D`, HUD, pausa, audio WAV local y guardado/carga en `user://save.json`.
- **11 simuladores interactivos deterministas** (más laboratorios visuales en Canvas/Web Audio y mini-juego jugable en navegador) con pruebas automatizadas y **Portafolio de Evidencias** exportable en Markdown.
- **Puente en 2 tramos:** Esta guía funciona como **Tramo 1 (tronco común Godot 4 + Game Design)** y enlaza hacia el **Tramo 2 opcional Web3** (`../guia-blockchain-videojuego-ia/index.html`) para juegos que requieran duelos verificables sin servidor central.

## Cómo usar esta guía
1. **Abrir el portal:** Haz doble clic sobre `index.html` (no necesitas servidor web ni conexión a internet).
2. **Abrir o jugar el videojuego base en Godot 4:**
   ```powershell
   .\abrir-en-godot.ps1          # Abre el editor de Godot 4 en centinela-del-faro/
   .\abrir-en-godot.ps1 -Play    # Ejecuta el juego directamente
   .\abrir-en-godot.ps1 -Scene3D # Ejecuta el prototipo 3D con el modelo de Blender
   ```
3. **Regenerar el modelo 3D `.glb` desde Blender 5.3+ (opcional):**
   ```powershell
   blender --background --python tools/generar_faro_blender.py
   ```
4. **Ejecutar pruebas automatizadas del portal y dentro de Godot 4:**
   ```powershell
   npm test
   npm run test:ci
   npm run test:godot
   ```
