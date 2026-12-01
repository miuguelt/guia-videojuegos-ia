extends SceneTree

var _fallos: int = 0
var _iniciado: bool = false


func _asegurar(condicion: bool, mensaje: String) -> void:
	if not condicion:
		push_error("FALLO_TEST: " + mensaje)
		_fallos += 1
	else:
		print("PASS:", mensaje)


func _limpiar_hijos_prueba(nodos: Array[Node]) -> void:
	for n in nodos:
		if is_instance_valid(n):
			if n.get_parent() != null:
				n.get_parent().remove_child(n)
			n.free()


func _silenciar_reproductores(raiz: Node) -> void:
	for snd_name in ["AudioCristal", "AudioDano", "AudioVictoria"]:
		var snd: AudioStreamPlayer = raiz.get_node_or_null(snd_name)
		if snd != null:
			snd.stop()
			snd.stream = null


## Hito 0 del Módulo 6: sin estas acciones el jugador no se mueve y el motor no
## reporta ningún error. Es el fallo más silencioso del proyecto, así que se
## comprueba antes que cualquier otra cosa.
func _test_entrada_del_proyecto() -> void:
	for accion in ["mover_arriba", "mover_abajo", "mover_izquierda", "mover_derecha", "pausar", "saltar"]:
		_asegurar(InputMap.has_action(accion), "El proyecto declara la accion %s" % accion)
	for capa in [[1, "Muros"], [2, "Jugador"], [3, "Cristales"], [4, "Enemigos"], [5, "Baliza"]]:
		var clave: String = "layer_names/2d_physics/layer_%d" % capa[0]
		_asegurar(
			str(ProjectSettings.get_setting(clave, "")) == capa[1],
			"La capa 2D %d se llama %s" % [capa[0], capa[1]]
		)


## Hito 8: el botón Reintentar de pantalla_final.gd llama a iniciar_nueva_partida()
## antes de cargar la zona, de modo que la partida no arrastre el estado perdido.
func _test_reinicio_de_partida(estado: Node) -> void:
	estado.iniciar_nueva_partida()
	estado.registrar_cristal(3)
	estado.aplicar_dano(2)
	_asegurar(estado.vida_actual < estado.vida_maxima, "La partida queda dañada antes de reiniciar")

	estado.iniciar_nueva_partida()
	_asegurar(estado.vida_actual == estado.vida_maxima, "Reintentar restaura la vida completa")
	_asegurar(estado.cristales_totales == 0, "Reintentar pone los cristales en cero")
	_asegurar(estado.nivel_actual == "zona_muelle", "Reintentar vuelve a la Zona 1")
	_asegurar(not estado.victoria_final, "Reintentar limpia la marca de victoria")


## Hito 6: el HUD reacciona a la señal estado_actualizado y no lee el estado en
## cada fotograma. Se comprueba el efecto observable (el texto cambia), no que
## exista la conexión.
func _test_hud_reactivo(estado: Node) -> void:
	estado.iniciar_nueva_partida()
	var escena: PackedScene = load("res://scenes/ui/hud.tscn")
	var hud: CanvasLayer = escena.instantiate()
	get_root().add_child(hud)
	await process_frame

	_asegurar(
		hud.process_mode == Node.PROCESS_MODE_ALWAYS,
		"HUD usa PROCESS_MODE_ALWAYS para que la pausa siga respondiendo"
	)
	var etiqueta: Label = hud.get_node("BarraSuperior/Margen/Fila/EtiquetaCristales")
	var texto_inicial: String = etiqueta.text

	estado.registrar_cristal(1)
	await process_frame
	_asegurar(
		etiqueta.text != texto_inicial,
		"HUD refresca los cristales al recibir estado_actualizado"
	)

	var etiqueta_vidas: Label = hud.get_node("BarraSuperior/Margen/Fila/EtiquetaVidas")
	var vidas_antes: String = etiqueta_vidas.text
	estado.aplicar_dano(1)
	await process_frame
	_asegurar(etiqueta_vidas.text != vidas_antes, "HUD refresca las vidas al recibir daño")

	_limpiar_hijos_prueba([hud])


func _test_estado_y_guardado(estado: Node) -> void:
	var ruta: String = estado.RUTA_GUARDADO
	var tenia_archivo := FileAccess.file_exists(ruta)
	var respaldo := ""
	if tenia_archivo:
		var f_read := FileAccess.open(ruta, FileAccess.READ)
		if f_read != null:
			respaldo = f_read.get_as_text()
			f_read.close()

	estado.iniciar_nueva_partida()
	estado.registrar_cristal(2)
	estado.aplicar_dano(1)
	_asegurar(estado.guardar_partida(), "EstadoJuego guarda partida en user://save.json")

	estado.iniciar_nueva_partida()
	estado.cristales_totales = 0
	_asegurar(estado.cargar_partida(), "EstadoJuego carga partida válida desde JSON")
	_asegurar(estado.cristales_totales == 2, "Restaura cristales_totales == 2")
	_asegurar(estado.vida_actual == 2, "Restaura vida_actual == 2")
	_asegurar(estado.nivel_actual == "zona_muelle", "Restaura nivel_actual == zona_muelle")

	var f_bad := FileAccess.open(ruta, FileAccess.WRITE)
	if f_bad != null:
		f_bad.store_string("{json_corrupto")
		f_bad.close()
	_asegurar(not estado.cargar_partida(), "Resiste JSON corrupto sin fallar")

	if tenia_archivo:
		var f_restore := FileAccess.open(ruta, FileAccess.WRITE)
		if f_restore != null:
			f_restore.store_string(respaldo)
			f_restore.close()
	else:
		DirAccess.remove_absolute(ProjectSettings.globalize_path(ruta))


func _test_jugador_invulnerabilidad(estado: Node) -> void:
	estado.iniciar_nueva_partida()
	var escena: PackedScene = load("res://scenes/entidades/jugador.tscn")
	var jug: CharacterBody2D = escena.instantiate()
	get_root().add_child(jug)
	_asegurar(jug.get_node_or_null("AnimatedSprite2D") != null, "Jugador incluye AnimatedSprite2D animado")
	_asegurar(jug.collision_layer == 2 and jug.collision_mask == 1, "Jugador configura capas/máscaras (Layer 2 / Mask 1)")

	jug.recibir_dano(1)
	jug.recibir_dano(1)
	_asegurar(estado.vida_actual == 2, "Invulnerabilidad bloquea doble golpe inmediato")

	jug._actualizar_invulnerabilidad(1.2)
	jug.recibir_dano(1)
	_asegurar(estado.vida_actual == 1, "Tras terminar invulnerabilidad vuelve a recibir daño")

	_limpiar_hijos_prueba([jug])


func _test_dron_fsm() -> void:
	var jug_scn: PackedScene = load("res://scenes/entidades/jugador.tscn")
	var dron_scn: PackedScene = load("res://scenes/entidades/dron_patrulla.tscn")
	var jug: CharacterBody2D = jug_scn.instantiate()
	var dron: CharacterBody2D = dron_scn.instantiate()
	jug.position = Vector2(500.0, 0.0)
	dron.position = Vector2(0.0, 0.0)
	get_root().add_child(jug)
	get_root().add_child(dron)

	await physics_frame
	_asegurar(dron._estado_actual == dron.Estado.PATRULLA, "Dron inicia en PATRULLA lejos del jugador")

	jug.position = Vector2(140.0, 0.0)
	for _i in range(14):
		await physics_frame
	_asegurar(dron._estado_actual == dron.Estado.PERSECUCION, "Dron cambia a PERSECUCION dentro del radio")
	_asegurar(dron.global_position.x > 12.0, "Dron avanza físicamente hacia el jugador")

	jug.position = Vector2(600.0, 0.0)
	await physics_frame
	_asegurar(dron._estado_actual == dron.Estado.RETORNO, "Dron cambia a RETORNO al alejarse el jugador")

	_limpiar_hijos_prueba([dron, jug])


func _test_niveles_y_prototipo_3d(estado: Node) -> void:
	estado.iniciar_nueva_partida()
	var muelle_scn: PackedScene = load("res://scenes/niveles/zona_muelle.tscn")
	var muelle: Node2D = muelle_scn.instantiate()
	get_root().add_child(muelle)
	_silenciar_reproductores(muelle)
	var baliza: Area2D = muelle.get_node("BalizaSalida")
	_asegurar(not baliza.desbloqueada, "Baliza inicia bloqueada en Zona 1")

	var cristales := get_nodes_in_group("cristales")
	_asegurar(cristales.size() == 3, "Zona 1 contiene exactamente 3 cristales")
	for c in cristales:
		c.recolectado.emit(1)
	_asegurar(baliza.desbloqueada, "Baliza se desbloquea al recoger los 3 cristales")
	_silenciar_reproductores(muelle)
	await process_frame
	_limpiar_hijos_prueba([muelle])

	var torre_scn: PackedScene = load("res://scenes/niveles/zona_torre.tscn")
	var torre: Node2D = torre_scn.instantiate()
	get_root().add_child(torre)
	_silenciar_reproductores(torre)
	_asegurar(get_nodes_in_group("cristales").size() == 5, "Zona 2 contiene exactamente 5 cristales")
	_asegurar(torre.get_node_or_null("DronPatrulla2") != null, "Zona 2 incluye 2 drones patrulleros")
	var primer_cris := get_nodes_in_group("cristales")[0]
	_asegurar(primer_cris.get_node_or_null("Destello") is CPUParticles2D, "Cristal incluye partículas CPUParticles2D")

	# Tercer pilar del game feel: al recoger, el sprite recibe un golpe de escala
	# interpolado. Se comprueba el comportamiento observable (la escala crece y la
	# transparencia baja), no la existencia del nodo.
	var sprite_cris: Sprite2D = primer_cris.get_node("Sprite2D")
	var escala_antes: Vector2 = sprite_cris.scale
	var jugadores := get_nodes_in_group("jugador")
	_asegurar(jugadores.size() >= 1, "Zona 2 instancia al jugador en el grupo \"jugador\"")
	primer_cris._al_entrar_cuerpo(jugadores[0])
	await process_frame
	await process_frame
	_asegurar(sprite_cris.scale.x > escala_antes.x, "Al recoger, el cristal crece con create_tween()")
	_asegurar(sprite_cris.modulate.a < 1.0, "Al recoger, el cristal se apaga de forma interpolada")

	await process_frame
	_limpiar_hijos_prueba([torre])

	var tactico_scn: PackedScene = load("res://scenes/niveles/zona_faro_tactico.tscn")
	var tactico: Node2D = tactico_scn.instantiate()
	get_root().add_child(tactico)
	_silenciar_reproductores(tactico)
	_asegurar(tactico.get_node_or_null("RegionNavegacion") is NavigationRegion2D, "Zona 3 incluye NavigationRegion2D")
	_asegurar(tactico.get_node_or_null("RegionNavegacion/CapaMurosTileMap") is TileMapLayer, "Zona 3 incluye TileMapLayer real de muros")
	var dron_tac := tactico.get_node_or_null("DronTactico1")
	_asegurar(dron_tac != null and dron_tac.get_node_or_null("AgenteRuta") is NavigationAgent2D, "Zona 3 incluye DronTactico con NavigationAgent2D")
	_asegurar(dron_tac != null and dron_tac.get_node_or_null("VistaRayo") is RayCast2D, "Zona 3 incluye DronTactico con RayCast2D")
	_asegurar(get_nodes_in_group("cristales").size() == 5, "Zona 3 contiene exactamente 5 cristales")
	await physics_frame
	_silenciar_reproductores(tactico)
	_limpiar_hijos_prueba([tactico])

	var proto_scn: PackedScene = load("res://scenes/niveles/prototipo_3d.tscn")
	var proto: Node3D = proto_scn.instantiate()
	get_root().add_child(proto)
	var jug3d: CharacterBody3D = proto.get_node_or_null("Jugador3D")
	_asegurar(jug3d != null, "Prototipo 3D instancia Jugador3D")
	_asegurar(proto.get_node_or_null("Jugador3D/SpringArm3D/Camera3D") != null, "Prototipo 3D incluye SpringArm3D y Camera3D")
	_asegurar(proto.get_node_or_null("FaroEstilizado") != null, "Prototipo 3D instancia faro_estilizado.glb")
	_asegurar(proto.get_node_or_null("ColisionFaro/CollisionShape3D") is CollisionShape3D, "Prototipo 3D envuelve el faro con colision real")
	_asegurar(proto.get_node_or_null("Jugador3D/MallaVisual/VisorFrente") != null, "Jugador3D muestra un visor que revela hacia donde mira")
	_asegurar(proto.get_node_or_null("ColisionFaro/ZumbidoFaro") is AudioStreamPlayer3D, "Prototipo 3D incluye audio posicional AudioStreamPlayer3D")
	var detalle: MeshInstance3D = proto.get_node_or_null("ColisionFaro/DetalleGaleria")
	_asegurar(detalle != null and detalle.visibility_range_end > 0.0, "Prototipo 3D aplica LOD con visibility_range_end")

	# Capas y mascaras 3D: el jugador vive en la capa Jugador y solo choca con Muros.
	_asegurar(jug3d != null and jug3d.collision_layer == 2, "Jugador3D ocupa la capa 3D Jugador")
	_asegurar(jug3d != null and jug3d.collision_mask == 1, "Jugador3D solo colisiona con la capa 3D Muros")
	var brazo: SpringArm3D = proto.get_node_or_null("Jugador3D/SpringArm3D")
	_asegurar(brazo != null and brazo.collision_mask == 1, "SpringArm3D vigila la capa Muros para no atravesar paredes")

	# La accion de salto ya se comprueba en _test_entrada_del_proyecto junto con
	# las otras cinco del Hito 0; aqui solo importa su efecto en el prototipo 3D.

	# Movimiento relativo a la camara: es la diferencia real entre 2D y 3D.
	if jug3d != null:
		_asegurar(jug3d.direccion_relativa_a_camara(Vector2.ZERO) == Vector3.ZERO, "Sin entrada, la direccion 3D es exactamente cero")
		var al_frente: Vector3 = jug3d.direccion_relativa_a_camara(Vector2(0.0, -1.0))
		_asegurar(al_frente.distance_to(Vector3(0.0, 0.0, -1.0)) < 0.05, "Avanzar lleva hacia el frente de la camara (-Z)")
		_asegurar(is_zero_approx(al_frente.y), "La direccion 3D nunca empuja hacia arriba ni hacia abajo")
		jug3d.rotation.y = PI / 2.0
		await physics_frame
		var girado: Vector3 = jug3d.direccion_relativa_a_camara(Vector2(0.0, -1.0))
		_asegurar(girado.distance_to(Vector3(-1.0, 0.0, 0.0)) < 0.05, "Al girar la camara, avanzar cambia de direccion en el mundo")
		jug3d.rotation.y = 0.0
		# El giro de la malla es interpolado, no instantaneo.
		_asegurar(absf(jug3d.orientacion_objetivo(Vector3(0.0, 0.0, -1.0))) < 0.001, "Mirar al frente equivale a rotacion Y cero")
		_asegurar(absf(jug3d.orientacion_objetivo(Vector3(1.0, 0.0, 0.0)) + PI / 2.0) < 0.001, "Mirar a la derecha equivale a rotacion Y de -90 grados")
	await physics_frame
	_limpiar_hijos_prueba([proto])
	await process_frame


func _ejecutar_todo() -> void:
	await process_frame
	var estado := get_root().get_node_or_null("EstadoJuego")
	_asegurar(estado != null, "Autoload EstadoJuego disponible en SceneTree")
	if estado != null:
		_test_entrada_del_proyecto()
		_test_estado_y_guardado(estado)
		_test_reinicio_de_partida(estado)
		_test_jugador_invulnerabilidad(estado)
		await _test_dron_fsm()
		await _test_hud_reactivo(estado)
		await _test_niveles_y_prototipo_3d(estado)
	await process_frame
	if _fallos == 0:
		print("GODOT_TESTS_PASSED")
	else:
		print("GODOT_TESTS_FAILED:", _fallos)
	quit(1 if _fallos > 0 else 0)


func _process(_delta: float) -> bool:
	if not _iniciado:
		_iniciado = true
		_ejecutar_todo()
	return false
