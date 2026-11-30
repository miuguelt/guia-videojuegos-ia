extends Node2D

@export var nombre_zona: String = "Zona 1 · Muelle del Faro"
@export var siguiente_nivel: String = "zona_torre"
@export var es_ultimo_nivel: bool = false

var _cristales_restantes: int = 0
var _transicion_en_curso: bool = false

@onready var _hud: CanvasLayer = $HUD
@onready var _jugador: CharacterBody2D = $Jugador
@onready var _baliza: Area2D = $BalizaSalida
@onready var _audio_cristal: AudioStreamPlayer = $AudioCristal
@onready var _audio_dano: AudioStreamPlayer = $AudioDano
@onready var _audio_victoria: AudioStreamPlayer = $AudioVictoria


func _ready() -> void:
	if _hud != null and _hud.has_method("configurar_zona"):
		_hud.configurar_zona(nombre_zona)
	if _jugador != null and _jugador.has_signal("jugador_herido"):
		_jugador.jugador_herido.connect(_al_jugador_herido)
	if _baliza != null and _baliza.has_signal("salida_activada"):
		_baliza.salida_activada.connect(_al_activar_salida)
	EstadoJuego.partida_perdida.connect(_al_perder_partida)

	var cristales: Array[Node] = get_tree().get_nodes_in_group("cristales")
	_cristales_restantes = cristales.size()
	for cristal in cristales:
		if cristal.has_signal("recolectado"):
			cristal.recolectado.connect(_al_recolectar_cristal)

	_actualizar_objetivo()


func _al_recolectar_cristal(valor: int) -> void:
	if _audio_cristal != null:
		_audio_cristal.play()
	EstadoJuego.registrar_cristal(valor)
	_cristales_restantes = max(0, _cristales_restantes - 1)
	_actualizar_objetivo()


func _al_jugador_herido() -> void:
	if _audio_dano != null:
		_audio_dano.play()


func _actualizar_objetivo() -> void:
	if _hud != null and _hud.has_method("actualizar_objetivo"):
		_hud.actualizar_objetivo(_cristales_restantes)
	if _baliza != null and _baliza.has_method("establecer_desbloqueada"):
		_baliza.establecer_desbloqueada(_cristales_restantes == 0)


func _al_activar_salida() -> void:
	if _transicion_en_curso:
		return
	_transicion_en_curso = true
	if _audio_victoria != null:
		_audio_victoria.play()
		await _audio_victoria.finished
	EstadoJuego.completar_nivel(siguiente_nivel, es_ultimo_nivel)
	if es_ultimo_nivel:
		get_tree().change_scene_to_file("res://scenes/pantalla_final.tscn")
	else:
		get_tree().change_scene_to_file(EstadoJuego.ruta_nivel_actual())


func _al_perder_partida() -> void:
	if _transicion_en_curso:
		return
	_transicion_en_curso = true
	get_tree().change_scene_to_file("res://scenes/pantalla_final.tscn")
