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
        "Contexto: Al probar Centinela del Faro en Godot 4.3 detecté estos problemas en jugador.gd y dron_patrulla.gd.",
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

  function evaluate2dTo3dLab(input, mode) {
    if (mode === "reset") {
      return {
        status: "reset",
        title: "Traductor 2D → 3D reiniciado",
        message: "Selecciona formato de modelo 3D, presupuesto de triángulos y luces dinámicas para validar la evolución a 3D.",
        extra: ""
      };
    }

    const data = input && typeof input === "object" ? input : {};
    const modelFormat = String(data.modelFormat || "").trim().toLowerCase();
    const polyCountK = Number(data.polyCountK);
    const dynamicLights = Number(data.dynamicLights);

    if (!modelFormat || !data.polyCountK || data.dynamicLights === "" || data.dynamicLights === undefined) {
      return {
        status: "vacio",
        title: "Falta configurar el presupuesto 3D",
        message: "Define formato de exportación desde Blender, miles de triángulos por escena y cantidad de luces con sombra.",
        extra: ""
      };
    }

    const issues = [];
    if (modelFormat !== "glb") {
      issues.push("evita usar archivos .blend crudos o formatos cerrados; exporta en glTF 2.0 (.glb)");
    }
    if (!Number.isFinite(polyCountK) || polyCountK <= 0 || polyCountK > 150) {
      issues.push("mantén la primera escena 3D bajo 150 mil triángulos para fluidez en portátiles estándar");
    }
    if (!Number.isFinite(dynamicLights) || dynamicLights < 1 || dynamicLights > 6) {
      issues.push("limita las luces dinámicas con sombra entre 1 y 6 para evitar caídas de FPS");
    }

    if (issues.length > 0) {
      return {
        status: "invalido",
        title: "Presupuesto o formato 3D riesgoso",
        message: `Ajusta antes de importar: ${issues.join("; ")}.`,
        extra: ""
      };
    }

    const mapping = [
      "CharacterBody2D → CharacterBody3D",
      "Sprite2D → MeshInstance3D (.glb)",
      "CollisionShape2D → CollisionShape3D",
      "Area2D → Area3D",
      "Camera2D → SpringArm3D + Camera3D"
    ].join("\n");

    return {
      status: "valido",
      title: "Arquitectura 3D optimizada y portable (.glb)",
      message: `Escena lista con ${polyCountK}k triángulos y ${dynamicLights} luz(es) dinámica(s) usando formato abierto glTF 2.0.`,
      extra: mapping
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
      `Contexto: Quiero extender Centinela del Faro en Godot 4.3 a cooperativo local/LAN para ${maxPlayers} jugadores usando ENetMultiplayerPeer.`,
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
      "Contexto: En Centinela del Faro (Godot 4.3) quiero mejorar dron_patrulla.gd agregando NavigationAgent2D y RayCast2D.",
      "Rol: Actúa como especialista en inteligencia artificial para videojuegos en Godot 4.",
      `Tarea: Implementa una máquina de estados (PATRULLA, ALERTA, PERSECUCION, BUSQUEDA, RETORNO) con visión de ${visionRangePx} px, pausa de alerta de ${alertDelaySec} s y línea de visión real.`,
      "Tono: Claro y en español de Colombia (es-CO).",
      "Límites: Entrega código modular para Godot 4.3 sin bloquear el hilo principal y respetando NavigationServer2D."
    ].join("\n");

    return {
      status: "valido",
      title: `IA táctica balanceada (A* + RayCast2D, alerta ${alertDelaySec} s)`,
      message: "El dron rodea obstáculos con NavigationAgent2D, respeta los muros al mirar y avisa antes de perseguir.",
      extra: prompt
    };
  }

  return {
    evaluateDebugBalanceLab,
    evaluate2dTo3dLab,
    evaluateTransferPublishLab,
    evaluateMultiplayerLab,
    evaluateEnemyAiLab
  };
});
