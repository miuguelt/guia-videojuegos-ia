extends CharacterBody3D

@export var velocidad: float = 6.5
@export var gravedad: float = 18.0

@onready var _malla_visual: Node3D = $MallaVisual


func _physics_process(delta: float) -> void:
	if not is_on_floor():
		velocity.y -= gravedad * delta
	else:
		velocity.y = 0.0

	var entrada_2d: Vector2 = Input.get_vector(
		"mover_izquierda",
		"mover_derecha",
		"mover_arriba",
		"mover_abajo"
	)
	var direccion: Vector3 = Vector3(entrada_2d.x, 0.0, entrada_2d.y)
	if direccion.length() > 0.01:
		direccion = direccion.normalized()
		velocity.x = direccion.x * velocidad
		velocity.z = direccion.z * velocidad
		if _malla_visual != null:
			_malla_visual.look_at(global_position + direccion, Vector3.UP)
	else:
		velocity.x = move_toward(velocity.x, 0.0, velocidad)
		velocity.z = move_toward(velocity.z, 0.0, velocidad)

	move_and_slide()
