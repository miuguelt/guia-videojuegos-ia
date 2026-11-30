import math
import os
import bpy


def limpiar_escena() -> None:
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for data_block in (bpy.data.meshes, bpy.data.materials, bpy.data.lights, bpy.data.cameras):
        for item in list(data_block):
            data_block.remove(item, do_unlink=True)


def crear_material(
    nombre: str,
    color_rgba: tuple[float, float, float, float],
    roughness: float = 0.65,
    emission_rgba: tuple[float, float, float, float] | None = None,
    emission_strength: float = 0.0,
) -> bpy.types.Material:
    mat = bpy.data.materials.new(name=nombre)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf is not None:
        bsdf.inputs["Base Color"].default_value = color_rgba
        bsdf.inputs["Roughness"].default_value = roughness
        if emission_rgba is not None and "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = emission_rgba
            bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def asignar_material(obj: bpy.types.Object, mat: bpy.types.Material) -> None:
    if obj.data.materials:
        obj.data.materials[0] = mat
    else:
        obj.data.materials.append(mat)


def construir_faro() -> list[bpy.types.Object]:
    mat_piedra = crear_material("PiedraMuelle", (0.29, 0.37, 0.33, 1.0), roughness=0.85)
    mat_torre_clara = crear_material("TorreCrema", (0.94, 0.96, 0.93, 1.0), roughness=0.55)
    mat_salvia = crear_material("SalviaFaro", (0.25, 0.44, 0.34, 1.0), roughness=0.5)
    mat_oscuro = crear_material("TechoOscuro", (0.11, 0.16, 0.13, 1.0), roughness=0.45)
    mat_luz = crear_material(
        "LinternaAmbar",
        (0.96, 0.72, 0.12, 1.0),
        roughness=0.2,
        emission_rgba=(0.98, 0.78, 0.2, 1.0),
        emission_strength=1.8,
    )
    mat_cristal = crear_material(
        "CristalAguamarina",
        (0.22, 0.74, 0.97, 1.0),
        roughness=0.18,
        emission_rgba=(0.35, 0.85, 0.95, 1.0),
        emission_strength=0.6,
    )

    piezas: list[bpy.types.Object] = []

    bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=2.1, depth=0.6, location=(0.0, 0.0, 0.3))
    base = bpy.context.active_object
    base.name = "BasePiedra"
    asignar_material(base, mat_piedra)
    piezas.append(base)

    bpy.ops.mesh.primitive_cone_add(vertices=12, radius1=1.35, radius2=0.95, depth=3.2, location=(0.0, 0.0, 2.2))
    cuerpo = bpy.context.active_object
    cuerpo.name = "TorreFaro"
    asignar_material(cuerpo, mat_torre_clara)
    piezas.append(cuerpo)

    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=1.18, depth=0.65, location=(0.0, 0.0, 2.4))
    franja = bpy.context.active_object
    franja.name = "FranjaSalvia"
    asignar_material(franja, mat_salvia)
    piezas.append(franja)

    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=1.18, depth=0.22, location=(0.0, 0.0, 3.9))
    galeria = bpy.context.active_object
    galeria.name = "GaleriaSuperior"
    asignar_material(galeria, mat_oscuro)
    piezas.append(galeria)

    bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=0.72, depth=0.85, location=(0.0, 0.0, 4.42))
    linterna = bpy.context.active_object
    linterna.name = "CamaraLuminosa"
    asignar_material(linterna, mat_luz)
    piezas.append(linterna)

    bpy.ops.mesh.primitive_cone_add(vertices=10, radius1=1.05, radius2=0.04, depth=1.05, location=(0.0, 0.0, 5.36))
    techo = bpy.context.active_object
    techo.name = "TechoFaro"
    asignar_material(techo, mat_salvia)
    piezas.append(techo)

    for idx, angulo in enumerate((0.4, 2.5, 4.6), start=1):
        cx = math.cos(angulo) * 2.85
        cy = math.sin(angulo) * 2.85
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.35, location=(cx, cy, 0.55))
        cristal = bpy.context.active_object
        cristal.name = f"CristalMuelle{idx}"
        cristal.scale = (0.7, 0.7, 1.45)
        asignar_material(cristal, mat_cristal)
        piezas.append(cristal)

    return piezas


def contar_triangulos(objetos: list[bpy.types.Object]) -> int:
    total = 0
    for obj in objetos:
        if obj.type == "MESH":
            obj.data.calc_loop_triangles()
            total += len(obj.data.loop_triangles)
    return total


def main() -> None:
    raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    salida = os.path.join(raiz, "centinela-del-faro", "assets", "models", "faro_estilizado.glb")
    os.makedirs(os.path.dirname(salida), exist_ok=True)

    limpiar_escena()
    piezas = construir_faro()
    triangulos = contar_triangulos(piezas)

    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.export_scene.gltf(
        filepath=salida,
        export_format="GLB",
        export_materials="EXPORT",
    )
    print(f"FARO_GLB_OK ruta={salida} triangulos={triangulos}")


if __name__ == "__main__":
    main()
