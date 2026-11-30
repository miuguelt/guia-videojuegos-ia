extends Area2D

signal recolectado(valor: int)

@export var valor: int = 1

var _tiempo: float = 0.0
var _recolectado: bool = false
var _tiempo_salida: float = 0.0

@onready var _sprite: Sprite2D = $Sprite2D
@onready var _destello: CPUParticles2D = get_node_or_null("Destello")


func _ready() -> void:
	add_to_group("cristales")
	body_entered.connect(_al_entrar_cuerpo)


func _process(delta: float) -> void:
	if _recolectado:
		_tiempo_salida -= delta
		if _tiempo_salida <= 0.0:
			queue_free()
		return
	_tiempo += delta
	if _sprite != null:
		_sprite.position.y = sin(_tiempo * 3.5) * 4.0


func _al_entrar_cuerpo(cuerpo: Node2D) -> void:
	if _recolectado:
		return
	if cuerpo != null and cuerpo.is_in_group("jugador"):
		_recolectado = true
		set_deferred("monitoring", false)
		if _sprite != null:
			_sprite.visible = false
		if _destello != null:
			_destello.emitting = true
		_tiempo_salida = 0.28
		recolectado.emit(valor)
