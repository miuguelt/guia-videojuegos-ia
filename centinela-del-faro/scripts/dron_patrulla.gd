extends CharacterBody2D

enum Estado { PATRULLA, PERSECUCION, RETORNO }

@export var desplazamiento_patrulla: Vector2 = Vector2(180.0, 0.0)
@export var radio_deteccion: float = 180.0
@export var velocidad_patrulla: float = 95.0
@export var velocidad_persecucion: float = 135.0

var _estado_actual: Estado = Estado.PATRULLA
var _punto_origen: Vector2 = Vector2.ZERO
var _punto_destino: Vector2 = Vector2.ZERO
var _hacia_destino: bool = true

@onready var _zona_impacto: Area2D = $ZonaImpacto


func _ready() -> void:
	_punto_origen = global_position
	_punto_destino = _punto_origen + desplazamiento_patrulla
	if _zona_impacto != null:
		_zona_impacto.body_entered.connect(_al_tocar_cuerpo)


func _physics_process(_delta: float) -> void:
	var objetivo_jugador: Node2D = _buscar_jugador()
	var distancia_jugador: float = INF
	if objetivo_jugador != null:
		distancia_jugador = global_position.distance_to(objetivo_jugador.global_position)

	if distancia_jugador <= radio_deteccion:
		_estado_actual = Estado.PERSECUCION
	elif _estado_actual == Estado.PERSECUCION:
		_estado_actual = Estado.RETORNO

	match _estado_actual:
		Estado.PATRULLA:
			_ejecutar_patrulla()
		Estado.PERSECUCION:
			if objetivo_jugador != null:
				var dir: Vector2 = (objetivo_jugador.global_position - global_position).normalized()
				velocity = dir * velocidad_persecucion
			else:
				_estado_actual = Estado.RETORNO
		Estado.RETORNO:
			var dist_origen: float = global_position.distance_to(_punto_origen)
			if dist_origen < 10.0:
				_estado_actual = Estado.PATRULLA
				_hacia_destino = true
				velocity = Vector2.ZERO
			else:
				velocity = (_punto_origen - global_position).normalized() * velocidad_patrulla

	move_and_slide()


func _ejecutar_patrulla() -> void:
	var meta: Vector2 = _punto_destino if _hacia_destino else _punto_origen
	if global_position.distance_to(meta) < 8.0:
		_hacia_destino = not _hacia_destino
		meta = _punto_destino if _hacia_destino else _punto_origen
	var vector_meta: Vector2 = meta - global_position
	velocity = vector_meta.normalized() * velocidad_patrulla if vector_meta.length() > 1.0 else Vector2.ZERO


func _buscar_jugador() -> Node2D:
	var candidatos: Array[Node] = get_tree().get_nodes_in_group("jugador")
	if candidatos.is_empty():
		return null
	var primero: Node = candidatos[0]
	return primero as Node2D


func _al_tocar_cuerpo(cuerpo: Node2D) -> void:
	if cuerpo != null and cuerpo.is_in_group("jugador") and cuerpo.has_method("recibir_dano"):
		cuerpo.recibir_dano(1)
