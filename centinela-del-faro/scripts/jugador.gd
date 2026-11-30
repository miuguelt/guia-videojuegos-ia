extends CharacterBody2D

signal jugador_herido

@export var velocidad: float = 210.0
@export var tiempo_invulnerable: float = 1.1

var _invulnerable_restante: float = 0.0
var _tiempo_parpadeo: float = 0.0

@onready var _anim: AnimatedSprite2D = get_node_or_null("AnimatedSprite2D")


func _ready() -> void:
	add_to_group("jugador")


func _physics_process(delta: float) -> void:
	var direccion: Vector2 = Input.get_vector(
		"mover_izquierda",
		"mover_derecha",
		"mover_arriba",
		"mover_abajo"
	)
	velocity = direccion * velocidad
	move_and_slide()
	_actualizar_animacion(direccion)
	_actualizar_invulnerabilidad(delta)


func _actualizar_animacion(direccion: Vector2) -> void:
	if _anim == null:
		return
	if direccion.length() > 0.05:
		if absf(direccion.x) > 0.05:
			_anim.flip_h = direccion.x < 0.0
		if _anim.animation != "caminar":
			_anim.play("caminar")
	elif _anim.animation != "reposo":
		_anim.play("reposo")


func recibir_dano(cantidad: int = 1) -> void:
	if _invulnerable_restante > 0.0:
		return
	_invulnerable_restante = tiempo_invulnerable
	_tiempo_parpadeo = 0.0
	EstadoJuego.aplicar_dano(cantidad)
	jugador_herido.emit()


func _actualizar_invulnerabilidad(delta: float) -> void:
	if _invulnerable_restante > 0.0:
		_invulnerable_restante = max(0.0, _invulnerable_restante - delta)
		_tiempo_parpadeo += delta * 18.0
		modulate.a = 0.45 if sin(_tiempo_parpadeo) > 0.0 else 1.0
	elif modulate.a != 1.0:
		modulate.a = 1.0
