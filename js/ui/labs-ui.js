(function (globalScope) {
  function showResult(box, result, moduleId) {
    if (!box || !result) return;
    box.setAttribute("data-state", result.status);
    const titleEl = box.querySelector("[data-lab-title]");
    const msgEl = box.querySelector("[data-lab-message]");
    const extraEl = box.querySelector("[data-lab-extra]");
    if (titleEl) titleEl.textContent = result.title || "";
    if (msgEl) msgEl.textContent = result.message || "";
    if (extraEl) {
      extraEl.textContent = result.extra || "";
      extraEl.hidden = !extraEl.textContent;
    }

    const store = globalScope.GuideStore;
    if (store && moduleId >= 1) {
      const state = store.loadState(window.localStorage);
      store.markLabVerified(state, moduleId, result.status === "valido", window.localStorage);
      if (typeof globalScope.__guidePortalRefresh === "function") {
        globalScope.__guidePortalRefresh();
      }
    }
  }

  function onClick(id, handler) {
    const el = document.getElementById(id);
    if (el) el.addEventListener("click", handler);
  }

  function bindLab1(fnd, box) {
    const speed = document.getElementById("lab1-speed");
    const delta = document.getElementById("lab1-delta");
    if (!speed || !delta) return;
    onClick("lab1-run", () => showResult(box, fnd.evaluateGameLoopLab({ speedPxPerSec: speed.value, useDeltaTime: delta.value === "si" }, "eval"), 1));
    onClick("lab1-bad", () => {
      speed.value = "210";
      delta.value = "no";
      showResult(box, fnd.evaluateGameLoopLab({ speedPxPerSec: speed.value, useDeltaTime: false }, "eval"), 1);
    });
    onClick("lab1-empty", () => {
      speed.value = "";
      showResult(box, fnd.evaluateGameLoopLab({ speedPxPerSec: "", useDeltaTime: true }, "eval"), 1);
    });
    onClick("lab1-reset", () => {
      speed.value = "210";
      delta.value = "si";
      showResult(box, fnd.evaluateGameLoopLab({}, "reset"), 1);
    });
  }

  function bindLab2(fnd, box) {
    const dim = document.getElementById("lab2-dim");
    const lic = document.getElementById("lab2-lic");
    const pc = document.getElementById("lab2-pc");
    const ai = document.getElementById("lab2-ai");
    if (!dim || !lic || !pc || !ai) return;
    onClick("lab2-run", () => showResult(box, fnd.evaluateEngineChooserLab({ dimension: dim.value, licensePref: lic.value, pcTier: pc.value, aiWorkflow: ai.value }, "eval"), 2));
    onClick("lab2-bad", () => {
      dim.value = "3d";
      lic.value = "privativo";
      pc.value = "modesto";
      ai.value = "ide-agente";
      showResult(box, fnd.evaluateEngineChooserLab({ dimension: dim.value, licensePref: lic.value, pcTier: pc.value, aiWorkflow: ai.value }, "eval"), 2);
    });
    onClick("lab2-empty", () => {
      dim.value = "";
      lic.value = "";
      pc.value = "";
      ai.value = "";
      showResult(box, fnd.evaluateEngineChooserLab({}, "eval"), 2);
    });
    onClick("lab2-reset", () => {
      dim.value = "2d";
      lic.value = "libre";
      pc.value = "medio";
      ai.value = "ide-agente";
      showResult(box, fnd.evaluateEngineChooserLab({}, "reset"), 2);
    });
  }

  function bindLab3(fnd, box) {
    const title = document.getElementById("lab3-title");
    const loop = document.getElementById("lab3-loop");
    const win = document.getElementById("lab3-win");
    const lose = document.getElementById("lab3-lose");
    const levels = document.getElementById("lab3-levels");
    const online = document.getElementById("lab3-online");
    const openWorld = document.getElementById("lab3-openworld");
    if (!title || !loop || !win || !lose || !levels) return;
    const read = () => ({
      title: title.value,
      coreLoop: loop.value,
      winCondition: win.value,
      loseCondition: lose.value,
      levelCount: levels.value,
      isMultiplayerOnline: Boolean(online && online.checked),
      isOpenWorld: Boolean(openWorld && openWorld.checked)
    });
    onClick("lab3-run", () => showResult(box, fnd.evaluateGddScopeLab(read(), "eval"), 3));
    onClick("lab3-bad", () => {
      levels.value = "25";
      if (online) online.checked = true;
      if (openWorld) openWorld.checked = true;
      showResult(box, fnd.evaluateGddScopeLab(read(), "eval"), 3);
    });
    onClick("lab3-empty", () => {
      title.value = "";
      loop.value = "";
      showResult(box, fnd.evaluateGddScopeLab(read(), "eval"), 3);
    });
    onClick("lab3-reset", () => {
      title.value = "Centinela del Faro";
      loop.value = "Explorar el muelle, recoger cristales evitando drones y activar la baliza.";
      win.value = "Recolectar todos los cristales del nivel y alcanzar la baliza de salida.";
      lose.value = "Perder las 3 vidas al chocar con drones sin completar la zona.";
      levels.value = "2";
      if (online) online.checked = false;
      if (openWorld) openWorld.checked = false;
      showResult(box, fnd.evaluateGddScopeLab({}, "reset"), 3);
    });
  }

  function bindLab4(prd, box) {
    const style = document.getElementById("lab4-style");
    const grid = document.getElementById("lab4-grid");
    const palette = document.getElementById("lab4-palette");
    const audio = document.getElementById("lab4-audio");
    const license = document.getElementById("lab4-license");
    if (!style || !grid || !palette || !audio || !license) return;
    const read = () => ({ artStyle: style.value, resolutionGrid: grid.value, paletteColors: palette.value, audioFormat: audio.value, licenseSource: license.value });
    onClick("lab4-run", () => showResult(box, prd.evaluateAssetConsistencyLab(read(), "eval"), 4));
    onClick("lab4-bad", () => {
      style.value = "mezcla-ia-realista-pixel";
      grid.value = "mixta-sin-escala";
      license.value = "buscador-sin-licencia";
      showResult(box, prd.evaluateAssetConsistencyLab(read(), "eval"), 4);
    });
    onClick("lab4-empty", () => {
      palette.value = "";
      showResult(box, prd.evaluateAssetConsistencyLab(read(), "eval"), 4);
    });
    onClick("lab4-reset", () => {
      style.value = "plano-costero-uniforme";
      grid.value = "32x32-y-48x48";
      palette.value = "#407156, #F6F8F5, #F59E0B, #38BDF8, #1B2A22";
      audio.value = "wav";
      license.value = "propio-y-cc0";
      showResult(box, prd.evaluateAssetConsistencyLab({}, "reset"), 4);
    });
  }

  function bindLab5(prd, box) {
    const input = document.getElementById("lab5-prompt");
    if (!input) return;
    const valid = [
      "Contexto: Proyecto Centinela del Faro en Godot 4.7 con PROJECT_CONTEXT.md.",
      "Rol: Actúa como programador senior de GDScript 4.",
      "Tarea: Crea res://scripts/jugador.gd para mover en 8 direcciones con CharacterBody2D.",
      "Tono: Claro y en español de Colombia (es-CO).",
      "Límites: No uses KinematicBody2D ni sintaxis de Godot 3."
    ].join("\n");
    onClick("lab5-run", () => showResult(box, prd.evaluatePromptCrttlLab(input.value, "eval"), 5));
    onClick("lab5-bad", () => {
      input.value = "Hazme el script del jugador en Godot rápido con KinematicBody2D.";
      showResult(box, prd.evaluatePromptCrttlLab(input.value, "eval"), 5);
    });
    onClick("lab5-empty", () => {
      input.value = "";
      showResult(box, prd.evaluatePromptCrttlLab("", "eval"), 5);
    });
    onClick("lab5-reset", () => {
      input.value = valid;
      showResult(box, prd.evaluatePromptCrttlLab("", "reset"), 5);
    });
  }

  function bindLab6(prd, box) {
    const json = document.getElementById("lab6-json");
    const sig = document.getElementById("lab6-signals");
    if (!json || !sig) return;
    const validJson = '{"nivel_actual":"zona_muelle","cristales":3,"vida":3,"mejor_puntaje":5}';
    onClick("lab6-run", () => showResult(box, prd.evaluateSceneSaveLab({ saveJson: json.value, signalsConnected: sig.checked }, "eval"), 6));
    onClick("lab6-bad", () => {
      json.value = '{"nivel_actual":"nivel_inventado","cristales":-5,"vida":99}';
      sig.checked = false;
      showResult(box, prd.evaluateSceneSaveLab({ saveJson: json.value, signalsConnected: false }, "eval"), 6);
    });
    onClick("lab6-empty", () => {
      json.value = "";
      showResult(box, prd.evaluateSceneSaveLab({ saveJson: "", signalsConnected: sig.checked }, "eval"), 6);
    });
    onClick("lab6-reset", () => {
      json.value = validJson;
      sig.checked = true;
      showResult(box, prd.evaluateSceneSaveLab({}, "reset"), 6);
    });
  }

  function bindLab7(scl, box) {
    const pSpd = document.getElementById("lab7-player-speed");
    const dSpd = document.getElementById("lab7-drone-speed");
    const lives = document.getElementById("lab7-lives");
    const inv = document.getElementById("lab7-invuln");
    const err = document.getElementById("lab7-error");
    if (!pSpd || !dSpd || !lives || !inv || !err) return;
    const read = () => ({ playerSpeed: pSpd.value, droneSpeed: dSpd.value, playerLives: lives.value, invulnSeconds: inv.value, errorSnippet: err.value });
    onClick("lab7-run", () => showResult(box, scl.evaluateDebugBalanceLab(read(), "eval"), 7));
    onClick("lab7-bad", () => {
      pSpd.value = "140";
      dSpd.value = "220";
      inv.value = "0";
      err.value = "Invalid call. Nonexistent function move_and_slide(velocity)";
      showResult(box, scl.evaluateDebugBalanceLab(read(), "eval"), 7);
    });
    onClick("lab7-empty", () => {
      pSpd.value = "";
      dSpd.value = "";
      showResult(box, scl.evaluateDebugBalanceLab(read(), "eval"), 7);
    });
    onClick("lab7-reset", () => {
      pSpd.value = "210";
      dSpd.value = "135";
      lives.value = "3";
      inv.value = "1.1";
      err.value = "";
      showResult(box, scl.evaluateDebugBalanceLab({}, "reset"), 7);
    });
  }

  function bindLab8(scl, box) {
    const fmt = document.getElementById("lab8-format");
    const poly = document.getElementById("lab8-poly");
    const lights = document.getElementById("lab8-lights");
    if (!fmt || !poly || !lights) return;
    const platform = document.getElementById("lab8-platform");
    const calls = document.getElementById("lab8-drawcalls");
    const materials = document.getElementById("lab8-materials");
    const valorDe = (campo) => (campo ? campo.value : undefined);
    const read = () => ({
      modelFormat: fmt.value,
      polyCountK: poly.value,
      dynamicLights: lights.value,
      targetPlatform: platform ? platform.value : "laptop",
      drawCalls: valorDe(calls),
      uniqueMaterials: valorDe(materials)
    });
    const fijar = (campo, valor) => {
      if (campo) campo.value = valor;
    };
    onClick("lab8-run", () => showResult(box, scl.evaluate2dTo3dLab(read(), "eval"), 8));
    onClick("lab8-bad", () => {
      fmt.value = "blend";
      poly.value = "950";
      lights.value = "18";
      fijar(platform, "web");
      fijar(calls, "4200");
      fijar(materials, "260");
      showResult(box, scl.evaluate2dTo3dLab(read(), "eval"), 8);
    });
    onClick("lab8-empty", () => {
      poly.value = "";
      lights.value = "";
      fijar(calls, "");
      fijar(materials, "");
      showResult(box, scl.evaluate2dTo3dLab(read(), "eval"), 8);
    });
    onClick("lab8-reset", () => {
      fmt.value = "glb";
      poly.value = "42";
      lights.value = "2";
      fijar(platform, "laptop");
      fijar(calls, "300");
      fijar(materials, "12");
      showResult(box, scl.evaluate2dTo3dLab({}, "reset"), 8);
    });
  }

  function bindLab9(scl, box) {
    const eng = document.getElementById("lab9-engine");
    const genre = document.getElementById("lab9-genre");
    const lic = document.getElementById("lab9-licenses");
    const exp = document.getElementById("lab9-export");
    const pause = document.getElementById("lab9-pause");
    if (!eng || !genre || !lic || !exp || !pause) return;
    const read = () => ({ targetEngine: eng.value, targetGenre: genre.value, licensesOk: lic.checked, cleanExportTested: exp.checked, pauseRestartOk: pause.checked });
    onClick("lab9-run", () => showResult(box, scl.evaluateTransferPublishLab(read(), "eval"), 9));
    onClick("lab9-bad", () => {
      lic.checked = false;
      exp.checked = false;
      showResult(box, scl.evaluateTransferPublishLab(read(), "eval"), 9);
    });
    onClick("lab9-empty", () => {
      eng.value = "";
      genre.value = "";
      showResult(box, scl.evaluateTransferPublishLab(read(), "eval"), 9);
    });
    onClick("lab9-reset", () => {
      eng.value = "unity";
      genre.value = "plataformas";
      lic.checked = true;
      exp.checked = true;
      pause.checked = true;
      showResult(box, scl.evaluateTransferPublishLab({}, "reset"), 9);
    });
  }

  function bindLab10(scl, box) {
    const auth = document.getElementById("lab10-authority");
    const players = document.getElementById("lab10-players");
    const rate = document.getElementById("lab10-rate");
    const rpc = document.getElementById("lab10-rpc");
    if (!auth || !players || !rate || !rpc) return;
    const read = () => ({ authority: auth.value, maxPlayers: players.value, syncRateHz: rate.value, validateRpc: rpc.checked });
    onClick("lab10-run", () => showResult(box, scl.evaluateMultiplayerLab(read(), "eval"), 10));
    onClick("lab10-bad", () => {
      auth.value = "cliente";
      players.value = "40";
      rate.value = "120";
      rpc.checked = false;
      showResult(box, scl.evaluateMultiplayerLab(read(), "eval"), 10);
    });
    onClick("lab10-empty", () => {
      auth.value = "";
      players.value = "";
      rate.value = "";
      showResult(box, scl.evaluateMultiplayerLab(read(), "eval"), 10);
    });
    onClick("lab10-reset", () => {
      auth.value = "servidor";
      players.value = "4";
      rate.value = "20";
      rpc.checked = true;
      showResult(box, scl.evaluateMultiplayerLab({}, "reset"), 10);
    });
  }

  function bindLab11(scl, box) {
    const pathMode = document.getElementById("lab11-pathfinding");
    const vision = document.getElementById("lab11-vision");
    const delay = document.getElementById("lab11-delay");
    const ray = document.getElementById("lab11-raycast");
    if (!pathMode || !vision || !delay || !ray) return;
    const read = () => ({ pathfinding: pathMode.value, visionRangePx: vision.value, alertDelaySec: delay.value, useRaycast: ray.checked });
    onClick("lab11-run", () => showResult(box, scl.evaluateEnemyAiLab(read(), "eval"), 11));
    onClick("lab11-bad", () => {
      pathMode.value = "directo";
      vision.value = "600";
      delay.value = "0";
      ray.checked = false;
      showResult(box, scl.evaluateEnemyAiLab(read(), "eval"), 11);
    });
    onClick("lab11-empty", () => {
      pathMode.value = "";
      vision.value = "";
      delay.value = "";
      showResult(box, scl.evaluateEnemyAiLab(read(), "eval"), 11);
    });
    onClick("lab11-reset", () => {
      pathMode.value = "navagent";
      vision.value = "210";
      delay.value = "0.5";
      ray.checked = true;
      showResult(box, scl.evaluateEnemyAiLab({}, "reset"), 11);
    });
  }

  function initLabsUi() {
    const box = document.querySelector("[data-lab-output]");
    const moduleId = Number(document.body.dataset.moduleId || 0);
    if (!box || moduleId < 1) return;

    const fnd = globalScope.SimulatorsFoundation;
    const prd = globalScope.SimulatorsProduction;
    const scl = globalScope.SimulatorsScale;

    if (moduleId === 1 && fnd) bindLab1(fnd, box);
    if (moduleId === 2 && fnd) bindLab2(fnd, box);
    if (moduleId === 3 && fnd) bindLab3(fnd, box);
    if (moduleId === 4 && prd) bindLab4(prd, box);
    if (moduleId === 5 && prd) bindLab5(prd, box);
    if (moduleId === 6 && prd) bindLab6(prd, box);
    if (moduleId === 7 && scl) bindLab7(scl, box);
    if (moduleId === 8 && scl) bindLab8(scl, box);
    if (moduleId === 9 && scl) bindLab9(scl, box);
    if (moduleId === 10 && scl) bindLab10(scl, box);
    if (moduleId === 11 && scl) bindLab11(scl, box);
  }

  document.addEventListener("DOMContentLoaded", initLabsUi);
})(typeof globalThis !== "undefined" ? globalThis : window);
