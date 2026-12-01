extends CharacterBody3D
## Jugador 3D en tercera persona del prototipo de Centinela del Faro.
##
## La diferencia con la versión 2D no es solo el eje Z: aquí el movimiento es
## RELATIVO A LA CÁMARA. Si moviéramos en espacio global, la tecla de avanzar
## empujaría siempre hacia -Z del mundo y, al girar la cámara, dejaría de ir
## hacia donde el jugador mira. Ese es el error más común al pasar de 2D a 3D.

@export var velocidad: float = 6.5
@export var velocidad_salto: float = 7.0
## Qué tan rápido el personaje encara la dirección caminada (giro por segundo).
@export var giro_por_segundo: float = 10.0
## Altura del pivote del brazo de cámara sobre el origen del personaje, en metros.
@export var altura_camara: float = 1.1

@onready var _malla_visual: Node3D = $MallaVisual
@onready var _brazo_camara: SpringArm3D = $SpringArm3D
@onready var _camara: Camera3D = $SpringArm3D/Camera3D

## La gravedad sale de la configuración del proyecto, no de un número escrito a
## mano: así el prototipo 3D y el juego 2D caen con la misma física.
var _gravedad: float = float(ProjectSettings.get_setting("physics/3d/default_gravity", 9.8))


func _ready() -> void:
	if _brazo_camara != null:
		_brazo_camara.position.y = altura_camara


## Convierte la entrada del teclado en una dirección sobre el plano del suelo,
## tomando como referencia hacia dónde mira la cámara.
## Devuelve Vector3.ZERO cuando no hay entrada: nunca normaliza un vector nulo.
func direccion_relativa_a_camara(entrada: Vector2) -> Vector3:
	if entrada.length() < 0.01:
		return Vector3.ZERO

	var referencia: Basis = global_transform.basis
	if _camara != null:
		referencia = _camara.global_transform.basis

	var adelante: Vector3 = -referencia.z
	var derecha: Vector3 = referencia.x
	adelante.y = 0.0
	derecha.y = 0.0

	# Cámara casi vertical (mirando a los pies): su frente aplastado se anula.
	# En ese caso se usa la orientación del propio personaje como respaldo.
	if adelante.length() < 0.001 or derecha.length() < 0.001:
		adelante = -global_transform.basis.z
		derecha = global_transform.basis.x
		adelante.y = 0.0
		derecha.y = 0.0

	# entrada.y es negativa al presionar «mover_arriba», igual que en 2D,
	# por eso se invierte para que avanzar signifique ir hacia adelante.
	var direccion: Vector3 = derecha.normalized() * entrada.x + adelante.normalized() * -entrada.y
	if direccion.length() < 0.001:
		return Vector3.ZERO
	return direccion.normalized()


## Gira la malla hacia la dirección caminada de forma interpolada.
## Un look_at() por fotograma gira de golpe y falla si la dirección se alinea
## con el eje vertical; lerp_angle() sobre el eje Y evita las dos cosas.
func orientacion_objetivo(direccion: Vector3) -> float:
	return atan2(-direccion.x, -direccion.z)


func _orientar_hacia(direccion: Vector3, delta: float) -> void:
	if _malla_visual == null:
		return
	var peso: float = clampf(giro_por_segundo * delta, 0.0, 1.0)
	_malla_visual.rotation.y = lerp_angle(
		_malla_visual.rotation.y,
		orientacion_objetivo(direccion),
		peso
	)


func _physics_process(delta: float) -> void:
	if not is_on_floor():
		velocity.y -= _gravedad * delta
	elif Input.is_action_just_pressed("saltar"):
		velocity.y = velocidad_salto

	var entrada: Vector2 = Input.get_vector(
		"mover_izquierda",
		"mover_derecha",
		"mover_arriba",
		"mover_abajo"
	)
	var direccion: Vector3 = direccion_relativa_a_camara(entrada)

	if direccion != Vector3.ZERO:
		velocity.x = direccion.x * velocidad
		velocity.z = direccion.z * velocidad
		_orientar_hacia(direccion, delta)
	else:
		velocity.x = move_toward(velocity.x, 0.0, velocidad)
		velocity.z = move_toward(velocity.z, 0.0, velocidad)

	move_and_slide()
