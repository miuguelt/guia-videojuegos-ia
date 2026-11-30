extends CanvasLayer

@onready var _etiqueta_vidas: Label = $BarraSuperior/Margen/Fila/EtiquetaVidas
@onready var _etiqueta_cristales: Label = $BarraSuperior/Margen/Fila/EtiquetaCristales
@onready var _etiqueta_zona: Label = $BarraSuperior/Margen/Fila/EtiquetaZona
@onready var _etiqueta_objetivo: Label = $BarraSuperior/Margen/Fila/EtiquetaObjetivo
@onready var _panel_pausa: PanelContainer = $PanelPausa
@onready var _estado_guardado: Label = $PanelPausa/Margen/Columna/EtiquetaGuardado
@onready var _btn_reanudar: Button = $PanelPausa/Margen/Columna/BotonReanudar
@onready var _btn_guardar: Button = $PanelPausa/Margen/Columna/BotonGuardar
@onready var _btn_menu: Button = $PanelPausa/Margen/Columna/BotonMenu


func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	_panel_pausa.visible = false
	_btn_reanudar.pressed.connect(_alternar_pausa)
	_btn_guardar.pressed.connect(_al_guardar)
	_btn_menu.pressed.connect(_volver_menu)
	EstadoJuego.estado_actualizado.connect(_refrescar_estado)
	_refrescar_estado()


func _process(_delta: float) -> void:
	if Input.is_action_just_pressed("pausar"):
		_alternar_pausa()


func configurar_zona(nombre_zona: String) -> void:
	if _etiqueta_zona != null:
		_etiqueta_zona.text = nombre_zona


func actualizar_objetivo(restantes: int) -> void:
	if _etiqueta_objetivo == null:
		return
	if restantes > 0:
		_etiqueta_objetivo.text = "Faltan %d cristal(es)" % restantes
	else:
		_etiqueta_objetivo.text = "¡Baliza lista! Dirígete a la salida"


func _refrescar_estado() -> void:
	if _etiqueta_vidas != null:
		_etiqueta_vidas.text = "Vidas: %d / %d" % [EstadoJuego.vida_actual, EstadoJuego.vida_maxima]
	if _etiqueta_cristales != null:
		_etiqueta_cristales.text = "Cristales: %d" % EstadoJuego.cristales_totales


func _alternar_pausa() -> void:
	var pausado: bool = not get_tree().paused
	get_tree().paused = pausado
	_panel_pausa.visible = pausado
	if _estado_guardado != null:
		_estado_guardado.text = ""


func _al_guardar() -> void:
	var exito: bool = EstadoJuego.guardar_partida()
	if _estado_guardado != null:
		_estado_guardado.text = "Partida guardada correctamente." if exito else "No fue posible guardar la partida."


func _volver_menu() -> void:
	get_tree().paused = false
	get_tree().change_scene_to_file("res://scenes/menu_principal.tscn")
