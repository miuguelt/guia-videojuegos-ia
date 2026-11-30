extends Node

signal estado_actualizado
signal partida_perdida
signal nivel_completado

const RUTA_GUARDADO: String = "user://save.json"
const NIVELES_VALIDOS: Dictionary = {
	"zona_muelle": "res://scenes/niveles/zona_muelle.tscn",
	"zona_torre": "res://scenes/niveles/zona_torre.tscn",
	"zona_faro_tactico": "res://scenes/niveles/zona_faro_tactico.tscn"
}

var vida_maxima: int = 3
var vida_actual: int = 3
var cristales_totales: int = 0
var mejor_puntaje: int = 0
var nivel_actual: String = "zona_muelle"
var victoria_final: bool = false


func _ready() -> void:
	cargar_mejor_puntaje()


func iniciar_nueva_partida() -> void:
	vida_actual = vida_maxima
	cristales_totales = 0
	nivel_actual = "zona_muelle"
	victoria_final = false
	estado_actualizado.emit()


func registrar_cristal(valor: int = 1) -> void:
	cristales_totales += max(1, valor)
	if cristales_totales > mejor_puntaje:
		mejor_puntaje = cristales_totales
	estado_actualizado.emit()


func aplicar_dano(cantidad: int = 1) -> void:
	if vida_actual <= 0:
		return
	vida_actual = max(0, vida_actual - max(1, cantidad))
	estado_actualizado.emit()
	if vida_actual == 0:
		victoria_final = false
		guardar_mejor_puntaje_solo()
		partida_perdida.emit()


func completar_nivel(siguiente: String, es_final: bool) -> void:
	victoria_final = es_final
	if NIVELES_VALIDOS.has(siguiente):
		nivel_actual = siguiente
	if cristales_totales > mejor_puntaje:
		mejor_puntaje = cristales_totales
	guardar_partida()
	nivel_completado.emit()


func ruta_nivel_actual() -> String:
	return NIVELES_VALIDOS.get(nivel_actual, NIVELES_VALIDOS["zona_muelle"])


func tiene_guardado() -> bool:
	return FileAccess.file_exists(RUTA_GUARDADO)


func guardar_partida() -> bool:
	var datos: Dictionary = {
		"nivel_actual": nivel_actual,
		"cristales": cristales_totales,
		"vida": max(1, vida_actual),
		"mejor_puntaje": max(mejor_puntaje, cristales_totales)
	}
	var archivo: FileAccess = FileAccess.open(RUTA_GUARDADO, FileAccess.WRITE)
	if archivo == null:
		return false
	archivo.store_string(JSON.stringify(datos))
	archivo.close()
	return true


func guardar_mejor_puntaje_solo() -> void:
	var previo: Dictionary = _leer_diccionario_guardado()
	var nivel_previo: String = str(previo.get("nivel_actual", "zona_muelle"))
	if not NIVELES_VALIDOS.has(nivel_previo):
		nivel_previo = "zona_muelle"
	var datos: Dictionary = {
		"nivel_actual": nivel_previo,
		"cristales": int(clamp(int(previo.get("cristales", 0)), 0, 999)),
		"vida": int(clamp(int(previo.get("vida", vida_maxima)), 1, vida_maxima)),
		"mejor_puntaje": max(mejor_puntaje, cristales_totales)
	}
	var archivo: FileAccess = FileAccess.open(RUTA_GUARDADO, FileAccess.WRITE)
	if archivo != null:
		archivo.store_string(JSON.stringify(datos))
		archivo.close()


func cargar_mejor_puntaje() -> void:
	var datos: Dictionary = _leer_diccionario_guardado()
	if datos.has("mejor_puntaje"):
		mejor_puntaje = int(clamp(int(datos["mejor_puntaje"]), 0, 999))


func cargar_partida() -> bool:
	var datos: Dictionary = _leer_diccionario_guardado()
	if datos.is_empty():
		return false
	var nivel_leido: String = str(datos.get("nivel_actual", "zona_muelle"))
	if not NIVELES_VALIDOS.has(nivel_leido):
		nivel_leido = "zona_muelle"
	nivel_actual = nivel_leido
	cristales_totales = int(clamp(int(datos.get("cristales", 0)), 0, 999))
	vida_actual = int(clamp(int(datos.get("vida", vida_maxima)), 1, vida_maxima))
	mejor_puntaje = int(clamp(int(datos.get("mejor_puntaje", cristales_totales)), 0, 999))
	victoria_final = false
	estado_actualizado.emit()
	return true


func _leer_diccionario_guardado() -> Dictionary:
	if not FileAccess.file_exists(RUTA_GUARDADO):
		return {}
	var archivo: FileAccess = FileAccess.open(RUTA_GUARDADO, FileAccess.READ)
	if archivo == null:
		return {}
	var contenido: String = archivo.get_as_text()
	archivo.close()
	var analizador := JSON.new()
	if analizador.parse(contenido) != OK:
		return {}
	if typeof(analizador.data) != TYPE_DICTIONARY:
		return {}
	return analizador.data
