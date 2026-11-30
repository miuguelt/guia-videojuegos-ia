extends Control

@onready var _btn_nueva: Button = $Centro/Caja/BotonNueva
@onready var _btn_continuar: Button = $Centro/Caja/BotonContinuar
@onready var _btn_salir: Button = $Centro/Caja/BotonSalir
@onready var _etiqueta_record: Label = $Centro/Caja/EtiquetaRecord


func _ready() -> void:
	_btn_nueva.pressed.connect(_al_nueva_partida)
	_btn_continuar.pressed.connect(_al_continuar)
	_btn_salir.pressed.connect(_al_salir)
	_btn_continuar.disabled = not EstadoJuego.tiene_guardado()
	_etiqueta_record.text = "Mejor puntaje guardado: %d cristales" % EstadoJuego.mejor_puntaje


func _al_nueva_partida() -> void:
	EstadoJuego.iniciar_nueva_partida()
	get_tree().change_scene_to_file(EstadoJuego.ruta_nivel_actual())


func _al_continuar() -> void:
	if EstadoJuego.cargar_partida():
		get_tree().change_scene_to_file(EstadoJuego.ruta_nivel_actual())


func _al_salir() -> void:
	get_tree().quit()
