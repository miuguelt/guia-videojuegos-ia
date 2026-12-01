import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT_DIR = path.resolve(import.meta.dirname, "..");
const GODOT_DIR = path.join(ROOT_DIR, "centinela-del-faro");

function walkFiles(dir, extFilter) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".godot") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkFiles(full, extFilter));
    } else if (!extFilter || extFilter.includes(path.extname(entry.name).toLowerCase())) {
      out.push(full);
    }
  }
  return out;
}

test("1. Configuración project.godot v5 y documentación base del juego existen y son válidas", () => {
  const ini = fs.readFileSync(path.join(GODOT_DIR, "project.godot"), "utf8");
  assert.match(ini, /^config_version=5/m);
  assert.match(ini, /renderer\/rendering_method="gl_compatibility"/);
  assert.match(ini, /run\/main_scene="res:\/\/scenes\/menu_principal\.tscn"/);
  assert.match(ini, /EstadoJuego="\*res:\/\/scripts\/autoload\/estado_juego\.gd"/);
  for (const action of ["mover_arriba", "mover_abajo", "mover_izquierda", "mover_derecha", "pausar"]) {
    assert.match(ini, new RegExp(`^${action}=\\{`, "m"), `Falta acción ${action} en project.godot`);
  }

  for (const doc of ["PROJECT_CONTEXT.md", ".gitignore", "README.md", "default_bus_layout.tres"]) {
    assert.ok(fs.existsSync(path.join(GODOT_DIR, doc)), `Falta ${doc} en centinela-del-faro/`);
  }
  assert.match(ini, /buses\/default_bus_layout="res:\/\/default_bus_layout\.tres"/);

  for (const projDir of [GODOT_DIR, path.join(ROOT_DIR, "plantilla-juego-propio")]) {
    const busLayout = fs.readFileSync(path.join(projDir, "default_bus_layout.tres"), "utf8");
    assert.match(busLayout, /type="AudioBusLayout"/);
    assert.match(busLayout, /&"Musica"/);
    assert.match(busLayout, /&"Efectos"/);
  }
});

test("2. Las 12 escenas .tscn usan format=3/4 válido y todas las rutas res:// existen en disco", () => {
  const tscnFiles = walkFiles(GODOT_DIR, [".tscn"]);
  assert.equal(tscnFiles.length, 12);

  for (const file of tscnFiles) {
    const text = fs.readFileSync(file, "utf8");
    const header = text.match(/^\[gd_scene(?:\s+load_steps=(\d+))?\s+format=([34])\]/m);
    assert.ok(header, `Cabecera format=3/4 inválida en ${path.basename(file)}`);

    const extMatches = [...text.matchAll(/^\[ext_resource\b[^\]]*path="(res:\/\/[^"]+)"/gm)];
    const subMatches = [...text.matchAll(/^\[sub_resource\b/gm)];
    if (header[1]) {
      const declaredSteps = Number(header[1]);
      assert.equal(
        declaredSteps,
        1 + extMatches.length + subMatches.length,
        `load_steps incorrecto en ${path.basename(file)}`
      );
    }

    for (const m of extMatches) {
      const rel = m[1].replace("res://", "");
      assert.ok(fs.existsSync(path.join(GODOT_DIR, rel)), `Recurso faltante ${m[1]} citado en ${path.basename(file)}`);
    }
  }
});

test("3. Los 12 scripts GDScript 4 están libres de sintaxis obsoleta de Godot 3", () => {
  const gdFiles = walkFiles(GODOT_DIR, [".gd"]);
  assert.equal(gdFiles.length, 12);

  for (const file of gdFiles) {
    const code = fs.readFileSync(file, "utf8");
    const name = path.basename(file);
    assert.doesNotMatch(code, /\bKinematicBody2D\b/, `${name} usa KinematicBody2D`);
    assert.doesNotMatch(code, /\byield\s*\(/, `${name} usa yield()`);
    assert.doesNotMatch(code, /\bFile\.new\(/, `${name} usa File.new()`);
    assert.doesNotMatch(code, /(^|\s)export\s+var\b/m, `${name} usa export var sin @`);
    assert.doesNotMatch(code, /(^|\s)onready\s+var\b/m, `${name} usa onready var sin @`);
    assert.doesNotMatch(code, /move_and_slide\([^)\s]+/, `${name} pasa argumentos a move_and_slide()`);
  }
});

test("4. Los 8 sprites PNG, 3 sonidos WAV y el modelo GLB tienen firmas binarias válidas", () => {
  const pngFiles = walkFiles(path.join(GODOT_DIR, "assets", "sprites"), [".png"]);
  const wavFiles = walkFiles(path.join(GODOT_DIR, "assets", "audio"), [".wav"]);
  assert.equal(pngFiles.length, 8);
  assert.equal(wavFiles.length, 3);
  const glbPath = path.join(GODOT_DIR, "assets", "models", "faro_estilizado.glb");
  assert.ok(fs.existsSync(glbPath), "Falta modelo GLB faro_estilizado.glb generado desde Blender");
  const glbMagic = fs.readFileSync(glbPath).subarray(0, 4).toString("ascii");
  assert.equal(glbMagic, "glTF", "faro_estilizado.glb debe iniciar con cabecera binaria glTF");

  for (const png of pngFiles) {
    const buf = fs.readFileSync(png);
    assert.equal(buf.subarray(0, 8).toString("hex"), "89504e470d0a1a0a", `Firma PNG inválida: ${path.basename(png)}`);
  }

  for (const wav of wavFiles) {
    const buf = fs.readFileSync(wav);
    assert.equal(buf.subarray(0, 4).toString("ascii"), "RIFF", `Falta RIFF: ${path.basename(wav)}`);
    assert.equal(buf.subarray(8, 12).toString("ascii"), "WAVE", `Falta WAVE: ${path.basename(wav)}`);
  }
});
