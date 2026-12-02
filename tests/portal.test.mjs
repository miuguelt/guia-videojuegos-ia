import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const catalog = require("../js/data/guide-catalog.js");
const store = require("../js/core/store.js");
const simFnd = require("../js/core/simulators-foundation.js");
const simPrd = require("../js/core/simulators-production.js");
const simScl = require("../js/core/simulators-scale.js");
const simExtra = require("../js/core/simulators-visual-extra.js");
const simVis = require("../js/core/simulators-visual.js");
const miniEngine = require("../js/core/mini-centinela-engine.js");
const quizEngine = require("../js/core/quiz-engine.js");
const zipBundle = require("../js/core/zip-bundle.js");
const centinelaBundle = require("../js/data/centinela-bundle.js");
const plantillaBundle = require("../js/data/plantilla-bundle.js");
const audioSynth = require("../js/core/audio-synth.js");
const assetLib = require("../tools/godot-asset-lib.cjs");

const ROOT_DIR = path.resolve(import.meta.dirname, "..");

function createMemoryStorage(broken = false) {
  const map = new Map();
  return {
    getItem(k) {
      if (broken) return "{invalid-json";
      return map.has(k) ? map.get(k) : null;
    },
    setItem(k, v) {
      if (broken) throw new Error("storage error");
      map.set(k, String(v));
    }
  };
}

test("1. Catálogo expone 11 módulos, 8 motores (4 libres y 4 privativos), 4 géneros y glosario", () => {
  assert.equal(catalog.MODULES.length, 11);
  assert.equal(catalog.ENGINES.length, 8);
  assert.equal(catalog.GENRE_RECIPES.length, 4);
  assert.ok(catalog.GLOSSARY_TERMS.length >= 26);
  assert.equal(catalog.COMMON_ERRORS.length, 8);

  for (let i = 1; i <= 11; i += 1) {
    const mod = catalog.getModuleById(i);
    assert.ok(mod && mod.id === i);
  }
  assert.equal(catalog.getModuleById(99), null);
  assert.equal(catalog.getEngineById("godot").licenseType, "libre");
  assert.equal(catalog.getEngineById(null), null);

  assert.equal(catalog.filterEngines("todos", "todas").length, 8);
  assert.equal(catalog.filterEngines("libre", "todas").length, 4);
  assert.equal(catalog.filterEngines("privativo", "todas").length, 4);
  assert.ok(catalog.filterEngines(null, "3d").length >= 3);

  assert.equal(catalog.normalizeText("Señal CRÍTICA"), "senal critica");
  assert.equal(catalog.normalizeText(null), "");
  assert.equal(catalog.filterGlossary("", "todas").length, catalog.GLOSSARY_TERMS.length);
  assert.ok(catalog.filterGlossary("delta", "paradigma").length >= 1);
  assert.equal(catalog.filterGlossary("termino-inexistente-xyz", "todas").length, 0);
  assert.ok(catalog.filterGlossary("", "godot").length >= 4);
});

test("2. Store maneja estado inicial, sanitización, V.E.R.A., notas de evidencia, Portafolio y reinicio", () => {
  const mem = createMemoryStorage();
  const def = store.createDefaultState();
  assert.equal(def.theme, "claro");
  assert.deepEqual(def.completedModules, []);

  assert.deepEqual(store.sanitizeIdList("no-array", 9), []);
  assert.deepEqual(store.sanitizeIdList([3, 1, 3, -1, 99, "2"], 9), [1, 2, 3]);
  assert.equal(store.normalizeState(null).theme, "claro");
  assert.equal(store.normalizeState({ theme: "oscuro", veraChecks: "mal", evidenceNotes: [] }).theme, "oscuro");

  const st = store.loadState(mem);
  assert.equal(store.setTheme(null, "oscuro", mem), "claro");
  assert.equal(store.setTheme(st, "oscuro", mem), "oscuro");
  assert.equal(store.setTheme(st, "claro", mem), "claro");

  const t1 = store.toggleModuleCompleted(st, 5, mem);
  assert.equal(t1.completed, true);
  assert.equal(t1.count, 1);
  assert.equal(store.toggleModuleCompleted(st, 1, mem).count, 2);
  assert.equal(store.toggleModuleCompleted(st, 1, mem).completed, false);
  assert.equal(store.toggleModuleCompleted(null, 1, mem).completed, false);
  assert.equal(store.toggleModuleCompleted(st, 99, mem).completed, false);

  assert.equal(store.markLabVerified(null, 1, true, mem), false);
  assert.equal(store.markLabVerified(st, 99, true, mem), false);
  assert.equal(store.markLabVerified(st, 6, true, mem), true);
  assert.equal(store.markLabVerified(st, 2, true, mem), true);
  assert.equal(store.markLabVerified(st, 2, true, mem), true);
  assert.equal(store.markLabVerified(st, 2, false, mem), false);
  assert.equal(store.markLabVerified(st, 4, true, mem), true);

  assert.equal(store.setVeraCheck(null, "m1-v", true, mem), false);
  assert.equal(store.setVeraCheck(st, "m1-v", true, mem), true);
  assert.equal(store.setVeraCheck(st, "m1-v", false, mem), false);
  assert.equal(store.setVeraCheck(st, "m2-v", true, mem), true);
  assert.equal(store.setVeraCheck({ veraChecks: null }, "m2-v", true, createMemoryStorage()), true);

  assert.equal(store.saveEvidenceNote(null, "H01", "nota", mem), "");
  assert.equal(store.saveEvidenceNote(st, "h01", "  Mi evidencia 1  ", mem), "Mi evidencia 1");
  assert.equal(store.saveEvidenceNote(st, "h01", "   ", mem), "");
  assert.equal(store.saveEvidenceNote(st, "h02", "Evidencia 2", mem), "Evidencia 2");
  assert.equal(store.saveEvidenceNote({ evidenceNotes: null }, "H02", "Mi ADR", createMemoryStorage()), "Mi ADR");

  const reloaded = store.loadState(mem);
  assert.equal(reloaded.veraChecks["m2-v"], true);
  assert.equal(reloaded.evidenceNotes.H02, "Evidencia 2");

  store.toggleModuleCompleted(st, 3, mem);
  const metrics = store.computeMetrics(st);
  assert.equal(metrics.totalModules, 11);
  assert.equal(metrics.completedCount, 2);
  assert.equal(metrics.verifiedLabsCount, 2);

  const md = store.buildPortfolioMarkdown(st, catalog.MODULES);
  assert.match(md, /Portafolio de Evidencias/);
  assert.match(md, /H01/);
  assert.match(md, /H11/);
  assert.doesNotMatch(md, /dossier/i);
  assert.match(store.buildPortfolioMarkdown(st, null), /Módulo 1/);

  const reset = store.resetAllState(mem);
  assert.deepEqual(reset.completedModules, []);

  const broken = createMemoryStorage(true);
  assert.equal(store.loadState(broken).theme, "claro");
  assert.equal(store.saveState(st, broken), false);
  assert.equal(store.loadState({}).theme, "claro");
  assert.equal(store.saveState(st, {}), false);
});

test("3. Simuladores 1-3 cubren los 4 estados deterministas (valido, invalido, vacio, reset)", () => {
  assert.equal(simFnd.evaluateGameLoopLab({}, "reset").status, "reset");
  assert.equal(simFnd.evaluateGameLoopLab({}, "eval").status, "vacio");
  assert.equal(simFnd.evaluateGameLoopLab(null, "eval").status, "vacio");
  assert.equal(simFnd.evaluateGameLoopLab({ speedPxPerSec: 210, useDeltaTime: false }, "eval").status, "invalido");
  assert.equal(simFnd.evaluateGameLoopLab({ speedPxPerSec: 210, useDeltaTime: true }, "eval").status, "valido");

  assert.equal(simFnd.evaluateEngineChooserLab({}, "reset").status, "reset");
  assert.equal(simFnd.evaluateEngineChooserLab({}, "eval").status, "vacio");
  assert.equal(simFnd.evaluateEngineChooserLab(null, "eval").status, "vacio");
  assert.equal(
    simFnd.evaluateEngineChooserLab({ dimension: "web", licensePref: "privativo", pcTier: "modesto", aiWorkflow: "visual" }, "eval").status,
    "invalido"
  );
  assert.equal(
    simFnd.evaluateEngineChooserLab({ dimension: "3d", licensePref: "privativo", pcTier: "modesto", aiWorkflow: "ide-agente" }, "eval").status,
    "invalido"
  );
  for (const combo of [
    { dimension: "2d", licensePref: "libre", pcTier: "medio", aiWorkflow: "ide-agente" },
    { dimension: "web", licensePref: "libre", pcTier: "medio", aiWorkflow: "ide-agente" },
    { dimension: "2d", licensePref: "libre", pcTier: "medio", aiWorkflow: "visual" },
    { dimension: "2d", licensePref: "privativo", pcTier: "medio", aiWorkflow: "visual" },
    { dimension: "3d", licensePref: "privativo", pcTier: "potente", aiWorkflow: "ide-agente" },
    { dimension: "2d", licensePref: "privativo", pcTier: "medio", aiWorkflow: "ide-agente" },
    { dimension: "3d", licensePref: "privativo", pcTier: "medio", aiWorkflow: "ide-agente" }
  ]) {
    assert.equal(simFnd.evaluateEngineChooserLab(combo, "eval").status, "valido");
  }

  assert.equal(simFnd.evaluateGddScopeLab({}, "reset").status, "reset");
  assert.equal(simFnd.evaluateGddScopeLab({}, "eval").status, "vacio");
  assert.equal(simFnd.evaluateGddScopeLab(null, "eval").status, "vacio");
  assert.equal(
    simFnd.evaluateGddScopeLab({
      title: "Juego",
      coreLoop: "Correr",
      winCondition: "Meta",
      loseCondition: "Caer",
      levelCount: 20,
      isMultiplayerOnline: true,
      isOpenWorld: true
    }, "eval").status,
    "invalido"
  );
  assert.equal(
    simFnd.evaluateGddScopeLab({
      title: "Centinela",
      coreLoop: "Recoger cristales",
      winCondition: "Baliza",
      loseCondition: "0 vidas",
      levelCount: 2,
      isMultiplayerOnline: false,
      isOpenWorld: false
    }, "eval").status,
    "valido"
  );
});

test("4. Simuladores 4-6 cubren los 4 estados deterministas (valido, invalido, vacio, reset)", () => {
  assert.equal(simPrd.evaluateAssetConsistencyLab({}, "reset").status, "reset");
  assert.equal(simPrd.evaluateAssetConsistencyLab({}, "eval").status, "vacio");
  assert.equal(simPrd.evaluateAssetConsistencyLab(null, "eval").status, "vacio");
  assert.equal(
    simPrd.evaluateAssetConsistencyLab({
      artStyle: "mezcla-ia-realista-pixel",
      resolutionGrid: "mixta-sin-escala",
      paletteColors: "#407156",
      audioFormat: "wav",
      licenseSource: "buscador-sin-licencia"
    }, "eval").status,
    "invalido"
  );
  assert.equal(
    simPrd.evaluateAssetConsistencyLab({
      artStyle: "plano-costero-uniforme",
      resolutionGrid: "32x32-y-48x48",
      paletteColors: "#407156, #F6F8F5",
      audioFormat: "wav",
      licenseSource: "propio-y-cc0"
    }, "eval").status,
    "valido"
  );

  assert.equal(simPrd.evaluatePromptCrttlLab("", "reset").status, "reset");
  assert.equal(simPrd.evaluatePromptCrttlLab("", "eval").status, "vacio");
  assert.equal(simPrd.evaluatePromptCrttlLab("Haz un script con KinematicBody2D", "eval").status, "invalido");
  const fullPrompt = [
    "Contexto: Centinela del Faro en Godot 4.3.",
    "Rol: Programador GDScript 4.",
    "Tarea: Crea jugador.gd.",
    "Tono: Claro es-CO.",
    "Límites: No uses KinematicBody2D ni sintaxis de Godot 3."
  ].join("\n");
  assert.equal(simPrd.evaluatePromptCrttlLab(fullPrompt, "eval").status, "valido");

  assert.equal(simPrd.evaluateSceneSaveLab({}, "reset").status, "reset");
  assert.equal(simPrd.evaluateSceneSaveLab({}, "eval").status, "vacio");
  assert.equal(simPrd.evaluateSceneSaveLab(null, "eval").status, "vacio");
  assert.equal(simPrd.evaluateSceneSaveLab({ saveJson: "{corrupto", signalsConnected: true }, "eval").status, "invalido");
  assert.equal(simPrd.evaluateSceneSaveLab({ saveJson: "[]", signalsConnected: true }, "eval").status, "invalido");
  assert.equal(
    simPrd.evaluateSceneSaveLab({
      saveJson: '{"nivel_actual":"otro","cristales":-1,"vida":9}',
      signalsConnected: false
    }, "eval").status,
    "invalido"
  );
  assert.equal(
    simPrd.evaluateSceneSaveLab({
      saveJson: '{"nivel_actual":"zona_muelle","cristales":3,"vida":3,"mejor_puntaje":5}',
      signalsConnected: true
    }, "eval").status,
    "valido"
  );
});

test("5. Simuladores 7-9 cubren los 4 estados deterministas (valido, invalido, vacio, reset)", () => {
  assert.equal(simScl.evaluateDebugBalanceLab({}, "reset").status, "reset");
  assert.equal(simScl.evaluateDebugBalanceLab({}, "eval").status, "vacio");
  assert.equal(simScl.evaluateDebugBalanceLab(null, "eval").status, "vacio");
  assert.equal(
    simScl.evaluateDebugBalanceLab({
      playerSpeed: 120,
      droneSpeed: 150,
      playerLives: 99,
      invulnSeconds: 0,
      errorSnippet: "Invalid call. Nonexistent function move_and_slide(v)"
    }, "eval").status,
    "invalido"
  );
  assert.equal(
    simScl.evaluateDebugBalanceLab({
      playerSpeed: 210,
      droneSpeed: 135,
      playerLives: 3,
      invulnSeconds: 1.1,
      errorSnippet: ""
    }, "eval").status,
    "valido"
  );

  // --- Simulador 8: traductor 2D -> 3D y presupuesto de fotograma ---
  assert.equal(simScl.evaluate2dTo3dLab({}, "reset").status, "reset");
  assert.equal(simScl.evaluate2dTo3dLab({}, "eval").status, "vacio");
  assert.equal(simScl.evaluate2dTo3dLab(null, "eval").status, "vacio");

  // Un campo del formulario en blanco pide completar; un campo ausente en la
  // llamada usa el valor por omision del curso y sigue evaluando.
  assert.equal(
    simScl.evaluate2dTo3dLab({ modelFormat: "glb", polyCountK: 42, dynamicLights: 2, drawCalls: "" }, "eval").status,
    "vacio"
  );
  assert.equal(
    simScl.evaluate2dTo3dLab({ modelFormat: "glb", polyCountK: 42, dynamicLights: 2, uniqueMaterials: null }, "eval").status,
    "vacio"
  );
  const m8PorOmision = simScl.evaluate2dTo3dLab({ modelFormat: "glb", polyCountK: 42, dynamicLights: 2 }, "eval");
  assert.equal(m8PorOmision.status, "valido");
  assert.match(m8PorOmision.extra, /Portátil estándar/);
  assert.match(m8PorOmision.extra, /NavigationAgent2D -> NavigationAgent3D/);

  // La plataforma objetivo decide los umbrales: no hay una sola cifra valida.
  assert.equal(
    simScl.evaluate2dTo3dLab({ modelFormat: "glb", polyCountK: 42, dynamicLights: 2, targetPlatform: "consola" }, "eval").status,
    "invalido"
  );
  assert.deepEqual(Object.keys(simScl.PLATFORM_BUDGETS), ["pc", "laptop", "web"]);
  assert.equal(simScl.frameBudgetMs(60), 16.7);
  // En es-CO el separador decimal es la coma.
  assert.equal(simScl.conComa(16.7), "16,7");
  assert.equal(simScl.conComa(12), "12");
  assert.equal(simScl.frameBudgetMs(120), 8.3);

  // Cada motivo de rechazo por separado.
  const m8Motivos = [
    [{ modelFormat: "blend", polyCountK: 42, dynamicLights: 2 }, /glTF 2\.0/],
    [{ modelFormat: "glb", polyCountK: 400, dynamicLights: 2 }, /triángulos entre 1k y 150k/],
    [{ modelFormat: "glb", polyCountK: 42, dynamicLights: 9 }, /luz\(ces\) con sombra/],
    [{ modelFormat: "glb", polyCountK: 42, dynamicLights: 2, drawCalls: 5000 }, /llamadas de dibujo a 800/],
    [{ modelFormat: "glb", polyCountK: 42, dynamicLights: 2, uniqueMaterials: 400 }, /materiales únicos a 60/]
  ];
  for (const [entrada, patron] of m8Motivos) {
    const r = simScl.evaluate2dTo3dLab(entrada, "eval");
    assert.equal(r.status, "invalido");
    assert.match(r.message, patron);
    assert.equal(r.extra, "");
  }

  // Respetar cada limite por separado no garantiza que la escena quepa:
  // con dos luces con sombra el motor recorre la geometria tres veces.
  const m8Agotado = simScl.evaluate2dTo3dLab(
    { modelFormat: "glb", polyCountK: 150, dynamicLights: 2, drawCalls: 800, uniqueMaterials: 20, targetPlatform: "laptop" },
    "eval"
  );
  assert.equal(m8Agotado.status, "invalido");
  assert.match(m8Agotado.title, /agota el fotograma/);
  assert.match(m8Agotado.extra, /1 base \+ 2 de sombra = 3/);

  // El mismo contenido con una sola luz con sombra si cabe.
  const m8UnaLuz = simScl.evaluate2dTo3dLab(
    { modelFormat: "glb", polyCountK: 150, dynamicLights: 1, drawCalls: 800, uniqueMaterials: 20, targetPlatform: "laptop" },
    "eval"
  );
  assert.equal(m8UnaLuz.status, "valido");
  assert.ok(m8UnaLuz.extra.includes("Margen libre"));

  // Web es la plataforma mas estrecha y PC la mas holgada.
  assert.equal(
    simScl.evaluate2dTo3dLab({ modelFormat: "glb", polyCountK: 120, dynamicLights: 1, drawCalls: 300, uniqueMaterials: 10, targetPlatform: "web" }, "eval").status,
    "invalido"
  );
  assert.equal(
    simScl.evaluate2dTo3dLab({ modelFormat: "glb", polyCountK: 120, dynamicLights: 1, drawCalls: 300, uniqueMaterials: 10, targetPlatform: "pc" }, "eval").status,
    "valido"
  );

  // El reparto del fotograma crece con los pases de sombra, no linealmente con las luces.
  const budgetLaptop = simScl.PLATFORM_BUDGETS.laptop;
  const costeSinSombra = simScl.estimateFrameCost(budgetLaptop, 100, 400, 0);
  const costeUnaSombra = simScl.estimateFrameCost(budgetLaptop, 100, 400, 1);
  assert.equal(costeSinSombra.passes, 1);
  assert.equal(costeUnaSombra.passes, 2);
  // Un pase de sombra duplica el recorrido de la geometria y de las draw calls.
  assert.ok(Math.abs(costeUnaSombra.total - costeSinSombra.total * 2) < 0.11);
  assert.equal(costeSinSombra.available, 16.7);
  assert.ok(costeSinSombra.headroom > costeUnaSombra.headroom);

  assert.equal(simScl.evaluateTransferPublishLab({}, "reset").status, "reset");
  assert.equal(simScl.evaluateTransferPublishLab({}, "eval").status, "vacio");
  assert.equal(simScl.evaluateTransferPublishLab(null, "eval").status, "vacio");
  assert.equal(
    simScl.evaluateTransferPublishLab({
      targetEngine: "unity",
      targetGenre: "plataformas",
      licensesOk: false,
      cleanExportTested: false,
      pauseRestartOk: false
    }, "eval").status,
    "invalido"
  );
  assert.equal(
    simScl.evaluateTransferPublishLab({
      targetEngine: "unity",
      targetGenre: "plataformas",
      licensesOk: true,
      cleanExportTested: true,
      pauseRestartOk: true
    }, "eval").status,
    "valido"
  );

  assert.equal(simScl.evaluateMultiplayerLab({}, "reset").status, "reset");
  assert.equal(simScl.evaluateMultiplayerLab({}, "eval").status, "vacio");
  assert.equal(simScl.evaluateMultiplayerLab(null, "eval").status, "vacio");
  assert.equal(
    simScl.evaluateMultiplayerLab({
      authority: "cliente",
      maxPlayers: 32,
      syncRateHz: 120,
      validateRpc: false
    }, "eval").status,
    "invalido"
  );
  assert.equal(
    simScl.evaluateMultiplayerLab({
      authority: "servidor",
      maxPlayers: 4,
      syncRateHz: 20,
      validateRpc: true
    }, "eval").status,
    "valido"
  );

  assert.equal(simScl.evaluateEnemyAiLab({}, "reset").status, "reset");
  assert.equal(simScl.evaluateEnemyAiLab({}, "eval").status, "vacio");
  assert.equal(simScl.evaluateEnemyAiLab(null, "eval").status, "vacio");
  assert.equal(
    simScl.evaluateEnemyAiLab({
      pathfinding: "directo",
      visionRangePx: 600,
      alertDelaySec: 0,
      useRaycast: false
    }, "eval").status,
    "invalido"
  );
  assert.equal(
    simScl.evaluateEnemyAiLab({
      pathfinding: "navagent",
      visionRangePx: 210,
      alertDelaySec: 0.5,
      useRaycast: true
    }, "eval").status,
    "valido"
  );
});

test("6. Integridad de las 17 páginas HTML, ilustraciones SVG, manifest/registry, cero setTimeout y cero dossier", () => {
  const htmlFiles = [
    "index.html",
    "primeros-pasos-godot.html",
    "tu-segundo-juego.html",
    "ruta-profesional.html",
    "guia-docente.html",
    "glosario.html",
    ...catalog.MODULES.map((m) => m.file)
  ];

  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, "guide.manifest.json"), "utf8"));
  const registry = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, "deliverables.registry.json"), "utf8"));
  const dockerfile = fs.readFileSync(path.join(ROOT_DIR, "Dockerfile"), "utf8");
  assert.equal(manifest.project.checkpoints.length, 11);
  assert.equal(registry.artifacts.length, 11);

  for (const file of htmlFiles) {
    const fullPath = path.join(ROOT_DIR, file);
    assert.ok(fs.existsSync(fullPath), `Falta ${file}`);
    assert.ok(
      dockerfile.split(/\r?\n/).includes(`COPY ${file} /usr/share/nginx/html/`),
      `${file} debe incluirse en la imagen Docker`
    );
    const html = fs.readFileSync(fullPath, "utf8");
    for (const [, href] of html.matchAll(/href="([^"]+\.html)(?:#[^"]*)?"/gi)) {
      if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(href)) continue;
      const target = href.split(/[?#]/, 1)[0];
      assert.ok(
        fs.existsSync(path.resolve(ROOT_DIR, path.dirname(file), target)),
        `Enlace local roto en ${file}: ${href}`
      );
    }

    assert.match(html, /<html lang="es-CO">/i);
    assert.match(html, /<meta name="viewport"/i);
    assert.match(html, /<link rel="icon" type="image\/svg\+xml" href="img\/favicon\.svg" \/>/i, `${file} debe enlazar favicon.svg`);
    assert.match(html, /devbrain-prose\.css/i);
    assert.match(html, /devbrain-prose\.js/i);
    assert.match(html, /href="glosario\.html"/i);
    assert.doesNotMatch(html, /https?:\/\/cdn|fonts\.googleapis/i);
    assert.doesNotMatch(html, /<script[^>]+type="module"/i);
    assert.doesNotMatch(html, /dossier/i);
    assert.doesNotMatch(html, /\b(pulsar|pulsa|pulse|pulsas|ordenador|fichero|rat[oó]n|computadora|coche)\b/i);

    const idxM8 = html.indexOf('href="modulo-8-salto-2d-a-3d.html"');
    const idxM10 = html.indexOf('href="modulo-10-multijugador-red.html"');
    const idxM11 = html.indexOf('href="modulo-11-ia-enemigos-navegacion.html"');
    const idxM9 = html.indexOf('href="modulo-9-publicacion-multimotor.html"');
    assert.ok(
      idxM8 > 0 && idxM8 < idxM10 && idxM10 < idxM11 && idxM11 < idxM9,
      `${file} debe listar en el menú lateral el orden recomendado M8 -> M10 -> M11 -> M9 (Cierre)`
    );
    assert.match(html, /9\. Publicar y Transferir \(Cierre\)/i, `${file} debe marcar M9 como cierre en el menú`);

    const imgMatches = [...html.matchAll(/<img[^>]+src="([^"]+)"[^>]*alt="([^"]*)"/gi)];
    if (file !== "glosario.html") {
      assert.ok(imgMatches.length >= 1, `${file} debe incluir al menos una imagen`);
    }
    for (const m of imgMatches) {
      assert.ok(fs.existsSync(path.join(ROOT_DIR, m[1])), `Imagen faltante: ${m[1]}`);
      assert.ok(m[2].trim().length > 12, `alt insuficiente en ${file}`);
    }

    if (file.startsWith("modulo-")) {
      const svgCount = (html.match(/<svg\b/gi) || []).length;
      assert.ok(svgCount >= 1, `${file} debe incluir diagrama SVG en Fase 1`);
      assert.match(html, /data-classification=/i, `${file} debe declarar clasificación de simulador`);
    }
  }

  for (const jsRel of [
    "js/data/guide-catalog.js",
    "js/core/store.js",
    "js/core/simulators-foundation.js",
    "js/core/simulators-production.js",
    "js/core/simulators-scale.js",
    "js/core/simulators-visual.js",
    "js/core/mini-centinela-engine.js",
    "js/core/quiz-engine.js",
    "js/core/zip-bundle.js",
    "js/data/centinela-bundle.js",
    "js/ui/portal-ui.js",
    "js/ui/labs-ui.js",
    "js/core/simulators-visual-extra.js",
    "js/ui/visual-labs-ui.js",
    "js/ui/visual-labs-extra-ui.js",
    "js/ui/mini-centinela-ui.js",
    "js/ui/quiz-ui.js"
  ]) {
    const jsCode = fs.readFileSync(path.join(ROOT_DIR, jsRel), "utf8");
    assert.doesNotMatch(jsCode, /set(Timeout|Interval)\s*\(/, `${jsRel} no debe usar temporizadores`);
    assert.doesNotMatch(jsCode, /dossier/i, `${jsRel} no debe usar dossier`);
  }
  const mod6Html = fs.readFileSync(path.join(ROOT_DIR, "modulo-6-construccion-centinela.html"), "utf8");
  assert.match(mod6Html, /mini-centinela-engine\.js/);
  assert.match(mod6Html, /mini-centinela-ui\.js/);

  assert.ok(fs.existsSync(path.join(ROOT_DIR, "img", "favicon.svg")), "Falta img/favicon.svg");
  const indexHtml = fs.readFileSync(path.join(ROOT_DIR, "index.html"), "utf8");
  assert.match(indexHtml, /Mapa rápido de páginas según tu necesidad/i);
  const tsjHtml = fs.readFileSync(path.join(ROOT_DIR, "tu-segundo-juego.html"), "utf8");
  assert.match(tsjHtml, /Prueba de fuego sin mirar la solución \(Hito 0 → Hito 2\)/i);
  const mod8Html = fs.readFileSync(path.join(ROOT_DIR, "modulo-8-salto-2d-a-3d.html"), "utf8");
  assert.doesNotMatch(mod8Html, /\brigea\b|Si te salta uno/i);
  assert.match(mod8Html, /Verificado \(2026-12-01\)/i);
});

test("7. Registro UMD offline en contexto navegador y generador determinista de activos", () => {
  const sandbox = {};
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);

  for (const rel of [
    "js/data/guide-catalog.js",
    "js/core/store.js",
    "js/core/simulators-foundation.js",
    "js/core/simulators-production.js",
    "js/core/simulators-scale.js",
    "js/core/simulators-visual.js",
    "js/core/simulators-visual-extra.js",
    "js/core/mini-centinela-engine.js",
    "js/core/quiz-engine.js",
    "js/core/zip-bundle.js",
    "js/data/centinela-bundle.js",
    "js/data/plantilla-bundle.js"
  ]) {
    const full = path.join(ROOT_DIR, rel);
    vm.runInContext(fs.readFileSync(full, "utf8"), sandbox, { filename: full });
  }

  assert.equal(sandbox.GuideCatalog.MODULES.length, 11);
  assert.equal(sandbox.GuideStore.TOTAL_MODULES, 11);
  assert.equal(sandbox.SimulatorsFoundation.evaluateGameLoopLab({}, "reset").status, "reset");
  assert.equal(sandbox.SimulatorsProduction.evaluatePromptCrttlLab("", "reset").status, "reset");
  assert.equal(sandbox.SimulatorsScale.evaluate2dTo3dLab({}, "reset").status, "reset");
  assert.equal(sandbox.SimulatorsVisual.computeSpringArmProjection("reset").status, "valido");
  assert.equal(sandbox.SimulatorsVisualExtra.computeEngineFit({}, "reset").status, "reset");
  assert.equal(sandbox.MiniCentinelaEngine.WALLS.length, 6);
  assert.equal(sandbox.QuizEngine.evaluateQuizChoice(0, 0, ["Bien"]).status, "valido");
  assert.ok(sandbox.CentinelaBundle.files.length >= 50);
  assert.ok(sandbox.PlantillaBundle.files.length >= 8);
  assert.equal(sandbox.PlantillaBundle.filename, "plantilla-juego-propio.zip");
  const zipPlantilla = sandbox.ZipBundle.buildZipBytes(sandbox.PlantillaBundle.files);
  assert.equal(zipPlantilla[0], 0x50);
  assert.equal(zipPlantilla[1], 0x4b);
  const fullZip = sandbox.ZipBundle.buildZipBytes(sandbox.CentinelaBundle.files);
  assert.equal(fullZip[0], 0x50);
  assert.equal(fullZip[1], 0x4b);
  assert.equal(fullZip[2], 0x03);
  assert.equal(fullZip[3], 0x04);
  assert.equal(zipBundle.buildZipBytes([]).length, 0);
  assert.equal(zipBundle.buildZipBytes(null).length, 0);
  assert.equal(zipBundle.decodeBase64("").length, 0);
  const customZip = zipBundle.buildZipBytes([
    { path: "prueba_ñá.txt", bytes: new Uint8Array([72, 111, 108, 97]) },
    { path: "solo_uno.txt", b64: "YQ==" },
    { path: "dos_bytes.txt", b64: "YWI=" },
    { path: "ruta_中.txt", b64: "SG9sYQ==" },
    { path: "", b64: "SG9sYQ==" },
    null
  ]);
  assert.ok(customZip.length > 50);
  assert.equal(zipBundle.encodeUtf8(null).length, 0);
  assert.equal(zipBundle.crc32(new Uint8Array([1, 2, 3])) > 0, true);

  const tmpDir = fs.mkdtempSync(path.join(ROOT_DIR, ".tmp-assets-"));
  try {
    const files = assetLib.generateGodotAssets(tmpDir);
    assert.equal(files.length, 11);
    const wav = assetLib.createWavBuffer(22050, 0.05, () => 2.5);
    assert.equal(wav.subarray(0, 4).toString("ascii"), "RIFF");
    const png = assetLib.createPngBuffer(4, 4, () => [10, 20, 30, 255]);
    assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("8. Motor MiniCentinelaEngine cubre movimiento, colisiones, FSM dron, invulnerabilidad, pausa, victoria y derrota", () => {
  assert.equal(miniEngine.stepMiniGame(null, {}, 0.016), null);
  assert.equal(miniEngine.triggerSimulatedHit(null), false);
  assert.equal(miniEngine.toggleMiniPause(null), "pausa");

  const st = miniEngine.createMiniGameState();
  assert.equal(st.status, "jugando");
  assert.equal(st.player.lives, 3);

  // Movimiento en 4 direcciones y entrada nula / dt extremo
  const startX = st.player.x;
  const startY = st.player.y;
  miniEngine.stepMiniGame(st, { right: true, down: true }, 0.25);
  assert.ok(st.player.x > startX);
  assert.ok(st.player.y > startY);
  miniEngine.stepMiniGame(st, { left: true, up: true }, undefined);
  miniEngine.stepMiniGame(st, null, 0.016);

  // Colision contra borde izquierdo (dist > 0.0001) y centro exacto de muro interior (dist <= 0.0001)
  const clamped = { x: 28, y: 180, radius: 13 };
  miniEngine.resolveCircleWallCollision(clamped, miniEngine.WALLS);
  assert.ok(clamped.x >= 24 + 13);

  const deadCenter = { x: 248, y: 125, radius: 13 };
  miniEngine.resolveCircleWallCollision(deadCenter, miniEngine.WALLS);
  assert.equal(deadCenter.y, 112 - 13);

  // Pausa y reanudacion
  assert.equal(miniEngine.toggleMiniPause(st), "pausa");
  const pausedX = st.player.x;
  miniEngine.stepMiniGame(st, { right: true }, 0.05);
  assert.equal(st.player.x, pausedX);
  assert.equal(miniEngine.toggleMiniPause(st), "jugando");

  // Ciclo completo de patrulla del dron (ida y vuelta) sin jugador cerca
  st.player.x = 60;
  st.player.y = 60;
  for (let i = 0; i < 60; i++) {
    miniEngine.stepMiniGame(st, {}, 0.05);
    if (!st.drone.movingToTarget) break;
  }
  assert.equal(st.drone.movingToTarget, false);
  for (let i = 0; i < 60; i++) {
    miniEngine.stepMiniGame(st, {}, 0.05);
    if (st.drone.movingToTarget) break;
  }
  assert.equal(st.drone.movingToTarget, true);

  // FSM dron: PATRULLA -> PERSECUCION -> RETORNO -> PATRULLA
  st.player.x = st.drone.x + 20;
  st.player.y = st.drone.y;
  miniEngine.stepMiniGame(st, {}, 0.05);
  assert.equal(st.drone.state, "PERSECUCION");

  // Colision real del jugador con el dron dispara invulnerabilidad
  st.player.x = st.drone.x;
  st.player.y = st.drone.y;
  miniEngine.stepMiniGame(st, {}, 0.016);
  assert.equal(st.player.lives, 2);
  assert.ok(st.player.invuln > 0);
  assert.equal(miniEngine.triggerSimulatedHit(st), false);

  // Al alejarse el jugador, dron pasa a RETORNO y vuelve a PATRULLA al llegar al origen
  st.player.x = 60;
  st.player.y = 300;
  miniEngine.stepMiniGame(st, {}, 0.02);
  assert.equal(st.drone.state, "RETORNO");
  for (let i = 0; i < 60; i++) {
    miniEngine.stepMiniGame(st, {}, 0.05);
    if (st.drone.state === "PATRULLA") break;
  }
  assert.equal(st.drone.state, "PATRULLA");

  // Recoleccion de los 3 cristales y victoria al tocar la baliza desbloqueada
  for (const crystal of st.crystals) {
    st.player.x = crystal.x;
    st.player.y = crystal.y;
    miniEngine.stepMiniGame(st, {}, 0.016);
  }
  assert.equal(st.collectedCount, 3);
  assert.equal(st.beacon.unlocked, true);

  st.player.x = st.beacon.x;
  st.player.y = st.beacon.y;
  miniEngine.stepMiniGame(st, {}, 0.016);
  assert.equal(st.status, "victoria");
  assert.equal(miniEngine.toggleMiniPause(st), "victoria");

  // Camino de derrota tras decaimiento completo de invulnerabilidad
  const loseState = miniEngine.createMiniGameState();
  for (let hit = 0; hit < 3; hit++) {
    assert.equal(miniEngine.triggerSimulatedHit(loseState), true);
    for (let i = 0; i < 24; i++) {
      miniEngine.stepMiniGame(loseState, {}, 0.05);
    }
  }
  assert.equal(loseState.status, "derrota");
  assert.equal(loseState.player.lives, 0);
  assert.equal(miniEngine.stepMiniGame(loseState, { right: true }, 0.05), loseState);
});

test("9. Simuladores visuales puros (M1, M3, M6, M7, M8, M11) cubren todos los estados y ramas", () => {
  // M1: deltaTime visual
  assert.equal(simVis.stepDeltaVisualState(null, 0.1), null);
  const deltaDefault = simVis.createDeltaVisualState({ speedPxPerSec: 200, trackLength: 300 });
  assert.equal(simVis.stepDeltaVisualState(deltaDefault, 0), deltaDefault);
  assert.equal(simVis.stepDeltaVisualState(deltaDefault, -1), deltaDefault);
  simVis.stepDeltaVisualState(deltaDefault, 0.5); // clamped a 0.25 s
  assert.equal(deltaDefault.elapsed, 0.25);
  assert.equal(deltaDefault.lanes[0].withDeltaDistance, 50);
  assert.ok(deltaDefault.lanes[2].noDeltaDistance > deltaDefault.lanes[0].noDeltaDistance);
  const deltaFallback = simVis.createDeltaVisualState({ speedPxPerSec: -5, trackLength: 20 });
  assert.equal(deltaFallback.speedPxPerSec, 210);
  assert.equal(deltaFallback.trackLength, 420);

  // M3: rejilla de nivel 8x5 y BFS
  assert.equal(simVis.evaluateLevelGrid("reset").status, "reset");
  assert.equal(simVis.evaluateLevelGrid(null).status, "vacio");
  assert.equal(simVis.evaluateLevelGrid(["vacio"]).status, "vacio");
  const allEmpty = new Array(40).fill("vacio");
  assert.equal(simVis.evaluateLevelGrid(allEmpty).status, "vacio");

  const defaultLevel = simVis.createLevelGridState();
  const validLevel = simVis.evaluateLevelGrid({ cells: defaultLevel.cells });
  assert.equal(validLevel.status, "valido");
  assert.equal(validLevel.safeZoneOk, true);
  assert.equal(validLevel.reachableExit, true);
  assert.ok(validLevel.path.length >= 8);

  // Dron adyacente al inicio viola zona segura
  const unsafeCells = [...defaultLevel.cells];
  unsafeCells[2 * 8 + 1] = "dron";
  assert.equal(simVis.evaluateLevelGrid(unsafeCells).status, "invalido");

  // Sin inicio, sin salida, sin cristal y salida bloqueada
  const noStart = new Array(40).fill("desconocido");
  noStart[0] = "muro";
  assert.equal(simVis.evaluateLevelGrid(noStart).status, "invalido");

  const blockedExit = new Array(40).fill("vacio");
  blockedExit[0] = "inicio";
  blockedExit[1] = "muro";
  blockedExit[8] = "muro";
  blockedExit[2] = "cristal";
  blockedExit[39] = "salida";
  const blockedRes = simVis.evaluateLevelGrid(blockedExit);
  assert.equal(blockedRes.status, "invalido");
  assert.equal(blockedRes.reachableExit, false);

  const trappedCrystal = new Array(40).fill("vacio");
  trappedCrystal[0] = "inicio";
  trappedCrystal[7] = "salida";
  trappedCrystal[39] = "cristal";
  trappedCrystal[38] = "muro";
  trappedCrystal[31] = "muro";
  assert.equal(simVis.evaluateLevelGrid(trappedCrystal).status, "invalido");

  // M3: exportación de boceto ASCII + JSON para IA
  assert.equal(simVis.exportLevelGridSketch(null).status, "vacio");
  assert.equal(simVis.exportLevelGridSketch(allEmpty).status, "vacio");
  const validSketch = simVis.exportLevelGridSketch({ cells: defaultLevel.cells }, 120);
  assert.equal(validSketch.status, "valido");
  assert.equal(validSketch.validForEngine, true);
  assert.ok(validSketch.ascii.includes("P"));
  assert.ok(validSketch.ascii.includes("E"));
  const parsedSketch = JSON.parse(validSketch.json);
  assert.equal(parsedSketch.grid.tile_px, 120);
  assert.equal(parsedSketch.validado_bfs, true);
  assert.ok(parsedSketch.entidades.cristales.length >= 1);

  const warnedSketch = simVis.exportLevelGridSketch(noStart, 10);
  assert.equal(warnedSketch.status, "invalido");
  assert.equal(warnedSketch.validForEngine, false);
  assert.equal(JSON.parse(warnedSketch.json).grid.tile_px, 120);

  // M6: cadena de señales
  assert.equal(simVis.computeSignalFlowStep("").status, "vacio");
  assert.equal(simVis.computeSignalFlowStep(null).status, "vacio");
  assert.equal(simVis.computeSignalFlowStep("inexistente").status, "invalido");
  assert.equal(simVis.computeSignalFlowStep("reset").activeNode, "cristal");
  assert.equal(simVis.computeSignalFlowStep("Estado Juego").activeNode, "estadojuego");
  const hudStep = simVis.computeSignalFlowStep("hud");
  assert.equal(hudStep.status, "valido");
  assert.equal(hudStep.activeIndex, 3);
  assert.equal(hudStep.links.every((l) => l.active), true);

  // M7: arena Game Feel
  assert.equal(simVis.stepFeelArena(null, {}, 0.05), null);
  const feelUnfair = simVis.createFeelArenaState({ playerSpeed: 100, droneSpeed: 180, invulnSeconds: 0 });
  assert.equal(feelUnfair.status, "invalido");
  const feelState = simVis.createFeelArenaState();
  assert.equal(feelState.status, "valido");
  assert.equal(simVis.stepFeelArena(feelState, {}, 0), feelState);
  // Mueve al jugador hacia bordes y colisión con dron
  feelState.player.x = 555;
  simVis.stepFeelArena(feelState, { playerSpeed: 220, droneSpeed: 140, invulnSeconds: 1.1, cameraSmoothing: 0 }, 0.1);
  assert.equal(feelState.player.dir, -1);
  feelState.player.x = 65;
  feelState.player.dir = -1;
  simVis.stepFeelArena(feelState, { playerSpeed: 220, droneSpeed: 140, invulnSeconds: 1.1, cameraSmoothing: 6 }, 0.1);
  assert.equal(feelState.player.dir, 1);
  feelState.player.x = feelState.drone.x;
  simVis.stepFeelArena(feelState, { playerSpeed: 220, droneSpeed: 140, invulnSeconds: 1.1 }, 0.05);
  assert.equal(feelState.player.hits, 1);
  assert.ok(feelState.player.invuln > 0);
  simVis.stepFeelArena(feelState, { playerSpeed: 120, droneSpeed: 200, invulnSeconds: 0 }, 0.05);
  assert.equal(feelState.status, "invalido");

  // M8: SpringArm3D
  assert.equal(simVis.computeSpringArmProjection("reset").status, "valido");
  assert.equal(simVis.computeSpringArmProjection("", 3, 5).status, "vacio");
  assert.equal(simVis.computeSpringArmProjection(25, null, 5).status, "vacio");
  assert.equal(simVis.computeSpringArmProjection(25, 3, "").status, "vacio");
  assert.equal(simVis.computeSpringArmProjection(95, 3, 5).status, "invalido");
  assert.equal(simVis.computeSpringArmProjection(25, -1, 5).status, "invalido");
  const clipped = simVis.computeSpringArmProjection(30, 2.0, 5.0);
  assert.equal(clipped.status, "valido");
  assert.equal(clipped.springShortened, true);
  assert.equal(clipped.fixedClipped, true);
  assert.ok(clipped.penetration > 0);
  const openArm = simVis.computeSpringArmProjection(20, 8.0, 4.0);
  assert.equal(openArm.status, "valido");
  assert.equal(openArm.springShortened, false);
  assert.equal(openArm.penetration, 0);

  // M11: IA táctica RayCast2D + A*
  assert.equal(simVis.computeAiTacticalPath("reset").aiState, "NAVEGACION_A_ESTRELLA");
  assert.equal(simVis.computeAiTacticalPath(null, null, null).status, "vacio");
  const aiGrid = simVis.createAiGridState();
  assert.equal(simVis.computeAiTacticalPath(aiGrid, { x: -1, y: 0 }, aiGrid.player).status, "invalido");
  assert.equal(simVis.computeAiTacticalPath(aiGrid, { x: 4, y: 0 }, aiGrid.player).status, "invalido");
  const blockedLos = simVis.computeAiTacticalPath(aiGrid, aiGrid.drone, aiGrid.player);
  assert.equal(blockedLos.status, "valido");
  assert.equal(blockedLos.hasLineOfSight, false);
  assert.equal(blockedLos.aiState, "NAVEGACION_A_ESTRELLA");
  assert.ok(blockedLos.pathSteps > 5);

  const directLos = simVis.computeAiTacticalPath({ cols: 6, rows: 4, walls: [] }, { x: 0, y: 0 }, { x: 3, y: 0 });
  assert.equal(directLos.hasLineOfSight, true);
  assert.equal(directLos.aiState, "PERSECUCION_DIRECTA");

  const sealedGrid = {
    cols: 4,
    rows: 4,
    walls: [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }]
  };
  const noRoute = simVis.computeAiTacticalPath(sealedGrid, { x: 0, y: 0 }, { x: 3, y: 3 });
  assert.equal(noRoute.status, "invalido");
  assert.equal(noRoute.aiState, "BLOQUEADO");

  // M1 Extra: Vectores 2D y diagonal
  assert.equal(simVis.computeVectorExploration(0, 0, 210, true).status, "vacio");
  const diagBad = simVis.computeVectorExploration(1, 1, 210, false);
  assert.equal(diagBad.status, "invalido");
  assert.ok(diagBad.effectiveSpeed > 280);
  const diagGood = simVis.computeVectorExploration(1, 1, -5, true);
  assert.equal(diagGood.status, "valido");
  assert.equal(diagGood.effectiveSpeed, 210);

  // M6 Extra: Capas y máscaras de colisión
  assert.equal(simVis.evaluateCollisionLayers(0, 1).status, "vacio");
  assert.equal(simVis.evaluateCollisionLayers(1, 1).status, "valido");
  assert.equal(simVis.evaluateCollisionLayers(1, 4).status, "invalido");
  assert.equal(simVis.evaluateCollisionLayers(4, 99).status, "invalido");

  // QuizEngine
  assert.equal(quizEngine.evaluateQuizChoice(1, -1, null).status, "vacio");
  assert.equal(quizEngine.evaluateQuizChoice(1, 1, null).status, "valido");
  assert.equal(quizEngine.evaluateQuizChoice(1, 0, null).status, "invalido");
  assert.equal(quizEngine.evaluateQuizChoice(1, 0, ["Mal"]).message, "Mal");
  assert.equal(quizEngine.summarizeQuiz([], 3).status, "reset");
  assert.equal(quizEngine.summarizeQuiz([{ status: "valido", isCorrect: true }], 3).status, "vacio");
  assert.equal(quizEngine.summarizeQuiz([
    { status: "valido", isCorrect: true },
    { status: "valido", isCorrect: true },
    { status: "valido", isCorrect: true }
  ], 3).status, "valido");
  assert.equal(quizEngine.summarizeQuiz([
    { status: "valido", isCorrect: true },
    { status: "invalido", isCorrect: false },
    { status: "valido", isCorrect: true }
  ], 3).status, "invalido");
});

test("10. Coherencia estructural: badges 'de 11', 8 SVGs rotulados con <text> y escalera de 3 ejercicios (A, B, C) en M1..M11", () => {
  const labeledSvgs = [
    "m1-crud-vs-gameloop.svg",
    "m6-anatomia-centinela.svg",
    "m7-gamefeel-pruebas.svg",
    "m8-salto-2d-a-3d.svg",
    "m11-ia-enemigos.svg",
    "godot4-editor-anatomia.svg",
    "godot4-senales-inspector.svg",
    "nivel-4-pasos-diseno.svg"
  ];
  for (const svgFile of labeledSvgs) {
    const svgPath = path.join(ROOT_DIR, "img", svgFile);
    assert.ok(fs.existsSync(svgPath), `Falta el archivo SVG ${svgFile}`);
    const svgText = fs.readFileSync(svgPath, "utf8");
    assert.match(svgText, /<text\b/i, `${svgFile} debe contener etiquetas <text>`);
  }

  for (const mod of catalog.MODULES) {
    const modPath = path.join(ROOT_DIR, mod.file);
    const html = fs.readFileSync(modPath, "utf8");
    assert.match(html, new RegExp(`M[oó]dulo\\s+${mod.id}\\s+de\\s+11`, "i"), `${mod.file} debe indicar 'Módulo ${mod.id} de 11'`);
    assert.doesNotMatch(html, /M[oó]dulo\s+\d+\s+de\s+9/i, `${mod.file} no debe conservar 'de 9'`);
    assert.match(html, /class="[^"]*exercise-ladder[^"]*"/i, `${mod.file} debe incluir sección .exercise-ladder`);
    const stepMatches = html.match(/class="[^"]*exercise-step[^"]*"/gi) || [];
    assert.equal(stepMatches.length, 3, `${mod.file} debe incluir 3 pasos .exercise-step (A, B, C)`);
    assert.match(html, /Ejercicio\s+A/i, `${mod.file} debe incluir Ejercicio A`);
    assert.match(html, /Ejercicio\s+B/i, `${mod.file} debe incluir Ejercicio B`);
    assert.match(html, /Ejercicio\s+C/i, `${mod.file} debe incluir Ejercicio C`);
    assert.match(html, /concept-plain-box/i, `${mod.file} debe incluir explicación en palabras simples`);
    assert.match(html, /data-jump-phase=/i, `${mod.file} debe incluir salto directo a simulador`);
  }
});

test("11. Laboratorios visuales de M2, M5, M9 y M10 cubren los 4 estados y todas sus ramas", () => {
  // --- M2: comparador de motores segun el perfil del aprendiz ---
  assert.equal(simExtra.computeEngineFit({}, "reset").status, "reset");
  assert.equal(simExtra.computeEngineFit({}, "eval").status, "vacio");
  assert.equal(simExtra.computeEngineFit(null, "eval").status, "vacio");
  assert.equal(
    simExtra.computeEngineFit({ dimension: "4d", equipo: "bajo", meta: "aprender" }, "eval").status,
    "invalido"
  );
  assert.equal(
    simExtra.computeEngineFit({ dimension: "2d", equipo: "raro", meta: "aprender" }, "eval").status,
    "invalido"
  );
  assert.equal(
    simExtra.computeEngineFit({ dimension: "2d", equipo: "bajo", meta: "ninguna" }, "eval").status,
    "invalido"
  );

  const fit2d = simExtra.computeEngineFit({ dimension: "2d", equipo: "bajo", meta: "aprender" }, "eval");
  assert.equal(fit2d.status, "valido");
  assert.equal(fit2d.ranking.length, simExtra.ENGINE_FIT.length);
  assert.equal(fit2d.ranking.length, 8);
  // El ranking baja de forma monotona y los porcentajes estan acotados.
  for (let i = 1; i < fit2d.ranking.length; i += 1) {
    assert.ok(fit2d.ranking[i - 1].score >= fit2d.ranking[i].score);
  }
  assert.ok(fit2d.ranking.every((r) => r.percent >= 0 && r.percent <= 100));
  // Con equipo modesto y meta de aprender, Unreal Engine no puede quedar primero.
  assert.notEqual(fit2d.best.id, "unreal");

  const fit3d = simExtra.computeEngineFit({ dimension: "3d", equipo: "alto", meta: "empleo" }, "eval");
  assert.equal(fit3d.status, "valido");
  // Buscando empleo, en 3D y con equipo potente, los motores comerciales suben.
  assert.ok(["unity", "unreal"].includes(fit3d.best.id));
  assert.ok(fit3d.best.percent > fit2d.ranking[fit2d.ranking.length - 1].percent);

  // --- M5: auditor de los cinco pilares CRTT+L ---
  const reset5 = simExtra.analyzePromptPillars("", "reset");
  assert.equal(reset5.status, "reset");
  assert.equal(reset5.pillars.length, 5);
  assert.equal(reset5.pillars.filter((pil) => pil.found).length, 0);
  assert.deepEqual(simExtra.PILARES.map((pil) => pil.key), ["contexto", "rol", "tarea", "tono", "limites"]);

  assert.equal(simExtra.analyzePromptPillars("   ", "eval").status, "vacio");
  assert.equal(simExtra.analyzePromptPillars(null, "eval").status, "vacio");
  assert.equal(simExtra.analyzePromptPillars(undefined, "eval").status, "vacio");
  assert.equal(simExtra.analyzePromptPillars(42, "eval").status, "vacio");

  const incompleto = simExtra.analyzePromptPillars("Contexto: mi proyecto\nTarea: escribe algo", "eval");
  assert.equal(incompleto.status, "invalido");
  assert.deepEqual(incompleto.missing, ["Rol", "Tono", "Límites"]);
  assert.match(incompleto.title, /faltan 3 de 5/);
  // La lista de faltantes se enumera en espanol natural, con «y» antes del ultimo.
  assert.match(incompleto.message, /Sin Rol, Tono y Límites/);
  assert.equal(simExtra.enumerar([]), "");
  assert.equal(simExtra.enumerar(["Rol"]), "Rol");
  assert.equal(simExtra.enumerar(["Rol", "Tono"]), "Rol y Tono");

  const ordenado = [
    "Contexto: tengo Centinela del Faro en Godot 4.7",
    "Rol: actua como programador senior",
    "Tarea: escribe el script del jugador",
    "Tono: didactico y en es-CO",
    "Límites: no toques el autoload EstadoJuego"
  ].join("\n");
  const ok5 = simExtra.analyzePromptPillars(ordenado, "eval");
  assert.equal(ok5.status, "valido");
  assert.equal(ok5.orderOk, true);
  assert.deepEqual(ok5.missing, []);
  assert.ok(ok5.pillars.every((pil) => pil.found && pil.position >= 0));

  // «Limites» sin tilde tambien cuenta: el aprendiz escribe de las dos formas.
  assert.equal(simExtra.analyzePromptPillars(ordenado.replace("Límites", "Limites"), "eval").status, "valido");

  // Los cinco presentes pero fuera de secuencia se rechazan igual.
  const desordenado = [
    "Rol: actua como programador senior",
    "Contexto: tengo Centinela del Faro",
    "Tarea: escribe el script",
    "Tono: didactico",
    "Límites: no toques el autoload"
  ].join("\n");
  const malOrden = simExtra.analyzePromptPillars(desordenado, "eval");
  assert.equal(malOrden.status, "invalido");
  assert.equal(malOrden.orderOk, false);
  assert.match(malOrden.title, /fuera de orden/);

  // --- M9: semaforo de publicacion ---
  const reset9 = simExtra.computeExportChecklist({}, "reset");
  assert.equal(reset9.status, "reset");
  assert.equal(reset9.percent, 0);
  assert.equal(reset9.ready, false);
  assert.equal(reset9.items.length, simExtra.PASOS_EXPORTACION.length);

  assert.equal(simExtra.computeExportChecklist(null, "eval").status, "vacio");
  assert.equal(simExtra.computeExportChecklist("texto", "eval").status, "vacio");
  const vacio9 = simExtra.computeExportChecklist({}, "eval");
  assert.equal(vacio9.status, "vacio");
  assert.equal(vacio9.blockers.length, 5);

  const parcial9 = simExtra.computeExportChecklist({ probadoOtroEquipo: true, nombresEnMinuscula: true }, "eval");
  assert.equal(parcial9.status, "invalido");
  assert.equal(parcial9.percent, 40);
  assert.equal(parcial9.blockers.length, 3);
  // Marcar con algo distinto de true no cuenta como comprobado.
  assert.equal(simExtra.computeExportChecklist({ probadoOtroEquipo: "si" }, "eval").status, "vacio");

  const todo9 = {};
  for (const paso of simExtra.PASOS_EXPORTACION) todo9[paso.key] = true;
  const listo9 = simExtra.computeExportChecklist(todo9, "eval");
  assert.equal(listo9.status, "valido");
  assert.equal(listo9.percent, 100);
  assert.equal(listo9.ready, true);
  assert.deepEqual(listo9.blockers, []);
  assert.ok(listo9.items.every((item) => item.pista.length > 20));

  // --- M10: reloj de sincronizacion en red ---
  assert.equal(simExtra.stepNetworkSyncState(null, {}, 0.1), null);
  assert.equal(simExtra.stepNetworkSyncState("no es estado", {}, 0.1), null);

  const red = simExtra.createNetworkSyncState({ syncRateHz: 20, latencyMs: 80 });
  assert.equal(red.syncRateHz, 20);
  assert.equal(red.latencyMs, 80);
  assert.equal(red.status, "valido");
  assert.equal(simExtra.stepNetworkSyncState(red, {}, 0), red);
  assert.equal(simExtra.stepNetworkSyncState(red, {}, -1), red);
  assert.equal(simExtra.stepNetworkSyncState(red, {}, Number.NaN), red);

  // Valores fuera de rango caen en los del curso.
  const porOmision = simExtra.createNetworkSyncState({ syncRateHz: -5, latencyMs: -3 });
  assert.equal(porOmision.syncRateHz, 20);
  assert.equal(porOmision.latencyMs, 80);
  assert.equal(simExtra.createNetworkSyncState().syncRateHz, 20);
  assert.equal(simExtra.createNetworkSyncState("texto").latencyMs, 80);
  // Los extremos se recortan al rango jugable.
  assert.equal(simExtra.createNetworkSyncState({ syncRateHz: 999, latencyMs: 9999 }).syncRateHz, 120);
  assert.equal(simExtra.createNetworkSyncState({ syncRateHz: 999, latencyMs: 9999 }).latencyMs, 600);

  // Dos segundos de simulacion: llegan paquetes y el desfase se mantiene bajo.
  for (let i = 0; i < 40; i += 1) {
    simExtra.stepNetworkSyncState(red, { syncRateHz: 20, latencyMs: 80 }, 0.05);
  }
  assert.ok(red.packets >= 30, `esperaba al menos 30 paquetes, llegaron ${red.packets}`);
  assert.ok(red.gap < 60, `el desfase interpolado deberia ser bajo, fue ${red.gap}`);
  assert.equal(red.status, "valido");
  assert.ok(red.serverX >= 0 && red.serverX <= red.trackLength);
  assert.ok(red.rawClientX >= 0 && red.rawClientX <= red.trackLength);

  // Una red mala se declara insostenible, y el paso de tiempo se recorta.
  const mala = simExtra.createNetworkSyncState({});
  for (let i = 0; i < 20; i += 1) {
    simExtra.stepNetworkSyncState(mala, { syncRateHz: 4, latencyMs: 450 }, 2);
  }
  assert.equal(mala.status, "invalido");
  assert.equal(mala.syncRateHz, 4);
  assert.equal(mala.latencyMs, 450);

  // Solo la frecuencia baja ya basta para marcar la red como insostenible.
  const lenta = simExtra.createNetworkSyncState({});
  simExtra.stepNetworkSyncState(lenta, { syncRateHz: 5, latencyMs: 50 }, 0.1);
  assert.equal(lenta.status, "invalido");
  // Y solo la latencia alta, tambien.
  const lejana = simExtra.createNetworkSyncState({});
  simExtra.stepNetworkSyncState(lejana, { syncRateHz: 30, latencyMs: 400 }, 0.1);
  assert.equal(lejana.status, "invalido");
});

test("12. Contención horizontal: los contenedores de una columna y el código acotan su ancho", () => {
  const components = fs.readFileSync(path.join(ROOT_DIR, "css", "components.css"), "utf8");
  const layout = fs.readFileSync(path.join(ROOT_DIR, "css", "layout.css"), "utf8");

  // Una pista implicita o `1fr` toma como minimo el ancho de su contenido: basta
  // un identificador tecnico largo para arrastrar la pagina entera a
  // desplazamiento horizontal en 320 px. Estas invariantes lo impiden y se
  // comprobaron midiendo las 15 paginas a 320, 390, 768, 1440, 1920 y 2560 px.
  const contenedoresUnaColumna = [
    ".card", ".card-subtle", ".callout", ".summary-strip", ".concept-plain-box",
    ".hero-banner", ".phase-panel", ".quiz-card", ".quiz-question", ".lab-card",
    ".lab-field", ".lab-result", ".prompt-box", ".ia-lane-card", ".exercise-ladder",
    ".exercise-step", ".evidence-station", ".portfolio-card", ".mini-game-card",
    ".steps-list", ".checklist-stack", ".figure-slot", "details.accordion-card"
  ];
  const bloqueMinimo = components.slice(components.indexOf("Mínimo de pista en los contenedores"));
  assert.ok(bloqueMinimo.length > 0, "components.css debe declarar el mínimo de pista de los contenedores de una columna");
  for (const sel of contenedoresUnaColumna) {
    assert.ok(
      bloqueMinimo.includes(sel + ",") || bloqueMinimo.includes(sel + " {"),
      `${sel} debe declarar grid-template-columns: minmax(0, 1fr)`
    );
  }
  assert.match(bloqueMinimo, /grid-template-columns:\s*minmax\(0,\s*1fr\)/);

  // El armazon y las rejillas de dos columnas necesitan el mismo minimo.
  assert.match(layout, /\.portal-shell \{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/s);
  assert.match(layout, /\.grid-two,\s*\n\.ia-lanes \{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/s);

  // Un boton con etiqueta larga baja de linea en vez de desbordar su fila.
  assert.match(components, /\.btn-row > \* \{[^}]*min-inline-size:\s*0[^}]*max-inline-size:\s*100%/s);

  // El bloque de codigo se desplaza dentro de si mismo y nunca estira la pagina.
  assert.match(components, /^pre \{[^}]*overflow-x:\s*auto/ms);
  assert.match(components, /^pre \{[^}]*max-inline-size:\s*100%/ms);

  // Un identificador tecnico en prosa puede partirse, con su excepcion declarada
  // junto al selector, como exige la Regla 7.4.
  const idxCode = components.indexOf(":not(pre) > code");
  assert.ok(idxCode > 0, "el código en prosa debe declarar su salvaguarda de partido");
  const bloqueCode = components.slice(idxCode - 400, idxCode + 200);
  assert.match(bloqueCode, /text-layout-exception:/);
  assert.match(components.slice(idxCode, idxCode + 500), /overflow-wrap:\s*anywhere/);
});

test("13. Carril de construcción desde cero: rampa de entrada, Hito 0, comprobación por hito, plantilla y H06", () => {
  const leer = (rel) => fs.readFileSync(path.join(ROOT_DIR, rel), "utf8");

  // --- Rampa de entrada: crear un proyecto en blanco y destrabar el arranque ---
  const primeros = leer("primeros-pasos-godot.html");
  assert.match(primeros, /id="proyecto-blanco-titulo"/, "falta el paso de proyecto en blanco");
  assert.match(primeros, /id="primer-arranque-titulo"/, "falta la sección de fallos del primer arranque");
  assert.match(primeros, /Crear proyecto nuevo|haz clic en <strong>Crear<\/strong>/i, "no enseña a crear el proyecto");
  assert.match(primeros, /GL Compatibility/, "no fija el renderizador del proyecto nuevo");
  assert.match(primeros, /Adjuntar script/, "no enseña a adjuntar un script a un nodo");
  assert.match(primeros, /Ctrl\+A/, "no enseña a añadir un nodo hijo");
  assert.match(primeros, /data-download-plantilla/, "no ofrece la plantilla en blanco");

  // Los cinco bloqueos del minuto uno viven en las dos páginas.
  const glosario = leer("glosario.html");
  for (const codigo of ["ERR-09", "ERR-10", "ERR-11", "ERR-12", "ERR-13"]) {
    assert.ok(primeros.includes(codigo), `primeros-pasos debe documentar ${codigo}`);
    assert.ok(glosario.includes(codigo), `el glosario debe documentar ${codigo}`);
  }

  // --- Módulo 6: construcción visible, no lectura ---
  const mod6 = leer("modulo-6-construccion-centinela.html");
  assert.match(mod6, /Hito 0/, "el Módulo 6 debe declarar el Hito 0 de preparación");
  const pasosEditor = (mod6.match(/Pasos en Godot 4/g) || []).length;
  assert.equal(pasosEditor, 8, `se esperaban 8 bloques de pasos de editor y hay ${pasosEditor}`);
  const comprobaciones = (mod6.match(/Comprueba antes de seguir/g) || []).length;
  assert.equal(comprobaciones, 9, `se esperaban 9 bloques de comprobación (Hito 0 al 8) y hay ${comprobaciones}`);
  // Los ocho hitos son tarjetas visibles, no acordeones cerrados.
  const hitosEnAcordeon = (mod6.match(/<summary>Hito [1-8]/g) || []).length;
  assert.equal(hitosEnAcordeon, 0, "ningún hito debe quedar escondido en un acordeón");
  assert.match(mod6, /npm run test:godot/, "el Módulo 6 debe hacer visible la suite de Godot");
  assert.match(mod6, /tests\/test_jugabilidad\.gd/, "el Módulo 6 debe nombrar el archivo de pruebas");
  // Las 6 acciones y las 5 capas que el Hito 0 configura.
  for (const accion of ["mover_arriba", "mover_abajo", "mover_izquierda", "mover_derecha", "pausar", "saltar"]) {
    assert.ok(mod6.includes(accion), `el Hito 0 debe declarar la acción ${accion}`);
  }
  for (const capa of ["Muros", "Jugador", "Cristales", "Enemigos", "Baliza"]) {
    assert.ok(mod6.includes(capa), `el Hito 0 debe nombrar la capa ${capa}`);
  }

  // --- La página del juego propio y su hilo por los 11 módulos ---
  const propio = leer("tu-segundo-juego.html");
  assert.match(propio, /data-download-plantilla/, "la página del juego propio debe ofrecer la plantilla");
  for (const hito of ["Hito", "0 · Preparación", "6 · HUD"]) {
    assert.ok(propio.includes(hito), `falta el hito "${hito}" en la página del juego propio`);
  }
  for (let i = 1; i <= 11; i += 1) {
    assert.ok(propio.includes(`H${String(i).padStart(2, "0")}`), `el hilo debe nombrar la estación H${i}`);
  }
  // Toda página del portal enlaza la ruta del juego propio.
  const paginas = fs.readdirSync(ROOT_DIR).filter((f) => f.endsWith(".html"));
  assert.equal(paginas.length, 17, `se esperaban 17 páginas y hay ${paginas.length}`);
  for (const pagina of paginas) {
    assert.match(leer(pagina), /href="tu-segundo-juego\.html"/, `${pagina} no enlaza el juego propio`);
  }

  // --- Plantilla en blanco: trae el Hito 0 resuelto y deja dos cosas sin definir ---
  // El paquete descargable debe estar sincronizado con la carpeta en disco.
  assert.equal(plantillaBundle.filename, "plantilla-juego-propio.zip");
  assert.ok(
    plantillaBundle.files.some((f) => f.path === "plantilla-juego-propio/project.godot"),
    "el paquete de la plantilla debe incluir project.godot"
  );
  assert.ok(
    plantillaBundle.files.some((f) => f.path === "plantilla-juego-propio/PROJECT_CONTEXT.md"),
    "el paquete de la plantilla debe incluir PROJECT_CONTEXT.md"
  );

  const plantilla = leer("plantilla-juego-propio/project.godot");
  for (const accion of ["mover_arriba", "mover_abajo", "mover_izquierda", "mover_derecha", "pausar", "saltar"]) {
    assert.match(plantilla, new RegExp(`^${accion}=`, "m"), `la plantilla debe declarar ${accion}`);
  }
  for (const [numero, nombre] of [[1, "Muros"], [2, "Jugador"], [3, "Cristales"], [4, "Enemigos"], [5, "Baliza"]]) {
    assert.ok(plantilla.includes(`2d_physics/layer_${numero}="${nombre}"`), `la plantilla debe nombrar la capa ${nombre}`);
  }
  assert.match(plantilla, /GL Compatibility/, "la plantilla debe fijar el renderizador");
  assert.doesNotMatch(plantilla, /^run\/main_scene=/m, "la escena principal queda sin definir a propósito");
  assert.doesNotMatch(plantilla, /^EstadoJuego=/m, "el Autoload queda sin registrar a propósito");
  for (const archivo of ["PROJECT_CONTEXT.md", "LEEME.md", ".gitignore"]) {
    assert.ok(fs.existsSync(path.join(ROOT_DIR, "plantilla-juego-propio", archivo)), `falta ${archivo} en la plantilla`);
  }

  // --- H06 deja de ser una nota libre y exige prueba de la construcción propia ---
  const registry = JSON.parse(leer("deliverables.registry.json"));
  const h06 = registry.artifacts.find((a) => a.id === "H06");
  assert.ok(h06, "falta el artefacto H06");
  assert.equal(h06.evidenceType, "producto");
  assert.ok(h06.fields.length >= 4, `H06 debe exigir al menos 4 campos y exige ${h06.fields.length}`);
  assert.ok(h06.checklist.length >= 5, `H06 debe traer al menos 5 ítems de chequeo y trae ${h06.checklist.length}`);
  assert.match(h06.instrument, /test:godot/, "H06 debe nombrar la suite como instrumento");
  assert.match(h06.instructions, /tu propia carpeta|carpeta propia/i, "H06 debe pedir construir en carpeta propia");
  // La estación del Módulo 6 pide evidencia observable, no solo una nota.
  assert.match(mod6, /data-vera-check="h06-ev1"/, "la estación H06 debe listar pruebas observables");

  // El contrato del registro se renderiza en las estaciones en lugar de quedarse en el JSON.
  const portalUi = leer("js/ui/portal-ui.js");
  assert.match(portalUi, /DevBrainRegistroEntregables/, "portal-ui debe leer el registro de entregables");
  assert.match(portalUi, /renderRegistryContract/, "portal-ui debe renderizar criterio y lista de chequeo");
  for (const modulo of catalog.MODULES) {
    assert.match(leer(modulo.file), /js\/registro-entregables\.js/, `${modulo.file} debe cargar el registro`);
  }

  // --- Horas coherentes entre manifiesto y catálogo ---
  const manifest = JSON.parse(leer("guide.manifest.json"));
  const sumaCatalogo = catalog.MODULES.reduce((total, m) => total + m.hours, 0);
  assert.equal(manifest.duration.hours, sumaCatalogo, "el manifiesto y el catálogo deben declarar las mismas horas");
  const sumaSecuencia = manifest.learningSequence.reduce((total, f) => total + f.hours, 0);
  assert.equal(sumaSecuencia, manifest.duration.hours, "la secuencia didáctica debe sumar el total declarado");
  const m6 = catalog.MODULES.find((m) => m.id === 6);
  assert.ok(m6.hours >= 6, `el Módulo 6 necesita al menos 6 horas y declara ${m6.hours}`);

  // --- Título de la escalera unificado en los once módulos ---
  for (const modulo of catalog.MODULES) {
    assert.match(leer(modulo.file), /Escalera de 3 ejercicios ·/, `${modulo.file} debe usar el título unificado`);
  }

  // --- Lo que el portal enseña debe existir en el proyecto de referencia ---
  const cristal = leer("centinela-del-faro/scripts/cristal_energia.gd");
  assert.match(cristal, /create_tween\(\)/, "el tercer pilar del game feel debe existir en el código");
  const mod7 = leer("modulo-7-gamefeel-depuracion.html");
  assert.match(mod7, /create_tween\(\)/, "el Módulo 7 debe enseñar create_tween()");
  // Ningún texto debe afirmar que el .glb del repositorio trae animaciones.
  const mod8 = leer("modulo-8-salto-2d-a-3d.html");
  assert.doesNotMatch(
    mod8,
    /su modelo \.glb trae tres animaciones/,
    "el Módulo 8 no debe afirmar que el modelo del repositorio trae animaciones"
  );
  const escenas3d = leer("centinela-del-faro/scenes/niveles/prototipo_3d.tscn");
  assert.doesNotMatch(escenas3d, /AnimationPlayer/, "si el prototipo gana un AnimationPlayer, actualiza el Módulo 8");

  // --- Bloque práctico en Godot 4 en todos los módulos y estudio de audio en M4 ---
  for (const modulo of catalog.MODULES) {
    const html = leer(modulo.file);
    assert.match(html, /data-godot-hands-on/, `${modulo.file} debe incluir el bloque Manos a la obra en Godot 4`);
    const handsOnMatch = html.match(/data-godot-hands-on[\s\S]*?<\/section>/);
    assert.ok(handsOnMatch && /<svg\b/i.test(handsOnMatch[0]), `${modulo.file} debe incluir un diagrama SVG dentro de Manos a la obra`);
  }
  assert.match(leer("glosario.html"), /<svg\b/i, "glosario.html debe incluir diagrama conceptual SVG");
  assert.match(leer("tu-segundo-juego.html"), /<svg\b/i, "tu-segundo-juego.html debe incluir línea de tiempo SVG");

  for (const pngFile of [
    "hero-faro-editorial.png",
    "primeros-pasos-estudio.png",
    "m4-estudio-audio-arte.png",
    "m6-centinela-escena.png",
    "m8-faro-3d-escena.png"
  ]) {
    const pngPath = path.join(ROOT_DIR, "img", pngFile);
    assert.ok(fs.existsSync(pngPath), `Falta ilustración editorial ${pngFile}`);
    const sig = fs.readFileSync(pngPath).subarray(0, 8).toString("hex");
    assert.equal(sig, "89504e470d0a1a0a", `Firma PNG inválida en ${pngFile}`);
  }

  const portalUiText = leer("js/ui/portal-ui.js");
  assert.match(portalUiText, /enhanceHandsOnCodeBlocks/, "portal-ui.js debe añadir botones de copia a los bloques GDScript");
  assert.doesNotMatch(portalUiText, /set(Timeout|Interval)\s*\(/);
  assert.doesNotMatch(portalUiText, /dossier/i);

  const mod4 = leer("modulo-4-arte-ui-audio.html");
  assert.match(mod4, /id="audio-synth-lab"/, "Módulo 4 debe incluir el estudio offline de efectos .wav");
  assert.match(mod4, /AudioStreamPlayer2D/, "Módulo 4 debe incluir ejemplo paso a paso de AudioStreamPlayer2D");
  assert.match(mod4, /default_bus_layout\.tres/, "Módulo 4 debe referenciar default_bus_layout.tres");
  assert.match(mod4, /js\/core\/audio-synth\.js/, "Módulo 4 debe cargar audio-synth.js");
  assert.match(mod4, /js\/ui\/audio-synth-ui\.js/, "Módulo 4 debe cargar audio-synth-ui.js");
});

test("14. Motor de síntesis .wav offline (audio-synth.js) cubre presets, 4 estados, WAV binario y UMD", () => {
  assert.ok(audioSynth.AUDIO_PRESETS.length >= 5);
  assert.equal(audioSynth.getAudioPreset("cristal").filename, "efecto_cristal.wav");
  assert.equal(audioSynth.getAudioPreset("inexistente"), null);
  assert.equal(audioSynth.getAudioPreset(null), null);

  assert.equal(audioSynth.evaluateAudioSynthConfig({}, "reset").status, "reset");
  assert.equal(audioSynth.evaluateAudioSynthConfig({}, "eval").status, "vacio");
  assert.equal(audioSynth.evaluateAudioSynthConfig(null, "eval").status, "vacio");

  const invalido = audioSynth.evaluateAudioSynthConfig({
    filename: "Mal Nombre.mp3",
    wave: "noise",
    startHz: 10,
    endHz: 9000,
    durationSec: 5,
    volume: 2
  }, "eval");
  assert.equal(invalido.status, "invalido");

  const valido = audioSynth.evaluateAudioSynthConfig({
    filename: "efecto_salto.wav",
    wave: "triangle",
    startHz: 240,
    endHz: 580,
    durationSec: 0.18,
    volume: 0.45
  }, "eval");
  assert.equal(valido.status, "valido");
  assert.match(valido.extra, /AudioStreamPlayer/);

  for (const wave of ["sine", "square", "triangle", "sawtooth", "otra"]) {
    const bytes = audioSynth.generateWavBytes({ wave, startHz: 300, endHz: 600, durationSec: 0.1, volume: 0.4 });
    assert.ok(bytes instanceof Uint8Array);
    assert.ok(bytes.length > 44);
    const riff = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
    const waveHdr = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
    assert.equal(riff, "RIFF");
    assert.equal(waveHdr, "WAVE");
  }
  const defaultBytes = audioSynth.generateWavBytes(null);
  assert.ok(defaultBytes.length > 44);

  const snippetFallback = audioSynth.buildGodotAudioSnippet(null);
  assert.match(snippetFallback, /efecto_cristal\.wav/);
  const snippetClean = audioSynth.buildGodotAudioSnippet({ filename: "_.wav" });
  assert.match(snippetClean, /AudioEfecto/);
  const snippetEmpty = audioSynth.buildGodotAudioSnippet({ filename: "" });
  assert.match(snippetEmpty, /efecto_cristal\.wav/);

  const sandbox = { window: {}, globalThis: {} };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.runInNewContext(fs.readFileSync(path.join(ROOT_DIR, "js/core/audio-synth.js"), "utf8"), sandbox);
  assert.ok(sandbox.GuideAudioSynth);
  assert.equal(typeof sandbox.GuideAudioSynth.generateWavBytes, "function");
});

test("15. Doble capa pedagógica, mapas mentales, 13 PNG editoriales y coherencia manifiesto-registro", () => {
  const moduleFiles = [
    ["modulo-1-del-crud-al-gameloop.html", "img/m1-gameloop-escena.png"],
    ["modulo-2-motores-mercado.html", "img/m2-motores-taller.png"],
    ["modulo-3-gdd-vertical-slice.html", "img/m3-vertical-slice-plano.png"],
    ["modulo-4-arte-ui-audio.html", "img/m4-estudio-audio-arte.png"],
    ["modulo-5-entorno-ia-git.html", "img/m5-flujo-ia-git-escena.png"],
    ["modulo-6-construccion-centinela.html", "img/m6-centinela-escena.png"],
    ["modulo-7-gamefeel-depuracion.html", "img/m7-gamefeel-laboratorio.png"],
    ["modulo-8-salto-2d-a-3d.html", "img/m8-faro-3d-escena.png"],
    ["modulo-9-publicacion-multimotor.html", "img/m9-publicacion-mundos.png"],
    ["modulo-10-multijugador-red.html", "img/m10-red-servidor-clientes.png"],
    ["modulo-11-ia-enemigos-navegacion.html", "img/m11-ia-tactica-escena.png"]
  ];

  for (const [file, pngRel] of moduleFiles) {
    const html = fs.readFileSync(path.join(ROOT_DIR, file), "utf8");
    assert.match(html, /data-mental-map/, `${file} debe incluir mapa mental visual en Fase 1`);
    assert.match(html, /layer-pill-essential/, `${file} debe declarar capa Ruta Esencial`);
    assert.match(html, /class="accordion-card depth-card"/, `${file} debe marcar acordeones de Profundización`);
    assert.ok(html.includes(pngRel), `${file} debe referenciar su ilustración editorial ${pngRel}`);
    assert.ok(fs.existsSync(path.join(ROOT_DIR, pngRel)), `Debe existir ${pngRel} en disco`);
  }

  const registry = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, "deliverables.registry.json"), "utf8"));
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, "guide.manifest.json"), "utf8"));
  const byType = { conocimiento: [], "desempeño": [], producto: [] };
  for (const art of registry.artifacts) {
    if (byType[art.evidenceType]) byType[art.evidenceType].push(art.id);
  }
  for (const entry of registry.submission.competencyMap) {
    assert.deepEqual(entry.artifacts, byType[entry.evidenceType], `competencyMap debe coincidir con artifacts en ${entry.evidenceType}`);
  }
  assert.equal(manifest.evidence.knowledge.length, byType.conocimiento.length);
  assert.equal(manifest.evidence.performance.length, byType["desempeño"].length);
  assert.equal(manifest.evidence.product.length, byType.producto.length);
});
