(function (globalScope, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    globalScope.SimulatorsVisual = api;
  }
})(typeof window !== "undefined" ? window : globalThis, function () {
  const LEVEL_COLS = 8;
  const LEVEL_ROWS = 5;
  const VALID_CELL_TYPES = new Set(["vacio", "inicio", "muro", "cristal", "dron", "salida"]);

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function round2(val) {
    return Math.round(val * 100) / 100;
  }

  /* =========================================================
     M1: Comparativa visual deltaTime vs sin deltaTime
     ========================================================= */
  function createDeltaVisualState(options) {
    const opts = options && typeof options === "object" ? options : {};
    const speedNum = Number(opts.speedPxPerSec);
    const speedPxPerSec = Number.isFinite(speedNum) && speedNum > 0 ? speedNum : 210;
    const trackNum = Number(opts.trackLength);
    const trackLength = Number.isFinite(trackNum) && trackNum >= 100 ? trackNum : 420;

    return {
      speedPxPerSec,
      trackLength,
      elapsed: 0,
      lanes: [30, 60, 144].map((fps) => ({
        fps,
        label: `${fps} FPS`,
        noDeltaDistance: 0,
        withDeltaDistance: 0,
        noDeltaX: 0,
        withDeltaX: 0
      }))
    };
  }

  function stepDeltaVisualState(state, dt) {
    if (!state || typeof state !== "object" || !Array.isArray(state.lanes)) {
      return null;
    }
    const delta = Number(dt);
    if (!Number.isFinite(delta) || delta <= 0) {
      return state;
    }
    const safeDt = Math.min(delta, 0.25);
    const perFrameBase = state.speedPxPerSec / 60;
    state.elapsed = round2(state.elapsed + safeDt);

    for (const lane of state.lanes) {
      const noDeltaStep = perFrameBase * lane.fps * safeDt;
      const withDeltaStep = state.speedPxPerSec * safeDt;
      lane.noDeltaDistance = round2(lane.noDeltaDistance + noDeltaStep);
      lane.withDeltaDistance = round2(lane.withDeltaDistance + withDeltaStep);
      lane.noDeltaX = round2(lane.noDeltaDistance % state.trackLength);
      lane.withDeltaX = round2(lane.withDeltaDistance % state.trackLength);
    }
    return state;
  }

  /* =========================================================
     M3: Constructor visual de nivel 8x5 y validación BFS
     ========================================================= */
  function createLevelGridState() {
    const cells = new Array(LEVEL_COLS * LEVEL_ROWS).fill("vacio");
    // Fila 0
    cells[0 * LEVEL_COLS + 3] = "muro";
    cells[0 * LEVEL_COLS + 5] = "cristal";
    // Fila 1
    cells[1 * LEVEL_COLS + 3] = "muro";
    cells[1 * LEVEL_COLS + 5] = "dron";
    // Fila 2
    cells[2 * LEVEL_COLS + 0] = "inicio";
    cells[2 * LEVEL_COLS + 2] = "cristal";
    cells[2 * LEVEL_COLS + 7] = "salida";
    // Fila 3
    cells[3 * LEVEL_COLS + 3] = "muro";
    cells[3 * LEVEL_COLS + 4] = "muro";
    // Fila 4
    cells[4 * LEVEL_COLS + 6] = "cristal";

    return {
      cols: LEVEL_COLS,
      rows: LEVEL_ROWS,
      selectedTool: "muro",
      cells
    };
  }

  function findGridPath(cells, cols, rows, startIdx, targetIdx) {
    const queue = [startIdx];
    const visited = new Set([startIdx]);
    const parent = new Map();
    const dirs = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1]
    ];

    while (queue.length > 0) {
      const curr = queue.shift();
      if (curr === targetIdx) {
        const path = [];
        let node = targetIdx;
        while (node !== undefined) {
          path.unshift(node);
          node = parent.get(node);
        }
        return path;
      }
      const r = Math.floor(curr / cols);
      const c = curr % cols;
      for (const [dc, dr] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
        const nextIdx = nr * cols + nc;
        if (visited.has(nextIdx) || cells[nextIdx] === "muro") continue;
        visited.add(nextIdx);
        parent.set(nextIdx, curr);
        queue.push(nextIdx);
      }
    }
    return [];
  }

  function evaluateLevelGrid(input) {
    if (input === "reset") {
      return {
        status: "reset",
        title: "Rejilla de nivel reiniciada",
        message: "Coloca inicio, al menos un cristal, muros y salida para comprobar ruta BFS y zona segura.",
        extra: "",
        stats: { starts: 1, exits: 1, crystals: 3, walls: 4, drones: 1 },
        path: [],
        safeZoneOk: true,
        reachableExit: true
      };
    }

    const rawCells = Array.isArray(input)
      ? input
      : input && Array.isArray(input.cells)
        ? input.cells
        : null;

    if (!rawCells || rawCells.length !== LEVEL_COLS * LEVEL_ROWS) {
      return {
        status: "vacio",
        title: "Rejilla sin datos válidos",
        message: "Se requiere una rejilla exacta de 8 columnas por 5 filas (40 celdas).",
        extra: "",
        stats: { starts: 0, exits: 0, crystals: 0, walls: 0, drones: 0 },
        path: [],
        safeZoneOk: false,
        reachableExit: false
      };
    }

    const cells = rawCells.map((cell) => {
      const norm = String(cell || "vacio").trim().toLowerCase();
      return VALID_CELL_TYPES.has(norm) ? norm : "vacio";
    });

    const starts = [];
    const exits = [];
    const crystals = [];
    const drones = [];
    let walls = 0;

    for (let i = 0; i < cells.length; i += 1) {
      const kind = cells[i];
      if (kind === "inicio") starts.push(i);
      else if (kind === "salida") exits.push(i);
      else if (kind === "cristal") crystals.push(i);
      else if (kind === "dron") drones.push(i);
      else if (kind === "muro") walls += 1;
    }

    const stats = {
      starts: starts.length,
      exits: exits.length,
      crystals: crystals.length,
      walls,
      drones: drones.length
    };

    if (starts.length === 0 && exits.length === 0 && crystals.length === 0 && drones.length === 0 && walls === 0) {
      return {
        status: "vacio",
        title: "Mapa vacío",
        message: "Agrega un punto de inicio, al menos un cristal y una salida antes de validar el nivel.",
        extra: "",
        stats,
        path: [],
        safeZoneOk: false,
        reachableExit: false
      };
    }

    const issues = [];
    if (starts.length !== 1) issues.push("debe existir exactamente 1 punto de inicio");
    if (exits.length !== 1) issues.push("debe existir exactamente 1 baliza de salida");
    if (crystals.length < 1) issues.push("agrega al menos 1 cristal recolectable");

    let safeZoneOk = true;
    if (starts.length === 1) {
      const sr = Math.floor(starts[0] / LEVEL_COLS);
      const sc = starts[0] % LEVEL_COLS;
      for (const droneIdx of drones) {
        const dr = Math.floor(droneIdx / LEVEL_COLS);
        const dc = droneIdx % LEVEL_COLS;
        if (Math.abs(sr - dr) <= 1 && Math.abs(sc - dc) <= 1) {
          safeZoneOk = false;
          issues.push("el punto de inicio tiene un dron adyacente (viola la zona segura del paso 1)");
          break;
        }
      }
    } else {
      safeZoneOk = false;
    }

    let path = [];
    let reachableExit = false;
    if (starts.length === 1 && exits.length === 1) {
      path = findGridPath(cells, LEVEL_COLS, LEVEL_ROWS, starts[0], exits[0]);
      reachableExit = path.length > 0;
      if (!reachableExit) {
        issues.push("los muros bloquean completamente la ruta entre el inicio y la salida");
      }
      for (const crystalIdx of crystals) {
        const crystalPath = findGridPath(cells, LEVEL_COLS, LEVEL_ROWS, starts[0], crystalIdx);
        if (crystalPath.length === 0) {
          issues.push("al menos un cristal quedó encerrado sin acceso desde el inicio");
          break;
        }
      }
    }

    if (issues.length > 0) {
      return {
        status: "invalido",
        title: "Diseño de nivel con bloqueos o riesgo injusto",
        message: `Ajusta el mapa: ${issues.join("; ")}.`,
        extra: "Regla de los 4 pasos: garantiza entrada segura, cristales alcanzables y camino claro hasta la baliza.",
        stats,
        path,
        safeZoneOk,
        reachableExit
      };
    }

    return {
      status: "valido",
      title: "Nivel jugable y verificado por ruta BFS",
      message: `Ruta válida en ${path.length - 1} pasos, ${crystals.length} cristal(es) accesibles y zona inicial segura.`,
      extra: "Listo para trasladar la distribución a TileMapLayer en Godot 4.",
      stats,
      path,
      safeZoneOk,
      reachableExit
    };
  }

  const SKETCH_GLYPHS = {
    inicio: "P",
    salida: "E",
    cristal: "C",
    dron: "D",
    muro: "#",
    vacio: "."
  };

  /**
   * Convierte una rejilla 8x5 en un boceto ASCII + JSON de coordenadas
   * listo para pegar en un prompt CRTT+L de prototipado controlado.
   */
  function exportLevelGridSketch(input, tileSizePx = 120) {
    const evalResult = evaluateLevelGrid(input);
    const rawCells = Array.isArray(input)
      ? input
      : input && Array.isArray(input.cells)
        ? input.cells
        : null;

    if (!rawCells || rawCells.length !== LEVEL_COLS * LEVEL_ROWS || evalResult.status === "vacio") {
      return {
        status: "vacio",
        title: "Sin boceto exportable",
        message: "Coloca al menos un elemento en la rejilla 8×5 antes de exportar el boceto para IA.",
        ascii: "",
        json: "",
        validForEngine: false
      };
    }

    const tile = Number.isFinite(Number(tileSizePx)) && Number(tileSizePx) >= 32 ? Math.round(Number(tileSizePx)) : 120;
    const rowsAscii = [];
    const entities = {
      inicio: null,
      salida: null,
      cristales: [],
      drones: [],
      muros: []
    };

    for (let r = 0; r < LEVEL_ROWS; r += 1) {
      let rowStr = "";
      for (let c = 0; c < LEVEL_COLS; c += 1) {
        const raw = String(rawCells[r * LEVEL_COLS + c] || "vacio").trim().toLowerCase();
        const kind = VALID_CELL_TYPES.has(raw) ? raw : "vacio";
        rowStr += SKETCH_GLYPHS[kind];
        const pos = { col: c, fila: r, x: Math.round(c * tile + tile / 2), y: Math.round(r * tile + tile / 2) };
        if (kind === "inicio") entities.inicio = pos;
        else if (kind === "salida") entities.salida = pos;
        else if (kind === "cristal") entities.cristales.push(pos);
        else if (kind === "dron") entities.drones.push(pos);
        else if (kind === "muro") entities.muros.push(pos);
      }
      rowsAscii.push(rowStr);
    }

    const ascii = rowsAscii.join("\n");
    const payload = {
      grid: { cols: LEVEL_COLS, rows: LEVEL_ROWS, tile_px: tile },
      validado_bfs: evalResult.status === "valido",
      leyenda: { P: "inicio", E: "salida", C: "cristal", D: "dron", "#": "muro", ".": "vacio" },
      ascii: rowsAscii,
      entidades: entities
    };

    return {
      status: evalResult.status,
      title: evalResult.status === "valido"
        ? "Boceto ASCII + JSON listo para IA"
        : "Boceto exportado con advertencias de diseño",
      message: evalResult.status === "valido"
        ? "Pega este bloque en el Prompt CRTT+L #3 (Paso 2) para generar los bloques StaticBody2D sin inventar rutas."
        : `${evalResult.message} Corrige esos puntos antes de pasarlo a Godot.`,
      ascii,
      json: JSON.stringify(payload, null, 2),
      validForEngine: evalResult.status === "valido"
    };
  }

  /* =========================================================
     M6: Cadena visual de colisión y señales en Godot 4
     ========================================================= */
  const SIGNAL_CHAIN = [
    { id: "cristal", label: "Cristal (Area2D)", x: 34, y: 42, w: 120, h: 64 },
    { id: "nivel_base", label: "nivel_base (Node2D)", x: 184, y: 42, w: 126, h: 64 },
    { id: "estadojuego", label: "EstadoJuego (Autoload)", x: 340, y: 42, w: 132, h: 64 },
    { id: "hud", label: "HUD (CanvasLayer)", x: 500, y: 42, w: 96, h: 64 }
  ];

  const SIGNAL_LINKS = [
    { from: "cristal", to: "nivel_base", signal: "recolectado(valor)" },
    { from: "nivel_base", to: "estadojuego", signal: "sumar_cristal(1)" },
    { from: "estadojuego", to: "hud", signal: "estado_actualizado" }
  ];

  function normalizeSignalNodeId(raw) {
    return String(raw || "")
      .trim()
      .toLowerCase()
      .replace(/[\s-]+/g, "_");
  }

  function computeSignalFlowStep(activeNode) {
    if (activeNode === "reset") {
      return computeSignalFlowStep("cristal");
    }
    const raw = normalizeSignalNodeId(activeNode);
    if (!raw) {
      return {
        status: "vacio",
        activeNode: "",
        activeIndex: -1,
        title: "Selecciona un nodo del flujo de señales",
        message: "Elige Cristal, nivel_base, EstadoJuego o HUD para inspeccionar cómo viaja la señal sin acoplar escenas.",
        collisionBox: {
          playerBox: { x: 26, y: 126, w: 46, h: 42 },
          crystalBox: { x: 94, y: 126, w: 42, h: 42 },
          overlapping: false
        },
        nodes: SIGNAL_CHAIN.map((n) => ({ ...n, active: false, passed: false })),
        links: SIGNAL_LINKS.map((l) => ({ ...l, active: false }))
      };
    }

    const mapped = raw === "estado_juego" ? "estadojuego" : raw;
    const activeIndex = SIGNAL_CHAIN.findIndex((n) => n.id === mapped);
    if (activeIndex < 0) {
      return {
        status: "invalido",
        activeNode: raw,
        activeIndex: -1,
        title: "Nodo desconocido en la cadena",
        message: `El nodo '${raw}' no pertenece a la ruta Cristal -> nivel_base -> EstadoJuego -> HUD.`,
        collisionBox: {
          playerBox: { x: 26, y: 126, w: 46, h: 42 },
          crystalBox: { x: 94, y: 126, w: 42, h: 42 },
          overlapping: false
        },
        nodes: SIGNAL_CHAIN.map((n) => ({ ...n, active: false, passed: false })),
        links: SIGNAL_LINKS.map((l) => ({ ...l, active: false }))
      };
    }

    const stepMessages = [
      "Paso 1: El jugador entra en el Area2D del Cristal (body_entered) y emite recolectado(1).",
      "Paso 2: nivel_base recibe la señal recolectado sin depender del HUD y llama a EstadoJuego.sumar_cristal(1).",
      "Paso 3: EstadoJuego actualiza el estado global y emite estado_actualizado(cristales, vidas).",
      "Paso 4: El HUD (CanvasLayer) escucha estado_actualizado y actualiza las etiquetas en pantalla."
    ];

    return {
      status: "valido",
      activeNode: SIGNAL_CHAIN[activeIndex].id,
      activeIndex,
      title: `Flujo activo en ${SIGNAL_CHAIN[activeIndex].label}`,
      message: stepMessages[activeIndex],
      collisionBox: {
        playerBox: { x: 52, y: 126, w: 46, h: 42 },
        crystalBox: { x: 84, y: 126, w: 42, h: 42 },
        overlapping: true
      },
      nodes: SIGNAL_CHAIN.map((n, idx) => ({
        ...n,
        active: idx === activeIndex,
        passed: idx <= activeIndex
      })),
      links: SIGNAL_LINKS.map((l, idx) => ({
        ...l,
        active: idx < activeIndex || (activeIndex === 0 && idx === 0)
      }))
    };
  }

  /* =========================================================
     M7: Arena visual de Game Feel (cámara, parpadeo, balance)
     ========================================================= */
  function createFeelArenaState(config) {
    const cfg = config && typeof config === "object" ? config : {};
    const playerSpeed = Number(cfg.playerSpeed) > 0 ? Number(cfg.playerSpeed) : 210;
    const droneSpeed = Number(cfg.droneSpeed) >= 0 ? Number(cfg.droneSpeed) : 135;
    const invulnSeconds = Number(cfg.invulnSeconds) >= 0 ? Number(cfg.invulnSeconds) : 1.1;

    return {
      width: 620,
      height: 200,
      elapsed: 0,
      player: {
        x: 110,
        y: 108,
        dir: 1,
        radius: 14,
        invuln: 0,
        blinkVisible: true,
        hits: 0
      },
      drone: {
        x: 420,
        y: 108,
        radius: 14
      },
      camera: {
        x: 110,
        y: 108,
        lagDistance: 0
      },
      fairBalance: playerSpeed > droneSpeed && invulnSeconds > 0,
      status: playerSpeed > droneSpeed && invulnSeconds > 0 ? "valido" : "invalido",
      message:
        playerSpeed > droneSpeed && invulnSeconds > 0
          ? "Balance justo: cámara con suavizado y ventaja de escape."
          : "Desbalance: el dron alcanza al jugador o falta invulnerabilidad."
    };
  }

  function stepFeelArena(state, config, dt) {
    if (!state || typeof state !== "object" || !state.player || !state.drone || !state.camera) {
      return null;
    }
    const delta = Number(dt);
    if (!Number.isFinite(delta) || delta <= 0) {
      return state;
    }
    const safeDt = Math.min(delta, 0.2);
    const cfg = config && typeof config === "object" ? config : {};
    const playerSpeed = Number(cfg.playerSpeed);
    const droneSpeed = Number(cfg.droneSpeed);
    const invulnSeconds = Number(cfg.invulnSeconds);
    const smoothing = cfg.cameraSmoothing !== undefined ? Number(cfg.cameraSmoothing) : 6;

    const pSpd = Number.isFinite(playerSpeed) && playerSpeed > 0 ? playerSpeed : 210;
    const dSpd = Number.isFinite(droneSpeed) && droneSpeed >= 0 ? droneSpeed : 135;
    const invDuration = Number.isFinite(invulnSeconds) && invulnSeconds >= 0 ? invulnSeconds : 1.1;
    const smoothRate = Number.isFinite(smoothing) && smoothing >= 0 ? smoothing : 6;

    state.elapsed = round2(state.elapsed + safeDt);

    // Jugador recorre el corredor entre x=60 y x=560
    state.player.x += state.player.dir * pSpd * safeDt;
    if (state.player.x >= 560) {
      state.player.x = 560;
      state.player.dir = -1;
    } else if (state.player.x <= 60) {
      state.player.x = 60;
      state.player.dir = 1;
    }

    // Dron persigue horizontalmente al jugador
    const diff = state.player.x - state.drone.x;
    if (Math.abs(diff) > 1) {
      const step = Math.min(Math.abs(diff), dSpd * safeDt);
      state.drone.x += Math.sign(diff) * step;
    }

    // Colisión e invulnerabilidad
    if (state.player.invuln > 0) {
      state.player.invuln = Math.max(0, round2(state.player.invuln - safeDt));
    }
    const dist = Math.abs(state.player.x - state.drone.x);
    if (dist <= state.player.radius + state.drone.radius && state.player.invuln <= 0) {
      state.player.hits += 1;
      state.player.invuln = invDuration;
    }
    state.player.blinkVisible = state.player.invuln > 0 ? Math.floor(state.player.invuln * 14) % 2 === 0 : true;

    // Suavizado de cámara (Camera2D position_smoothing_enabled)
    if (smoothRate > 0) {
      const factor = clamp(smoothRate * safeDt, 0, 1);
      state.camera.x += (state.player.x - state.camera.x) * factor;
    } else {
      state.camera.x = state.player.x;
    }
    state.camera.lagDistance = round2(Math.abs(state.player.x - state.camera.x));

    state.fairBalance = pSpd > dSpd && invDuration > 0;
    state.status = state.fairBalance ? "valido" : "invalido";
    state.message = state.fairBalance
      ? `Ventaja +${Math.round(pSpd - dSpd)} px/s · Desfase suave de cámara: ${state.camera.lagDistance} px.`
      : "Alerta de balance: el dron iguala o supera al jugador o la invulnerabilidad es 0 s.";

    return state;
  }

  /* =========================================================
     M8: Proyección SpringArm3D vs cámara fija
     ========================================================= */
  function computeSpringArmProjection(angleDeg, wallDistance, maxLength) {
    if (angleDeg === "reset") {
      return computeSpringArmProjection(28, 3.0, 5.0);
    }
    if (
      angleDeg === null ||
      angleDeg === undefined ||
      angleDeg === "" ||
      wallDistance === null ||
      wallDistance === undefined ||
      wallDistance === "" ||
      maxLength === null ||
      maxLength === undefined ||
      maxLength === ""
    ) {
      return {
        status: "vacio",
        title: "Faltan medidas del brazo de cámara",
        message: "Define ángulo de cámara, distancia al muro y longitud máxima del SpringArm3D.",
        springLength: 0,
        fixedLength: 0,
        hitDistance: 0,
        springShortened: false,
        fixedClipped: false,
        penetration: 0,
        springPos: { x: 0, y: 0 },
        fixedPos: { x: 0, y: 0 }
      };
    }

    const angle = Number(angleDeg);
    const wallDist = Number(wallDistance);
    const maxLen = Number(maxLength);

    if (
      !Number.isFinite(angle) ||
      !Number.isFinite(wallDist) ||
      !Number.isFinite(maxLen) ||
      angle < 0 ||
      angle > 80 ||
      wallDist <= 0 ||
      maxLen <= 0
    ) {
      return {
        status: "invalido",
        title: "Parámetros geométricos fuera de rango",
        message: "Usa ángulo entre 0° y 80°, distancia al muro positiva y longitud del brazo mayor que cero.",
        springLength: 0,
        fixedLength: 0,
        hitDistance: 0,
        springShortened: false,
        fixedClipped: false,
        penetration: 0,
        springPos: { x: 0, y: 0 },
        fixedPos: { x: 0, y: 0 }
      };
    }

    const rad = (angle * Math.PI) / 180;
    const cosA = Math.max(0.15, Math.cos(rad));
    const sinA = Math.sin(rad);
    const hitDistance = round2(wallDist / cosA);
    const margin = 0.25;
    const springLength = round2(
      hitDistance < maxLen ? Math.max(0.35, hitDistance - margin) : maxLen
    );
    const fixedLength = round2(maxLen);
    const springShortened = hitDistance < maxLen;
    const fixedClipped = hitDistance < maxLen;
    const penetration = fixedClipped ? round2(maxLen - hitDistance) : 0;

    return {
      status: "valido",
      angleDeg: angle,
      wallDistance: wallDist,
      maxLength: maxLen,
      hitDistance,
      springLength,
      fixedLength,
      springShortened,
      fixedClipped,
      penetration,
      springPos: {
        x: round2(-cosA * springLength),
        y: round2(sinA * springLength)
      },
      fixedPos: {
        x: round2(-cosA * fixedLength),
        y: round2(sinA * fixedLength)
      },
      title: springShortened
        ? "SpringArm3D encogido para evitar traspasar el muro"
        : "Brazo extendido a longitud completa sin obstrucción",
      message: springShortened
        ? `La cámara fija atraviesa ${penetration} m detrás del muro; SpringArm3D se recorta a ${springLength} m.`
        : `Sin colisión cercana: ambas cámaras operan a ${springLength} m.`
    };
  }

  /* =========================================================
     M11: Tablero táctico RayCast2D + ruta BFS/A*
     ========================================================= */
  function createAiGridState() {
    const walls = [
      { x: 4, y: 0 },
      { x: 4, y: 1 },
      { x: 4, y: 2 },
      { x: 4, y: 3 },
      { x: 6, y: 3 },
      { x: 6, y: 4 }
    ];
    return {
      cols: 10,
      rows: 6,
      walls,
      drone: { x: 1, y: 1 },
      player: { x: 8, y: 2 }
    };
  }

  function isInsideGrid(pt, cols, rows) {
    return (
      pt &&
      typeof pt === "object" &&
      Number.isInteger(pt.x) &&
      Number.isInteger(pt.y) &&
      pt.x >= 0 &&
      pt.x < cols &&
      pt.y >= 0 &&
      pt.y < rows
    );
  }

  function computeAiTacticalPath(grid, drone, player) {
    if (grid === "reset") {
      const def = createAiGridState();
      return computeAiTacticalPath(def, def.drone, def.player);
    }

    if (!grid || typeof grid !== "object" || !Number.isInteger(grid.cols) || !Number.isInteger(grid.rows) || !drone || !player) {
      return {
        status: "vacio",
        hasLineOfSight: false,
        blockedAt: null,
        rayPoints: [],
        path: [],
        pathSteps: 0,
        aiState: "SIN_DATOS",
        message: "Faltan coordenadas de cuadrícula, dron o jugador."
      };
    }

    const cols = grid.cols;
    const rows = grid.rows;
    if (!isInsideGrid(drone, cols, rows) || !isInsideGrid(player, cols, rows)) {
      return {
        status: "invalido",
        hasLineOfSight: false,
        blockedAt: null,
        rayPoints: [],
        path: [],
        pathSteps: 0,
        aiState: "FUERA_DE_RANGO",
        message: "El dron o el jugador están fuera de los límites del tablero."
      };
    }

    const wallSet = new Set(
      (Array.isArray(grid.walls) ? grid.walls : []).map((w) => `${w.x},${w.y}`)
    );

    if (wallSet.has(`${drone.x},${drone.y}`) || wallSet.has(`${player.x},${player.y}`)) {
      return {
        status: "invalido",
        hasLineOfSight: false,
        blockedAt: null,
        rayPoints: [],
        path: [],
        pathSteps: 0,
        aiState: "COLISION_EN_MURO",
        message: "Ni el dron ni el jugador pueden ubicarse sobre una celda de muro."
      };
    }

    // RayCast discreto sobre la línea entre dron y jugador
    const steps = Math.max(Math.abs(player.x - drone.x), Math.abs(player.y - drone.y)) * 3;
    const rayPoints = [];
    let blockedAt = null;
    const seenRay = new Set();

    for (let s = 0; s <= Math.max(1, steps); s += 1) {
      const t = steps === 0 ? 0 : s / steps;
      const rx = Math.round(drone.x + (player.x - drone.x) * t);
      const ry = Math.round(drone.y + (player.y - drone.y) * t);
      const key = `${rx},${ry}`;
      if (!seenRay.has(key)) {
        seenRay.add(key);
        rayPoints.push({ x: rx, y: ry });
      }
      if (wallSet.has(key)) {
        blockedAt = { x: rx, y: ry };
        break;
      }
    }

    const hasLineOfSight = blockedAt === null;

    // Búsqueda BFS/A* con heurística Manhattan
    const startKey = `${drone.x},${drone.y}`;
    const goalKey = `${player.x},${player.y}`;
    const open = [{ x: drone.x, y: drone.y, g: 0, f: Math.abs(player.x - drone.x) + Math.abs(player.y - drone.y) }];
    const gScore = new Map([[startKey, 0]]);
    const parent = new Map();
    const closed = new Set();
    let path = [];

    const dirs = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1]
    ];

    while (open.length > 0) {
      open.sort((a, b) => a.f - b.f || a.g - b.g);
      const curr = open.shift();
      const currKey = `${curr.x},${curr.y}`;
      if (currKey === goalKey) {
        let traceKey = goalKey;
        let tracePt = { x: player.x, y: player.y };
        while (tracePt) {
          path.unshift(tracePt);
          tracePt = parent.get(traceKey);
          traceKey = tracePt ? `${tracePt.x},${tracePt.y}` : "";
        }
        break;
      }
      closed.add(currKey);

      for (const [dx, dy] of dirs) {
        const nx = curr.x + dx;
        const ny = curr.y + dy;
        const nKey = `${nx},${ny}`;
        if (nx < 0 || nx >= cols || ny < 0 || ny >= rows || wallSet.has(nKey) || closed.has(nKey)) {
          continue;
        }
        const tentativeG = curr.g + 1;
        if (!gScore.has(nKey) || tentativeG < gScore.get(nKey)) {
          parent.set(nKey, { x: curr.x, y: curr.y });
          gScore.set(nKey, tentativeG);
          const h = Math.abs(player.x - nx) + Math.abs(player.y - ny);
          open.push({ x: nx, y: ny, g: tentativeG, f: tentativeG + h });
        }
      }
    }

    const reachable = path.length > 0;
    const aiState = !reachable
      ? "BLOQUEADO"
      : hasLineOfSight
        ? "PERSECUCION_DIRECTA"
        : "NAVEGACION_A_ESTRELLA";

    return {
      status: reachable ? "valido" : "invalido",
      hasLineOfSight,
      blockedAt,
      rayPoints,
      path,
      pathSteps: reachable ? path.length - 1 : 0,
      aiState,
      message: !reachable
        ? "Sin ruta navegable: los muros aíslan completamente al jugador."
        : hasLineOfSight
          ? `RayCast2D despejado y ruta en ${path.length - 1} pasos: el dron persigue con visión directa.`
          : `RayCast2D bloqueado en (${blockedAt.x}, ${blockedAt.y}): NavigationAgent2D rodea el muro en ${path.length - 1} pasos.`
    };
  }

  /* =========================================================
     M1 Extra: Explorador de Coordenadas 2D y Vectores
     ========================================================= */
  function computeVectorExploration(dx, dy, speedPxPerSec, normalize) {
    const rawX = Number(dx) || 0;
    const rawY = Number(dy) || 0;
    const speed = Number(speedPxPerSec) > 0 ? Number(speedPxPerSec) : 210;
    const rawLen = Math.hypot(rawX, rawY);
    if (rawLen === 0) {
      return {
        status: "vacio",
        rawX: 0,
        rawY: 0,
        rawLen: 0,
        dirX: 0,
        dirY: 0,
        effectiveSpeed: 0,
        vx: 0,
        vy: 0,
        title: "Personaje en reposo",
        message: "Vector (0, 0): sin teclas presionadas, velocity es cero."
      };
    }
    const useNorm = normalize !== false;
    const dirX = useNorm ? rawX / rawLen : rawX;
    const dirY = useNorm ? rawY / rawLen : rawY;
    const effectiveSpeed = Math.round(Math.hypot(dirX * speed, dirY * speed));
    const isDiagonalBoost = !useNorm && rawLen > 1.05;
    return {
      status: isDiagonalBoost ? "invalido" : "valido",
      rawX,
      rawY,
      rawLen: Number(rawLen.toFixed(2)),
      dirX: Number(dirX.toFixed(2)),
      dirY: Number(dirY.toFixed(2)),
      effectiveSpeed,
      vx: Math.round(dirX * speed),
      vy: Math.round(dirY * speed),
      title: isDiagonalBoost
        ? "Error diagonal sin normalizar (1.41x más rápido)"
        : "Vector normalizado justo con Input.get_vector()",
      message: isDiagonalBoost
        ? `Sin normalizar (${rawX}, ${rawY}) mide ${rawLen.toFixed(2)} y dispara la rapidez a ${effectiveSpeed} px/s.`
        : `Dirección (${dirX.toFixed(2)}, ${dirY.toFixed(2)}) mantiene rapidez exacta de ${effectiveSpeed} px/s.`
    };
  }

  /* =========================================================
     M6 Extra: Capas y Máscaras de Colisión en Godot 4
     ========================================================= */
  const COLLISION_LAYERS = [
    { bit: 1, name: "Muros (Capa 1)" },
    { bit: 2, name: "Jugador (Capa 2)" },
    { bit: 4, name: "Cristales (Capa 3)" },
    { bit: 8, name: "Enemigos (Capa 4)" },
    { bit: 16, name: "Baliza (Capa 5)" }
  ];

  function evaluateCollisionLayers(actorMask, targetLayer) {
    const mask = Number(actorMask) || 0;
    const target = Number(targetLayer) || 0;
    if (mask <= 0 || target <= 0) {
      return {
        status: "vacio",
        collides: false,
        title: "Máscara vacía",
        message: "Activa al menos una capa en collision_mask para detectar colisiones."
      };
    }
    const collides = (mask & target) !== 0;
    const targetInfo = COLLISION_LAYERS.find((l) => l.bit === target);
    const targetName = targetInfo ? targetInfo.name : `Capa ${target}`;
    return {
      status: collides ? "valido" : "invalido",
      collides,
      title: collides ? `Colisión / Detección ACTIVA con ${targetName}` : `Ignora completamente a ${targetName}`,
      message: collides
        ? `La máscara (${mask}) incluye el bit ${target} de ${targetName}: move_and_slide o body_entered responden.`
        : `La máscara (${mask}) NO incluye el bit ${target} de ${targetName}: los cuerpos pasan de largo sin disparar señal.`
    };
  }

  return {
    LEVEL_COLS,
    LEVEL_ROWS,
    COLLISION_LAYERS,
    createDeltaVisualState,
    stepDeltaVisualState,
    createLevelGridState,
    evaluateLevelGrid,
    exportLevelGridSketch,
    computeSignalFlowStep,
    createFeelArenaState,
    stepFeelArena,
    computeSpringArmProjection,
    createAiGridState,
    computeAiTacticalPath,
    computeVectorExploration,
    evaluateCollisionLayers
  };
});
