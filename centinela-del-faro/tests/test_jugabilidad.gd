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
	await physics_frame
	_limpiar_hijos_prueba([proto])
	await process_frame


func _ejecutar_todo() -> void:
	await process_frame
	var estado := get_root().get_node_or_null("EstadoJuego")
	_asegurar(estado != null, "Autoload EstadoJuego disponible en SceneTree")
	if estado != null:
		_test_estado_y_guardado(estado)
		_test_jugador_invulnerabilidad(estado)
		await _test_dron_fsm()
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
