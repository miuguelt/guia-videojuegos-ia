# Contexto Oficial para Asistentes de IA · [ESCRIBE EL NOMBRE DE TU JUEGO]

> Llena los corchetes antes de pedirle nada a la IA. Este archivo es lo primero que pegas en un
> chat web, o lo que el agente de tu IDE lee para no inventarse rutas ni versiones. Mientras tenga
> huecos sin llenar, la IA va a adivinar, y adivinar es de donde salen los errores más difíciles de
> encontrar.

## 1. Motor y entorno exacto

- **Motor:** Godot Engine **4.7 o superior**.
- **Renderizador:** `GL Compatibility`.
- **Lenguaje único:** **GDScript 4** con tipado explícito (`var velocidad: float = 210.0`).
- **Resolución base:** `960x540` con modo `canvas_items`.

Estos cuatro valores ya vienen configurados en `project.godot`. No los cambies sin un motivo que
puedas explicar: el renderizador y la resolución son los que permiten exportar a navegador en el
Módulo 9 y correr en portátiles sin tarjeta gráfica dedicada.

## 2. Qué juego es este

- **Género y vista:** [por ejemplo: recolección en vista superior, plataformero 2D de pantalla fija,
  arena por oleadas].
- **Bucle central en 30 segundos:** [qué hace el jugador una y otra vez].
- **Condición de victoria:** [la regla exacta que termina el nivel con éxito].
- **Condición de derrota:** [la regla exacta que termina la partida].
- **Controles:** [qué hace cada tecla].

Si no puedes llenar estos cinco puntos en una frase cada uno, vuelve al Módulo 3 antes de escribir
código: el problema no es técnico todavía.

## 3. Arquitectura de carpetas

- `scripts/autoload/estado_juego.gd` — Autoload de estado global y persistencia en
  `user://save.json`. Lo registras en *Proyecto → Configuración del proyecto → Globales (Autoload)*
  con el nombre exacto `EstadoJuego`.
- `scripts/` — Un script por responsabilidad, en `snake_case`.
- `scenes/entidades/` — Escenas reutilizables que instancias en los niveles (jugador, enemigo,
  objeto recolectable, meta).
- `scenes/ui/` — Interfaz fija en pantalla (`hud.tscn`).
- `scenes/niveles/` — Niveles jugables y pantallas de menú o cierre.
- `assets/sprites/` — Imágenes PNG locales.
- `assets/audio/` — Sonidos WAV locales.

## 4. Configuración que ya existe y la IA debe respetar

**Mapa de Entrada** (seis acciones, en *Proyecto → Configuración del proyecto → Mapa de entrada*):

| Acción | Teclas |
|---|---|
| `mover_arriba` | `W` y flecha arriba |
| `mover_abajo` | `S` y flecha abajo |
| `mover_izquierda` | `A` y flecha izquierda |
| `mover_derecha` | `D` y flecha derecha |
| `pausar` | `Esc` y `P` |
| `saltar` | `Espacio` |

Con esas cuatro primeras acciones funciona `Input.get_vector("mover_izquierda", "mover_derecha",
"mover_arriba", "mover_abajo")`. Si renombras una acción, el movimiento deja de responder sin
mostrar ningún error en rojo: es el fallo más silencioso del proyecto.

**Capas de física 2D** (en *Proyecto → Configuración del proyecto → Capas → 2D Physics*):

| Número | Nombre | Para qué |
|---|---|---|
| 1 | `Muros` | Lo que detiene al jugador y a los enemigos |
| 2 | `Jugador` | El personaje que controla la persona |
| 3 | `Cristales` | Los objetos recolectables |
| 4 | `Enemigos` | Lo que puede hacer daño |
| 5 | `Baliza` | La meta o salida del nivel |

Los nombres no cambian el comportamiento, pero sin ellos el Inspector solo muestra casillas
numeradas y es cuestión de minutos marcar la equivocada.

## 5. Reglas obligatorias para cualquier IA que edite este proyecto

1. **Prohibida la sintaxis de Godot 3:**
   - Nunca `KinematicBody2D` (usa `CharacterBody2D`).
   - Nunca pases argumentos a `move_and_slide()` (asigna `velocity` y llama `move_and_slide()`).
   - Nunca `export var` ni `onready var` sin arroba (usa `@export var` y `@onready var`).
   - Nunca `File.new()` (usa `FileAccess.open(...)`).
   - Nunca `yield(...)` (usa `await ...`).
2. **Desacoplamiento mediante señales:** un objeto avisa de lo que le pasó y no toca la interfaz
   de otro. Nada de `get_node("/root/Nivel/HUD/Barra/Label")`.
3. **Convenciones:** archivos y carpetas en `snake_case` minúsculas; comentarios y textos visibles
   en español de Colombia (`es-CO`); nunca claves, tokens ni rutas absolutas del disco dentro de
   scripts o escenas; en `user://save.json`, validar existencia y rango antes de asignar.
4. **Protocolo CRTT+L y V.E.R.A.:** una sola mecánica o escena por turno. Tras cada cambio,
   comprueba que no haya rutas `res://` rotas y prueba con `F6` la escena abierta o con `F5` el
   juego completo.
