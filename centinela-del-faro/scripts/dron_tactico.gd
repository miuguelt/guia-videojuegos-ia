extends CharacterBody2D

enum Estado { PATRULLA, ALERTA, PERSECUCION, BUSQUEDA, RETORNO }

@export var desplazamiento_patrulla: Vector2 = Vector2(180.0, 0.0)
@export var radio_vision: float = 230.0
@export var tiempo_alerta: float = 0.5
@export var tiempo_busqueda: float = 2.0
@export var velocidad_patrulla: float = 90.0
@export var velocidad_persecucion: float = 135.0
@export var intervalo_ruta: float = 0.2

var _estado_actual: Estado = Estado.PATRULLA
var _punto_origen: Vector2 = Vector2.ZERO
var _punto_destino: Vector2 = Vector2.ZERO
var _ultima_posicion_vista: Vector2 = Vector2.ZERO
var _hacia_destino: bool = true
var _temporizador_alerta: float = 0.0
var _temporizador_busqueda: float = 0.0
var _temporizador_ruta: float = 0.0

@onready var _zona_impacto: Area2D = $ZonaImpacto
@onready var _agente: NavigationAgent2D = $AgenteRuta
@onready var _rayo: RayCast2D = $VistaRayo
@onready var _sprite: Sprite2D = $Sprite2D


func _ready() -> void:
	_punto_origen = global_position
	_punto_destino = _punto_origen + desplazamiento_patrulla
	if _zona_impacto != null:
		_zona_impacto.body_entered.connect(_al_tocar_cuerpo)
	if _agente != null:
		_agente.target_desired_distance = 12.0
		_agente.path_desired_distance = 12.0


func _physics_process(delta: float) -> void:
	var jugador: Node2D = _buscar_jugador()
	var ve_jugador: bool = _comprobar_linea_vision(jugador)

	if ve_jugador and jugador != null:
		_ultima_posicion_vista = jugador.global_position
		if _estado_actual == Estado.PATRULLA or _estado_actual == Estado.RETORNO or _estado_actual == Estado.BUSQUEDA:
			_estado_actual = Estado.ALERTA
			_temporizador_alerta = tiempo_alerta
			velocity = Vector2.ZERO
		elif _estado_actual == Estado.ALERTA:
			_temporizador_alerta -= delta
			velocity = Vector2.ZERO
			if _temporizador_alerta <= 0.0:
				_estado_actual = Estado.PERSECUCION
	elif _estado_actual == Estado.ALERTA:
		_estado_actual = Estado.RETORNO
	elif _estado_actual == Estado.PERSECUCION:
		_estado_actual = Estado.BUSQUEDA
		_temporizador_busqueda = tiempo_busqueda
		_fijar_destino(_ultima_posicion_vista)

	match _estado_actual:
		Estado.PATRULLA:
			_ejecutar_patrulla()
		Estado.ALERTA:
			velocity = Vector2.ZERO
		Estado.PERSECUCION:
			_temporizador_ruta -= delta
			if _temporizador_ruta <= 0.0 and jugador != null:
				_temporizador_ruta = intervalo_ruta
				_fijar_destino(jugador.global_position)
			_mover_hacia_agente(velocidad_persecucion)
		Estado.BUSQUEDA:
			_temporizador_busqueda -= delta
			_mover_hacia_agente(velocidad_patrulla)
			if _temporizador_busqueda <= 0.0 or global_position.distance_to(_ultima_posicion_vista) < 16.0:
				_estado_actual = Estado.RETORNO
				_fijar_destino(_punto_origen)
		Estado.RETORNO:
			_temporizador_ruta -= delta
			if _temporizador_ruta <= 0.0:
				_temporizador_ruta = intervalo_ruta
				_fijar_destino(_punto_origen)
			if global_position.distance_to(_punto_origen) < 12.0:
				_estado_actual = Estado.PATRULLA
				_hacia_destino = true
				velocity = Vector2.ZERO
			else:
				_mover_hacia_agente(velocidad_patrulla)

	_actualizar_color_estado()
	move_and_slide()


func _comprobar_linea_vision(jugador: Node2D) -> bool:
	if jugador == null or _rayo == null:
		return false
	var delta_vec: Vector2 = jugador.global_position - global_position
	if delta_vec.length() > radio_vision:
		return false
	_rayo.target_position = delta_vec
	_rayo.force_raycast_update()
	if not _rayo.is_colliding():
		return false
	var colision: Object = _rayo.get_collider()
	return colision is Node and (colision as Node).is_in_group("jugador")


func _fijar_destino(destino: Vector2) -> void:
	if _agente != null:
		_agente.target_position = destino


func _mover_hacia_agente(rapidez: float) -> void:
	if _agente == null or _agente.is_navigation_finished():
		velocity = Vector2.ZERO
		return
	var siguiente: Vector2 = _agente.get_next_path_position()
	var dir: Vector2 = siguiente - global_position
	velocity = dir.normalized() * rapidez if dir.length() > 1.0 else Vector2.ZERO


func _ejecutar_patrulla() -> void:
	var meta: Vector2 = _punto_destino if _hacia_destino else _punto_origen
	if global_position.distance_to(meta) < 8.0:
		_hacia_destino = not _hacia_destino
		meta = _punto_destino if _hacia_destino else _punto_origen
	var vec_meta: Vector2 = meta - global_position
	velocity = vec_meta.normalized() * velocidad_patrulla if vec_meta.length() > 1.0 else Vector2.ZERO


func _actualizar_color_estado() -> void:
	if _sprite == null:
		return
	match _estado_actual:
		Estado.ALERTA:
			_sprite.modulate = Color(1.0, 0.85, 0.35, 1.0)
		Estado.PERSECUCION:
			_sprite.modulate = Color(1.0, 0.45, 0.45, 1.0)
		_:
			_sprite.modulate = Color(1.0, 1.0, 1.0, 1.0)


func _buscar_jugador() -> Node2D:
	var candidatos: Array[Node] = get_tree().get_nodes_in_group("jugador")
	if candidatos.is_empty():
		return null
	return candidatos[0] as Node2D


func _al_tocar_cuerpo(cuerpo: Node2D) -> void:
	if cuerpo != null and cuerpo.is_in_group("jugador") and cuerpo.has_method("recibir_dano"):
		cuerpo.recibir_dano(1)
