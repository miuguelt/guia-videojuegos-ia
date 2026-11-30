extends Control

@onready var _titulo: Label = $Centro/Caja/TituloResultado
@onready var _resumen: Label = $Centro/Caja/ResumenPuntaje
@onready var _btn_reintentar: Button = $Centro/Caja/BotonReintentar
@onready var _btn_menu: Button = $Centro/Caja/BotonMenu


func _ready() -> void:
	if EstadoJuego.victoria_final:
		_titulo.text = "¡Faro restaurado! Misión completada"
	else:
		_titulo.text = "Sin energía restante · Intenta de nuevo"

	_resumen.text = "Cristales reunidos: %d | Mejor marca: %d" % [
		EstadoJuego.cristales_totales,
		EstadoJuego.mejor_puntaje
	]
	_btn_reintentar.pressed.connect(_al_reintentar)
	_btn_menu.pressed.connect(_al_menu)


func _al_reintentar() -> void:
	EstadoJuego.iniciar_nueva_partida()
	get_tree().change_scene_to_file(EstadoJuego.ruta_nivel_actual())


func _al_menu() -> void:
	get_tree().change_scene_to_file("res://scenes/menu_principal.tscn")
