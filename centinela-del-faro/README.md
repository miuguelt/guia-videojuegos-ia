# Centinela del Faro (Proyecto Base en Godot 4)

Videojuego 2D vista superior (*Top-Down*) incluido como ejemplo ejecutable de la guía educativa **Creación de Videojuegos desde Cero en la Era de la IA**.

## Cómo abrirlo y jugar en 5 pasos
1. Descarga **Godot Engine 4.7 o superior** (versión estándar GDScript) desde [godotengine.org](https://godotengine.org/).
2. Abre Godot y haz clic en **Importar**.
3. Selecciona el archivo `project.godot` dentro de esta carpeta `centinela-del-faro/`.
4. Haz clic en **Importar y editar**.
5. Presiona **F5** (o el botón de reproducción arriba a la derecha) para jugar desde el menú principal.

## Controles
- **Moverse en 8 direcciones:** `W`, `A`, `S`, `D` o flechas del teclado.
- **Pausar / Guardar partida:** `Esc` o `P`.

## Estructura principal
- `scenes/menu_principal.tscn`: Pantalla de inicio con *Nueva partida* y *Continuar partida*.
- `scenes/niveles/zona_muelle.tscn`: Nivel 1 (3 cristales, 1 dron patrullero).
- `scenes/niveles/zona_torre.tscn`: Nivel 2 (5 cristales, 2 drones patrulleros).
- `scenes/niveles/zona_faro_tactico.tscn`: Nivel 3 táctico (5 cristales, `TileMapLayer`, malla `NavigationRegion2D` y 2 enemigos `DronTactico` con `RayCast2D` + `NavigationAgent2D`).
- `scenes/niveles/prototipo_3d.tscn`: Escena 3D de evolución con `CharacterBody3D`, `SpringArm3D` y `assets/models/faro_estilizado.glb`.
- `scripts/autoload/estado_juego.gd`: Estado global y guardado seguro en `user://save.json`.
- `tests/test_jugabilidad.gd`: Suite ejecutable en Godot headless con `npm run test:godot`.
- `PROJECT_CONTEXT.md`: Contexto oficial listo para entregar a tu asistente de IA.
