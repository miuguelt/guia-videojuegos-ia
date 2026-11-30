# Contexto Oficial para Asistentes de IA · Centinela del Faro

## 1. Motor y entorno exacto
- **Motor:** Godot Engine **4.3+** (compatible con 4.3, 4.4+).
- **Renderizador:** `GL Compatibility` (para funcionar fluido en cualquier portátil Windows 11).
- **Lenguaje único:** **GDScript 4** con tipado explícito (`var velocidad: float = 210.0`).
- **Resolución base:** `960x540` con modo `canvas_items`.

## 2. Arquitectura de carpetas
- `assets/sprites/` — Texturas PNG locales (guardiana, `guardiana_sheet.png` animado de 4 fotogramas, cristal, dron, muros, baliza, suelo, ícono).
- `assets/audio/` — Efectos WAV locales (`cristal.wav`, `dano.wav`, `victoria.wav`).
- `scripts/autoload/estado_juego.gd` — Autoload `EstadoJuego` para estado global y persistencia en `user://save.json`.
- `scripts/` — Scripts GDScript 4 separados por responsabilidad (`jugador.gd`, `dron_patrulla.gd`, `dron_tactico.gd`, `cristal_energia.gd`, `baliza_salida.gd`, `hud.gd`, `nivel_base.gd`, `menu_principal.gd`, `pantalla_victoria.gd`, `pantalla_derrota.gd`).
- `scenes/entidades/` — Escenas reutilizables (`jugador.tscn` con `AnimatedSprite2D`, `dron_patrulla.tscn`, `dron_tactico.tscn` con `NavigationAgent2D` y `RayCast2D`, `cristal_energia.tscn` con `CPUParticles2D`, `baliza_salida.tscn`).
- `scenes/ui/` — Interfaz (`hud.tscn`).
- `scenes/niveles/` — Niveles jugables (`zona_muelle.tscn`, `zona_torre.tscn`, `zona_faro_tactico.tscn` con `TileMapLayer` y `NavigationRegion2D`, además de `prototipo_3d.tscn`).

## 3. Reglas obligatorias para cualquier IA que edite este proyecto
1. **Prohibida la sintaxis de Godot 3:**
   - Nunca uses `KinematicBody2D` (usa `CharacterBody2D`).
   - Nunca pases argumentos a `move_and_slide()` (asigna `velocity` y llama `move_and_slide()`).
   - Nunca uses `export var` ni `onready var` sin arroba (usa `@export var` y `@onready var`).
   - Nunca uses `File.new()` (usa `FileAccess.open(...)`).
   - Nunca uses `yield(...)` (usa `await ...`).
   - Nunca uses `.tscn` con `format=2` de Godot 3 (usa `format=3` o `format=4` nativo en Godot 4.7+ con `TileMapLayer`).
2. **Desacoplamiento mediante señales:**
   - Los cristales emiten `recolectado(valor: int)` sin modificar directamente el HUD.
   - `EstadoJuego` emite `estado_actualizado`, `nivel_completado` y `partida_perdida`.
3. **Convenciones de nombres y seguridad:**
   - Todos los nombres de archivos y carpetas deben ir en minúsculas `snake_case`.
   - Todos los comentarios y textos visibles van en español de Colombia (`es-CO`).
   - Nunca guardes claves, tokens ni rutas absolutas del disco dentro de scripts o escenas.
   - En archivos de guardado (`user://save.json`), valida siempre existencia y rango de los datos antes de asignarlos.
4. **Protocolo de trabajo (CRTT+L + V.E.R.A.):**
   - Implementa una sola mecánica o escena por turno.
   - Tras cada cambio, verifica que no existan rutas `res://` rotas y prueba el flujo en Godot con F5.
