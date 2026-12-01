Aquí va `estado_juego.gd`, el único script que vive fuera de una escena.

Guarda el estado que sobrevive al cambio de nivel (vidas, puntaje, nivel actual) y lo escribe en
`user://save.json`. Después de crearlo, regístralo en *Proyecto → Configuración del proyecto →
Globales (Autoload)* con el nombre exacto `EstadoJuego`, o ningún otro script podrá llamarlo.
