Aquí va `hud.tscn`, la interfaz que queda fija en pantalla aunque la cámara se mueva.

Su nodo raíz es un `CanvasLayer` y su *Process → Mode* es `Always`, para que los botones del panel
de pausa sigan respondiendo cuando el resto del árbol está congelado.
