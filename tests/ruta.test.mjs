import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const route = require("../js/core/route-assessment.js");
const catalog = require("../js/data/guide-catalog.js");
const ROOT = path.resolve(import.meta.dirname, "..");
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");

test("R1. La ruta cubre las 7 fases del ciclo de vida con criterios obligatorios", () => {
  assert.deepEqual(route.PHASES.map((p) => p.id), [
    "concepcion", "preproduccion", "prototipo", "produccion", "pruebas", "lanzamiento", "mantenimiento"
  ]);
  for (const phase of route.PHASES) {
    assert.ok(phase.criteria.some((c) => c.required), `${phase.id} sin criterio obligatorio`);
    assert.equal(new Set(phase.criteria.map((c) => c.id)).size, phase.criteria.length);
  }
});

test("R2. evaluatePhase cubre válido, pendiente, inválido, vacío y reinicio", () => {
  const all = route.PHASES[0].criteria.map((c) => c.id);
  const ok = route.evaluatePhase("concepcion", all);
  assert.equal(ok.status, "valido");
  assert.equal(ok.score, 100);
  assert.deepEqual(ok.missing, []);

  const partial = route.evaluatePhase("concepcion", ["pitch", "referentes"]);
  assert.equal(partial.status, "pendiente");
  assert.equal(partial.score, 50);
  assert.equal(partial.missing.length, 2);
  assert.match(partial.message, /Faltan 2/);

  const onlyRequired = route.evaluatePhase("concepcion", ["pitch", "publico", "riesgo"]);
  assert.equal(onlyRequired.status, "valido");
  assert.equal(onlyRequired.score, 75);

  assert.equal(route.evaluatePhase("inexistente", ["pitch"]).status, "invalido");
  assert.equal(route.evaluatePhase("concepcion", ["bucle"]).status, "invalido");

  const empty = route.evaluatePhase("concepcion", []);
  assert.equal(empty.status, "vacio");
  assert.equal(empty.missing.length, 3);
  assert.equal(route.evaluatePhase("concepcion", null).status, "vacio");
  assert.equal(route.evaluatePhase("concepcion", [42]).status, "vacio");

  assert.equal(route.resetPhase("pruebas").status, "reset");
  assert.match(route.resetPhase("pruebas").message, /Pruebas y QA/);
  assert.match(route.resetPhase("nada").message, /autoevaluación/);
});

test("R3. summarizeRoute indica fases aprobadas y la siguiente", () => {
  assert.deepEqual(route.summarizeRoute(null), { passed: 0, total: 7, nextPhase: "concepcion" });
  assert.deepEqual(route.summarizeRoute({ concepcion: "valido", preproduccion: "pendiente" }), {
    passed: 1, total: 7, nextPhase: "preproduccion"
  });
  const all = Object.fromEntries(route.PHASES.map((p) => [p.id, "valido"]));
  assert.deepEqual(route.summarizeRoute(all), { passed: 7, total: 7, nextPhase: null });
});

test("R4. Ruta profesional: página, fases, ejemplos, SVG, descargas y enlaces", () => {
  const html = read("ruta-profesional.html");
  assert.match(html, /<html lang="es-CO">/);
  for (const phase of route.PHASES) {
    assert.match(html, new RegExp(`data-route-phase="${phase.id}"`), `Falta fase ${phase.id}`);
  }
  assert.ok((html.match(/<svg\b/g) || []).length >= 2, "Se esperan al menos 2 diagramas SVG");
  assert.match(html, /Mal hecho/);
  assert.match(html, /Bien hecho/);
  assert.match(html, /route-assessment\.js/);
  assert.doesNotMatch(html, /setTimeout|dossier/i);

  const downloads = [...html.matchAll(/href="(downloads\/[^"]+)"/g)].map((m) => m[1]);
  for (const rel of [
    "downloads/gdd-centinela-del-faro.html", "downloads/plantilla-gdd.md", "downloads/plan-hitos-backlog.md",
    "downloads/plan-pruebas-qa.md", "downloads/checklist-lanzamiento.md", "downloads/postmortem.md"
  ]) {
    assert.ok(downloads.includes(rel), `La ruta no enlaza ${rel}`);
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `Falta ${rel}`);
  }

  for (const file of ["index.html", "modulo-9-publicacion-multimotor.html", "modulo-11-ia-enemigos-navegacion.html"]) {
    assert.match(read(file), /href="ruta-profesional\.html"/, `${file} no enlaza la ruta`);
  }
});

test("R5. GDD descargable de Centinela es offline, imprimible y coherente con el módulo 3", () => {
  const gdd = read("downloads/gdd-centinela-del-faro.html");
  assert.match(gdd, /<html lang="es-CO">/);
  assert.match(gdd, /@media print/);
  assert.doesNotMatch(gdd, /https?:\/\/|<script/i);
  for (const fact of ["3 vidas", "1,1 s", "WASD", "Camera2D", "Fuera del alcance", "Micro-hitos"]) {
    assert.ok(gdd.includes(fact), `El GDD no menciona ${fact}`);
  }
  assert.match(read("modulo-3-gdd-vertical-slice.html"), /href="downloads\/gdd-centinela-del-faro\.html"/);
  const tpl = read("downloads/plantilla-gdd.md");
  for (const h of ["Bucle central", "Victoria", "Derrota", "Fuera del alcance", "Micro-hitos"]) {
    assert.ok(tpl.includes(h), `La plantilla no incluye ${h}`);
  }
});

test("R6. Cada módulo trae un recuadro «Para comprender mejor» con criterio verificable", () => {
  for (const m of catalog.MODULES) {
    const html = read(m.file);
    assert.match(html, /data-comprender-mejor/, `${m.file} sin recuadro`);
    assert.match(html, /¿Cómo sé que lo hice bien\?/, `${m.file} sin criterio verificable`);
  }
});

test("R7. Registro declara la autoevaluación de la ruta como evidencia opcional", () => {
  const registry = JSON.parse(read("deliverables.registry.json"));
  const opt = registry.optionalArtifacts.find((a) => a.id === "RUTA-AUTOEVAL");
  assert.ok(opt);
  assert.equal(opt.required, false);
  assert.equal(opt.station.page, "ruta-profesional.html");
});
