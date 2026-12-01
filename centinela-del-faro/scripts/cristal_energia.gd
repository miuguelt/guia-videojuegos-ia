extends Area2D

signal recolectado(valor: int)

@export var valor: int = 1

var _tiempo: float = 0.0
var _recolectado: bool = false
var _tiempo_salida: float = 0.0

@onready var _sprite: Sprite2D = $Sprite2D
@onready var _destello: CPUParticles2D = get_node_or_null("Destello")

var _escala_inicial: Vector2 = Vector2.ONE


func _ready() -> void:
	add_to_group("cristales")
	if _sprite != null:
		_escala_inicial = _sprite.scale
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
		_reproducir_golpe_de_recogida()
		if _destello != null:
			_destello.emitting = true
		_tiempo_salida = 0.28
		recolectado.emit(valor)


## Golpe de escala y apagado al recoger: el tercer pilar del game feel.
## Se interpola solo el sprite, nunca la posición del cuerpo, para no quitarle
## el control a la física. Duración corta (0,22 s) para que se lea como
## respuesta al toque y no como una espera.
func _reproducir_golpe_de_recogida() -> void:
	if _sprite == null:
		return
	var efecto: Tween = create_tween().set_parallel(true)
	efecto.tween_property(_sprite, "scale", _escala_inicial * 1.6, 0.18) \
		.set_ease(Tween.EASE_OUT).set_trans(Tween.TRANS_BACK)
	efecto.tween_property(_sprite, "modulate:a", 0.0, 0.22)
