# Plantilla en blanco para tu segundo juego

Este es el punto de partida de **tu** juego, el que construyes en paralelo a *Centinela del Faro*
a lo largo de los once módulos. No contiene ninguna mecánica: contiene lo que cuesta media hora de
configuración y que no se aprende nada haciendo a mano la segunda vez.

## Qué trae ya resuelto

- `project.godot` con el renderizador `GL Compatibility`, resolución `960x540` en modo
  `canvas_items`, las **6 acciones del Mapa de Entrada** (`mover_arriba`, `mover_abajo`,
  `mover_izquierda`, `mover_derecha`, `pausar`, `saltar`) y los **5 nombres de capas de física 2D**
  (`Muros`, `Jugador`, `Cristales`, `Enemigos`, `Baliza`).
- La estructura de carpetas que esperan los prompts de la guía.
- `.gitignore` que deja fuera `.godot/`, `export_presets.cfg` y los binarios, sin excluir los
  archivos `.import` que Godot necesita.
- `PROJECT_CONTEXT.md` con huecos por llenar, para pegárselo a la IA.

## Qué queda a propósito sin hacer

- **La escena principal no está definida.** La fijas tú en el Hito 6. Hasta entonces, `F5` responde
  «no hay escena principal definida» y pruebas con `F6` la escena que tengas abierta.
- **El Autoload está vacío.** Lo registras tú en el Hito 1.

Las dos son parte del aprendizaje, no un descuido.

## Cómo empezar

1. Copia esta carpeta completa a donde guardes tus proyectos y renómbrala con el nombre de tu juego.
2. Abre Godot 4, haz clic en **Importar**, busca el `project.godot` de tu copia y haz clic en
   **Importar y editar**.
3. Cambia `config/name` en *Proyecto → Configuración del proyecto → Aplicación → Config → Name*.
4. Llena los corchetes de `PROJECT_CONTEXT.md`.
5. Abre `tu-segundo-juego.html` en el portal y sigue los seis hitos.

## Si algo falla

Los bloqueos del primer arranque están en `glosario.html` del portal, en la lista de errores
frecuentes (`ERR-09` a `ERR-13`).
