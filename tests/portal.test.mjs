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
const simVis = require("../js/core/simulators-visual.js");
const miniEngine = require("../js/core/mini-centinela-engine.js");
const quizEngine = require("../js/core/quiz-engine.js");
const zipBundle = require("../js/core/zip-bundle.js");
const centinelaBundle = require("../js/data/centinela-bundle.js");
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

  assert.equal(simScl.evaluate2dTo3dLab({}, "reset").status, "reset");
  assert.equal(simScl.evaluate2dTo3dLab({}, "eval").status, "vacio");
  assert.equal(simScl.evaluate2dTo3dLab(null, "eval").status, "vacio");
  assert.equal(
    simScl.evaluate2dTo3dLab({ modelFormat: "blend", polyCountK: 400, dynamicLights: 12 }, "eval").status,
    "invalido"
  );
  assert.equal(
    simScl.evaluate2dTo3dLab({ modelFormat: "glb", polyCountK: 42, dynamicLights: 2 }, "eval").status,
    "valido"
  );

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

test("6. Integridad de las 15 páginas HTML, ilustraciones SVG, manifest/registry, cero setTimeout y cero dossier", () => {
  const htmlFiles = [
    "index.html",
    "primeros-pasos-godot.html",
    "guia-docente.html",
    "glosario.html",
    ...catalog.MODULES.map((m) => m.file)
  ];

  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, "guide.manifest.json"), "utf8"));
  const registry = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, "deliverables.registry.json"), "utf8"));
  assert.equal(manifest.project.checkpoints.length, 11);
  assert.equal(registry.artifacts.length, 11);

  for (const file of htmlFiles) {
    const fullPath = path.join(ROOT_DIR, file);
    assert.ok(fs.existsSync(fullPath), `Falta ${file}`);
    const html = fs.readFileSync(fullPath, "utf8");

    assert.match(html, /<html lang="es-CO">/i);
    assert.match(html, /<meta name="viewport"/i);
    assert.match(html, /devbrain-prose\.css/i);
    assert.match(html, /devbrain-prose\.js/i);
    assert.match(html, /href="glosario\.html"/i);
    assert.doesNotMatch(html, /https?:\/\/cdn|fonts\.googleapis/i);
    assert.doesNotMatch(html, /<script[^>]+type="module"/i);
    assert.doesNotMatch(html, /dossier/i);
    assert.doesNotMatch(html, /\b(pulsar|pulsa|pulse|ordenador|fichero|rat[oó]n|computadora|coche)\b/i);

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
    "js/ui/visual-labs-ui.js",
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
    "js/core/mini-centinela-engine.js",
    "js/core/quiz-engine.js",
    "js/core/zip-bundle.js",
    "js/data/centinela-bundle.js"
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
  assert.equal(sandbox.MiniCentinelaEngine.WALLS.length, 6);
  assert.equal(sandbox.QuizEngine.evaluateQuizChoice(0, 0, ["Bien"]).status, "valido");
  assert.ok(sandbox.CentinelaBundle.files.length >= 50);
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
