(function (globalScope, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    globalScope.SimulatorsScale = api;
  }
})(typeof window !== "undefined" ? window : globalThis, function () {
  function evaluateDebugBalanceLab(input, mode) {
    if (mode === "reset") {
      return {
        status: "reset",
        title: "Simulador de balanceo y depuración reiniciado",
        message: "Ajusta velocidades e invulnerabilidad y analiza mensajes reales de la consola de Godot 4.",
        extra: ""
      };
    }

    const data = input && typeof input === "object" ? input : {};
    const playerSpeed = Number(data.playerSpeed);
    const droneSpeed = Number(data.droneSpeed);
    const playerLives = Number(data.playerLives);
    const invulnSeconds = Number(data.invulnSeconds);
    const errorSnippet = String(data.errorSnippet || "").trim();

    if (!data.playerSpeed || !data.droneSpeed || !data.playerLives) {
      return {
        status: "vacio",
        title: "Faltan parámetros de balanceo",
        message: "Ingresa velocidad del jugador, velocidad del dron y vidas iniciales para analizar la jugabilidad.",
        extra: ""
      };
    }

    const diagnostics = [];
    if (droneSpeed >= playerSpeed) {
      diagnostics.push("el dron alcanza o supera al jugador, volviendo imposible escapar");
    }
    if (invulnSeconds <= 0) {
      diagnostics.push("sin tiempo de invulnerabilidad, un roce quita todas las vidas en 0,1 s");
    }
    if (playerLives < 1 || playerLives > 10) {
      diagnostics.push("vidas iniciales fuera de rango razonable (1 a 10)");
    }
    if (/move_and_slide\(.+\)/i.test(errorSnippet) || /nonexistent function/i.test(errorSnippet)) {
      diagnostics.push("error de consola indica llamada de Godot 3 o nodo raíz que no hereda de CharacterBody2D");
    }

    if (diagnostics.length > 0) {
      const repairPrompt = [
        "Contexto: Al probar Centinela del Faro en Godot 4.7 detecté estos problemas en jugador.gd y dron_patrulla.gd.",
        "Rol: Actúa como ingeniero de jugabilidad y depuración en Godot 4.",
        `Tarea: Corrige ${diagnostics.join(" y ")} manteniendo movimiento fluido en 8 direcciones.`,
        "Tono: Directo y en español de Colombia (es-CO).",
        "Límites: Entrega únicamente el fragmento corregido sin cambiar otros scripts del proyecto."
      ].join("\n");
      return {
        status: "invalido",
        title: "Desbalance o error de consola detectado",
        message: `Hallazgos: ${diagnostics.join("; ")}.`,
        extra: repairPrompt
      };
    }

    const margin = Math.round(((playerSpeed - droneSpeed) / playerSpeed) * 100);
    return {
      status: "valido",
      title: "Balance justo y libre de errores críticos",
      message: `La guardiana conserva ${margin} % de ventaja en velocidad frente al dron y cuenta con ${invulnSeconds} s de invulnerabilidad tras cada golpe.`,
      extra: "Estado recomendado para playtesting: el jugador siente tensión al ser perseguido pero siempre tiene margen de reacción."
    };
  }

  // Presupuesto de fotograma por plataforma objetivo. A 60 FPS el motor dispone
  // de 16,7 ms por cuadro para TODO: geometría, luces, lógica y físicas.
  // Los coeficientes enseñan el orden de magnitud; la cifra real de cada equipo
  // solo la da el perfilador de Godot. Las draw calls y los materiales unicos
  // suelen pesar mas que el conteo de triangulos, y por eso aqui tambien se miden.
  const PLATFORM_BUDGETS = {
    pc: {
      label: "PC de escritorio con tarjeta gráfica dedicada",
      fps: 60,
      maxPolyK: 500,
      maxDrawCalls: 2000,
      maxShadowLights: 4,
      maxMaterials: 120,
      msPerPolyK: 0.006,
      msPerDrawCall: 0.0015
    },
    laptop: {
      label: "Portátil estándar sin tarjeta gráfica dedicada",
      fps: 60,
      maxPolyK: 150,
      maxDrawCalls: 800,
      maxShadowLights: 2,
      maxMaterials: 60,
      msPerPolyK: 0.02,
      msPerDrawCall: 0.004
    },
    web: {
      label: "Navegador web (HTML5 + WebAssembly)",
      fps: 60,
      maxPolyK: 80,
      maxDrawCalls: 400,
      maxShadowLights: 1,
      maxMaterials: 40,
      msPerPolyK: 0.04,
      msPerDrawCall: 0.009
    }
  };

  const NODE_MAPPING_3D = [
    "CharacterBody2D -> CharacterBody3D",
    "Sprite2D -> MeshInstance3D (.glb)",
    "CollisionShape2D -> CollisionShape3D",
    "Area2D -> Area3D",
    "Camera2D -> SpringArm3D + Camera3D",
    "AnimatedSprite2D -> AnimationPlayer del .glb + AnimationTree",
    "NavigationAgent2D -> NavigationAgent3D sobre NavigationRegion3D"
  ];

  function round1(value) {
    return Math.round(value * 10) / 10;
  }

  function frameBudgetMs(fps) {
    return round1(1000 / fps);
  }

  // En espanol de Colombia el separador decimal es la coma: 16,7 ms, no 16.7 ms.
  function conComa(valor) {
    return String(valor).replace(".", ",");
  }

  // Reparto estimado del fotograma. La clave es que cada luz con sombra obliga
  // a dibujar la escena otra vez para construir su mapa de sombras: con dos
  // luces, el motor recorre la geometria tres veces (1 pase base + 2 de sombra).
  // Por eso las sombras son lo primero que se recorta cuando falta rendimiento.
  function estimateFrameCost(budget, polyCountK, drawCalls, shadowLights) {
    const passes = 1 + shadowLights;
    const geometry = polyCountK * budget.msPerPolyK * passes;
    const calls = drawCalls * budget.msPerDrawCall * passes;
    const total = geometry + calls;
    const available = frameBudgetMs(budget.fps);
    return {
      passes,
      geometry: round1(geometry),
      calls: round1(calls),
      total: round1(total),
      available,
      headroom: round1(available - total),
      usedPercent: Math.round((total / available) * 100)
    };
  }

  function formatBudgetReport(budget, polyCountK, drawCalls, shadowLights, materials, cost) {
    return [
      "Plataforma objetivo: " + budget.label,
      "Presupuesto por fotograma a " + budget.fps + " FPS: " + conComa(cost.available) + " ms",
      "",
      "  Pases de render: 1 base + " + shadowLights + " de sombra = " + cost.passes,
      "  Geometría    " + polyCountK + "k triángulos x " + cost.passes + " pases -> " + conComa(cost.geometry) + " ms",
      "  Dibujo       " + drawCalls + " llamadas x " + cost.passes + " pases -> " + conComa(cost.calls) + " ms",
      "  Materiales   " + materials + " únicos (cada uno rompe el agrupamiento de dibujo)",
      "  ---------------------------------------------",
      "  Contenido 3D estimado: " + conComa(cost.total) + " ms (" + cost.usedPercent + " % del presupuesto)",
      "  Margen libre para lógica y físicas: " + conComa(cost.headroom) + " ms",
      "",
      "Equivalencias aplicadas:"
    ]
      .concat(NODE_MAPPING_3D.map(function (line) { return "  " + line; }))
      .concat([
        "",
        "Esta es una estimación para dimensionar la escena. Confirma siempre con",
        "el perfilador de Godot y los monitores de rendimiento en el equipo real."
      ])
      .join("\n");
  }

  // Un campo que el formulario trae en blanco significa "falta por definir".
  // Un campo ausente en la llamada usa el valor por omision del curso.
  function readOptionalNumber(raw, fallback) {
    if (raw === undefined) return { blank: false, value: fallback };
    if (raw === null || raw === "") return { blank: true, value: 0 };
    return { blank: false, value: Number(raw) };
  }

  function evaluate2dTo3dLab(input, mode) {
    if (mode === "reset") {
      return {
        status: "reset",
        title: "Traductor 2D -> 3D reiniciado",
        message: "Elige plataforma objetivo, formato del modelo y presupuesto de triángulos, llamadas de dibujo, materiales y luces.",
        extra: ""
      };
    }

    const data = input && typeof input === "object" ? input : {};
    const modelFormat = String(data.modelFormat || "").trim().toLowerCase();
    const platformKey = String(data.targetPlatform || "laptop").trim().toLowerCase();
    const polyCountK = Number(data.polyCountK);
    const dynamicLights = Number(data.dynamicLights);
    const drawCallsField = readOptionalNumber(data.drawCalls, 300);
    const materialsField = readOptionalNumber(data.uniqueMaterials, 12);

    if (
      !modelFormat ||
      !data.polyCountK ||
      data.dynamicLights === "" ||
      data.dynamicLights === undefined ||
      drawCallsField.blank ||
      materialsField.blank
    ) {
      return {
        status: "vacio",
        title: "Falta configurar el presupuesto 3D",
        message: "Define formato de exportación, plataforma objetivo, triángulos, llamadas de dibujo, materiales únicos y luces con sombra.",
        extra: ""
      };
    }

    const budget = PLATFORM_BUDGETS[platformKey];
    if (!budget) {
      return {
        status: "invalido",
        title: "Plataforma objetivo desconocida",
        message: "Elige una plataforma válida: pc, laptop o web. El presupuesto gráfico depende de dónde va a correr el juego.",
        extra: ""
      };
    }

    const drawCalls = drawCallsField.value;
    const uniqueMaterials = materialsField.value;
    const issues = [];

    if (modelFormat !== "glb") {
      issues.push("exporta en glTF 2.0 (.glb) en vez de .blend crudo o formatos cerrados");
    }
    if (!Number.isFinite(polyCountK) || polyCountK <= 0 || polyCountK > budget.maxPolyK) {
      issues.push("mantén los triángulos entre 1k y " + budget.maxPolyK + "k para " + budget.label);
    }
    if (!Number.isFinite(dynamicLights) || dynamicLights < 1 || dynamicLights > budget.maxShadowLights) {
      issues.push("usa entre 1 y " + budget.maxShadowLights + " luz(ces) con sombra en esta plataforma");
    }
    if (!Number.isFinite(drawCalls) || drawCalls <= 0 || drawCalls > budget.maxDrawCalls) {
      issues.push("baja las llamadas de dibujo a " + budget.maxDrawCalls + " o menos uniendo mallas y reutilizando materiales");
    }
    if (!Number.isFinite(uniqueMaterials) || uniqueMaterials <= 0 || uniqueMaterials > budget.maxMaterials) {
      issues.push("reduce los materiales únicos a " + budget.maxMaterials + " o menos agrupándolos en un atlas");
    }

    if (issues.length > 0) {
      return {
        status: "invalido",
        title: "Presupuesto o formato 3D riesgoso",
        message: "Ajusta antes de importar: " + issues.join("; ") + ".",
        extra: ""
      };
    }

    const cost = estimateFrameCost(budget, polyCountK, drawCalls, dynamicLights);
    if (cost.headroom <= 0) {
      return {
        status: "invalido",
        title: "La escena agota el fotograma completo",
        message: "El contenido 3D ya consume " + conComa(cost.total) + " ms de los " + conComa(cost.available) + " ms disponibles: no queda margen para lógica ni físicas. Perfila y recorta.",
        extra: formatBudgetReport(budget, polyCountK, drawCalls, dynamicLights, uniqueMaterials, cost)
      };
    }

    return {
      status: "valido",
      title: "Escena 3D dentro del presupuesto (" + cost.usedPercent + " % del fotograma)",
      message: polyCountK + "k triángulos, " + drawCalls + " llamadas de dibujo y " + dynamicLights + " luz(ces) con sombra caben en " + budget.label + " dejando " + conComa(cost.headroom) + " ms libres.",
      extra: formatBudgetReport(budget, polyCountK, drawCalls, dynamicLights, uniqueMaterials, cost)
    };
  }

  function evaluateTransferPublishLab(input, mode) {
    if (mode === "reset") {
      return {
        status: "reset",
        title: "Generador de publicación y transferencia reiniciado",
        message: "Valida tu lista de salida y genera un prompt CRTT+L para llevar el molde base hacia otro motor o género.",
        extra: ""
      };
    }

    const data = input && typeof input === "object" ? input : {};
    const targetEngine = String(data.targetEngine || "").trim().toLowerCase();
    const targetGenre = String(data.targetGenre || "").trim().toLowerCase();

    if (!targetEngine || !targetGenre) {
      return {
        status: "vacio",
        title: "Elige motor y género destino",
        message: "Selecciona a qué motor y a qué género vas a adaptar la arquitectura de Centinela del Faro.",
        extra: ""
      };
    }

    const pending = [];
    if (!data.licensesOk) pending.push("revisar licencias de sprites y audio");
    if (!data.cleanExportTested) pending.push("probar el paquete exportado en carpeta limpia");
    if (!data.pauseRestartOk) pending.push("verificar botones de pausa, victoria y reinicio");

    if (pending.length > 0) {
      return {
        status: "invalido",
        title: "Faltan verificaciones antes de publicar",
        message: `No publiques todavía sin completar: ${pending.join(", ")}.`,
        extra: ""
      };
    }

    const prompt = [
      `Contexto: Ya completé el proyecto base Centinela del Faro en Godot 4 (EstadoJuego, jugador, enemigos FSM, HUD, audio y guardado JSON).`,
      `Rol: Actúa como arquitecto senior especialista en ${targetEngine.toUpperCase()}.`,
      `Tarea: Traduce esta arquitectura hacia un juego de género ${targetGenre} en ${targetEngine}, entregando el mapa de equivalencias de archivos y los primeros 3 micro-hitos.`,
      "Tono: Claro, estructurado y en español de Colombia (es-CO).",
      "Límites: No generes todo el juego en una sola respuesta; avanza hito por hito con criterios de prueba verificables."
    ].join("\n");

    return {
      status: "valido",
      title: `Listo para publicar y transferir a ${targetEngine.toUpperCase()} (${targetGenre})`,
      message: "Superaste la lista previa de lanzamiento y tienes el prompt CRTT+L listo para iniciar tu próximo juego propio.",
      extra: prompt
    };
  }

  function evaluateMultiplayerLab(input, mode) {
    if (mode === "reset") {
      return {
        status: "reset",
        title: "Validador multijugador reiniciado",
        message: "Configura autoridad de red, cantidad de jugadores y tasa de sincronización para validar tu arquitectura.",
        extra: ""
      };
    }

    const data = input && typeof input === "object" ? input : {};
    const authority = String(data.authority || "").trim().toLowerCase();
    const maxPlayers = Number(data.maxPlayers);
    const syncRateHz = Number(data.syncRateHz);

    if (!authority || !data.maxPlayers || !data.syncRateHz) {
      return {
        status: "vacio",
        title: "Falta definir la topología de red",
        message: "Elige quién tiene autoridad del estado, la cantidad de jugadores y los envíos por segundo (Hz).",
        extra: ""
      };
    }

    const issues = [];
    if (authority !== "servidor") {
      issues.push("si el cliente decide vidas o puntaje sin validar, cualquier jugador puede alterar su memoria y hacer trampa");
    }
    if (!Number.isFinite(maxPlayers) || maxPlayers < 2 || maxPlayers > 16) {
      issues.push("para sesiones cooperativas iniciales en Godot 4 (ENet) mantén entre 2 y 16 jugadores");
    }
    if (!Number.isFinite(syncRateHz) || syncRateHz < 10 || syncRateHz > 30) {
      issues.push("sincroniza posiciones entre 10 y 30 Hz con interpolación; valores mayores saturan ancho de banda");
    }
    if (!data.validateRpc) {
      issues.push("el servidor debe validar cada llamada @rpc (distancia, enfriamiento y existencia del cristal)");
    }

    if (issues.length > 0) {
      return {
        status: "invalido",
        title: "Arquitectura de red vulnerable o saturada",
        message: `Corrige antes de programar: ${issues.join("; ")}.`,
        extra: ""
      };
    }

    const prompt = [
      `Contexto: Quiero extender Centinela del Faro en Godot 4.7 a cooperativo local/LAN para ${maxPlayers} jugadores usando ENetMultiplayerPeer.`,
      "Rol: Actúa como ingeniero de redes y multijugador en Godot 4.",
      `Tarea: Diseña la escena lobby.tscn, el nodo MultiplayerSpawner y las llamadas @rpc con autoridad de servidor a ${syncRateHz} Hz e interpolación suave.`,
      "Tono: Didáctico, paso a paso y en español de Colombia (es-CO).",
      "Límites: Usa exclusivamente API multijugador de Godot 4 (no Godot 3) y valida toda recolección de cristales en el servidor."
    ].join("\n");

    return {
      status: "valido",
      title: `Topología servidor-autoritativa lista (${maxPlayers} jugadores a ${syncRateHz} Hz)`,
      message: "La autoridad queda en el anfitrión/servidor y la red se mantiene liviana con sincronización acotada.",
      extra: prompt
    };
  }

  function evaluateEnemyAiLab(input, mode) {
    if (mode === "reset") {
      return {
        status: "reset",
        title: "Laboratorio de IA táctica reiniciado",
        message: "Configura navegación, percepción y reacción para validar un enemigo desafiante pero justo.",
        extra: ""
      };
    }

    const data = input && typeof input === "object" ? input : {};
    const pathfinding = String(data.pathfinding || "").trim().toLowerCase();
    const visionRangePx = Number(data.visionRangePx);
    const alertDelaySec = Number(data.alertDelaySec);

    if (!pathfinding || !data.visionRangePx || data.alertDelaySec === "" || data.alertDelaySec === undefined) {
      return {
        status: "vacio",
        title: "Falta configurar los sensores del enemigo",
        message: "Selecciona estrategia de rutas, alcance de visión y tiempo de reacción antes de perseguir.",
        extra: ""
      };
    }

    const issues = [];
    if (pathfinding !== "navagent") {
      issues.push("sin NavigationAgent2D + NavigationRegion2D el dron queda atascado contra las esquinas de los muros");
    }
    if (!Number.isFinite(visionRangePx) || visionRangePx < 90 || visionRangePx > 320) {
      issues.push("mantén el radio de visión entre 90 px y 320 px para que el jugador pueda leer el peligro en pantalla");
    }
    if (!Number.isFinite(alertDelaySec) || alertDelaySec < 0.25 || alertDelaySec > 2.0) {
      issues.push("agrega una pausa de alerta (0,25 s a 2,0 s) antes de atacar para evitar golpes injustos sin aviso");
    }
    if (!data.useRaycast) {
      issues.push("activa RayCast2D para que el enemigo no detecte al jugador a través de paredes sólidas");
    }

    if (issues.length > 0) {
      return {
        status: "invalido",
        title: "Comportamiento de enemigo atascado o injusto",
        message: `Ajusta el diseño de IA: ${issues.join("; ")}.`,
        extra: ""
      };
    }

    const prompt = [
      "Contexto: En Centinela del Faro (Godot 4.7) quiero mejorar dron_patrulla.gd agregando NavigationAgent2D y RayCast2D.",
      "Rol: Actúa como especialista en inteligencia artificial para videojuegos en Godot 4.",
      `Tarea: Implementa una máquina de estados (PATRULLA, ALERTA, PERSECUCION, BUSQUEDA, RETORNO) con visión de ${visionRangePx} px, pausa de alerta de ${alertDelaySec} s y línea de visión real.`,
      "Tono: Claro y en español de Colombia (es-CO).",
      "Límites: Entrega código modular para Godot 4.7 sin bloquear el hilo principal y respetando NavigationServer2D."
    ].join("\n");

    return {
      status: "valido",
      title: `IA táctica balanceada (A* + RayCast2D, alerta ${alertDelaySec} s)`,
      message: "El dron rodea obstáculos con NavigationAgent2D, respeta los muros al mirar y avisa antes de perseguir.",
      extra: prompt
    };
  }

  return {
    PLATFORM_BUDGETS,
    conComa,
    frameBudgetMs,
    estimateFrameCost,
    evaluateDebugBalanceLab,
    evaluate2dTo3dLab,
    evaluateTransferPublishLab,
    evaluateMultiplayerLab,
    evaluateEnemyAiLab
  };
});
