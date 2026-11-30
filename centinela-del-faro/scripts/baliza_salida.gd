extends Area2D

signal salida_activada

var desbloqueada: bool = false
@onready var _sprite: Sprite2D = $Sprite2D


func _ready() -> void:
	body_entered.connect(_al_entrar_cuerpo)
	establecer_desbloqueada(false)


func establecer_desbloqueada(activa: bool) -> void:
	desbloqueada = activa
	if _sprite != null:
		_sprite.modulate = Color(1.0, 1.0, 1.0, 1.0) if activa else Color(0.55, 0.65, 0.60, 0.5)


func _al_entrar_cuerpo(cuerpo: Node2D) -> void:
	if desbloqueada and cuerpo != null and cuerpo.is_in_group("jugador"):
		set_deferred("monitoring", false)
		salida_activada.emit()
