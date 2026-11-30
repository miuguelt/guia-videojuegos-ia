(function (globalScope, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    globalScope.SimulatorsFoundation = api;
  }
})(typeof window !== "undefined" ? window : globalThis, function () {
  function evaluateGameLoopLab(input, mode) {
    if (mode === "reset") {
      return {
        status: "reset",
        title: "Simulador reiniciado",
        message: "Compara qué pasa si tu personaje avanza usando deltaTime frente a depender de los FPS del monitor.",
        extra: ""
      };
    }

    const data = input && typeof input === "object" ? input : {};
    const speedRaw = String(data.speedPxPerSec ?? "").trim();
    const speed = Number(speedRaw);
    if (!speedRaw || !Number.isFinite(speed) || speed <= 0) {
      return {
        status: "vacio",
        title: "Falta una velocidad válida",
        message: "Ingresa una velocidad positiva en píxeles por segundo (por ejemplo 210) para simular 2 segundos de recorrido.",
        extra: ""
      };
    }

    const useDelta = Boolean(data.useDeltaTime);
    const seconds = 2;
    if (!useDelta) {
      const perFrame = Math.round((speed / 60) * 100) / 100;
      const dist30 = Math.round(perFrame * 30 * seconds);
      const dist60 = Math.round(perFrame * 60 * seconds);
      const dist144 = Math.round(perFrame * 144 * seconds);
      return {
        status: "invalido",
        title: "Movimiento desincronizado entre pantallas (sin deltaTime)",
        message:
          "Al sumar pasos fijos por fotograma sin multiplicar por delta, quien juega a 144 Hz avanza casi cinco veces más rápido que quien juega a 30 FPS.",
        extra: `Recorrido en 2 s con ${perFrame} px/cuadro:\n- PC modesto (30 FPS): ${dist30} px\n- Estándar (60 FPS): ${dist60} px\n- Monitor gamer (144 FPS): ${dist144} px`
      };
    }

    const total = Math.round(speed * seconds);
    return {
      status: "valido",
      title: "Simulación consistente en cualquier monitor (con deltaTime)",
      message:
        "Al multiplicar velocidad por delta en _physics_process(delta), el jugador recorre exactamente la misma distancia en 2 segundos sin importar los FPS.",
      extra: `Recorrido garantizado en 2 s a ${speed} px/s:\n- 30 FPS: ${total} px\n- 60 FPS: ${total} px\n- 144 FPS: ${total} px`
    };
  }

  function evaluateEngineChooserLab(input, mode) {
    if (mode === "reset") {
      return {
        status: "reset",
        title: "Selector reiniciado",
        message: "Elige dimensión, preferencia de licencia, equipo disponible y estilo de trabajo para obtener recomendación y prompt CRTT+L.",
        extra: ""
      };
    }

    const data = input && typeof input === "object" ? input : {};
    const dimension = String(data.dimension || "").trim().toLowerCase();
    const licensePref = String(data.licensePref || "").trim().toLowerCase();
    const pcTier = String(data.pcTier || "").trim().toLowerCase();
    const aiWorkflow = String(data.aiWorkflow || "").trim().toLowerCase();

    if (!dimension || !licensePref || !pcTier || !aiWorkflow) {
      return {
        status: "vacio",
        title: "Completa los cuatro criterios",
        message: "Selecciona dimensión, tipo de licencia, capacidad del computador y flujo con IA para calcular tu recomendación.",
        extra: ""
      };
    }

    if (dimension === "web" && pcTier === "modesto" && licensePref === "privativo" && aiWorkflow === "visual") {
      return {
        status: "invalido",
        title: "Combinación con alta fricción o dependencia cerrada",
        message:
          "Un motor privativo visual de suscripción para web limita el trabajo directo con agentes de IA en texto plano. Considera Phaser 3 o Godot 4 (exportación HTML5).",
        extra: "Sugerencia de ajuste: cambia a licencia libre o flujo IDE con agente sobre archivos de texto plano."
      };
    }

    if (dimension === "3d" && pcTier === "modesto" && licensePref === "privativo") {
      return {
        status: "invalido",
        title: "Desajuste entre motor 3D pesado y equipo modesto",
        message:
          "Unreal Engine 5 o proyectos 3D complejos en Unity exigen GPU dedicada y más de 16 GB de RAM. En equipo modesto conviene empezar en 2D o 3D ligero con Godot 4 (GL Compatibility).",
        extra: "Alternativa viable: Godot 4 con renderizador GL Compatibility y modelos .glb de bajo poligonaje."
      };
    }

    let primary = "Godot Engine 4";
    let secondary = "Phaser 3 (TypeScript)";
    let reason = "Archivos .godot, .tscn y .gd en texto plano ideales para que la IA los lea, cree y corrija bajo licencia MIT.";

    if (dimension === "web") {
      primary = "Phaser 3 / Web (+ Three.js si pasas a 3D)";
      secondary = "Godot Engine 4 (exportación Web HTML5)";
      reason = "Aprovecha TypeScript/JavaScript nativo, cero descargas y máxima compatibilidad con agentes IA.";
    } else if (aiWorkflow === "visual") {
      primary = licensePref === "privativo" ? "GameMaker (GML Visual)" : "GDevelop";
      secondary = "Godot Engine 4";
      reason = "Permite armar reglas rápidas por eventos sin sintaxis inicial, aunque conviene pasar a texto plano al escalar.";
    } else if (dimension === "3d" && pcTier === "potente" && licensePref === "privativo") {
      primary = "Unreal Engine 5 (o Unity para multiplataforma)";
      secondary = "Godot Engine 4";
      reason = "En equipos potentes, Unreal destaca en 3D fotorrealista y Unity en catálogo comercial 3D/móvil.";
    } else if (licensePref === "privativo") {
      primary = dimension === "2d" ? "Unity o GameMaker" : "Unity";
      secondary = "Godot Engine 4";
      reason = "Unity domina C# en el mercado comercial; verifica siempre los umbrales de licencia antes de publicar.";
    }

    const promptText = [
      `Contexto: Vengo de desarrollo web/CRUD y quiero crear un juego ${dimension.toUpperCase()} en un equipo ${pcTier} con preferencia ${licensePref}.`,
      "Rol: Actúa como arquitecto técnico de videojuegos multiplataforma.",
      `Tarea: Evalúa ${primary} frente a ${secondary}, entrega un ADR breve con ventajas, riesgos y estructura inicial de carpetas.`,
      "Tono: Claro, concreto y en español de Colombia (es-CO).",
      "Límites: No inventes cifras vigentes de regalías comerciales; marca cualquier tarifa variable como [POR CONFIRMAR]."
    ].join("\n");

    return {
      status: "valido",
      title: `Motor recomendado: ${primary}`,
      message: `${reason} Segunda opción sugerida: ${secondary}.`,
      extra: promptText
    };
  }

  function evaluateGddScopeLab(input, mode) {
    if (mode === "reset") {
      return {
        status: "reset",
        title: "Auditor GDD reiniciado",
        message: "Define el bucle de 30 segundos, victoria, derrota y número de niveles para comprobar si es un corte vertical realista.",
        extra: ""
      };
    }

    const data = input && typeof input === "object" ? input : {};
    const title = String(data.title || "").trim();
    const coreLoop = String(data.coreLoop || "").trim();
    const winCondition = String(data.winCondition || "").trim();
    const loseCondition = String(data.loseCondition || "").trim();
    const levelCount = Number(data.levelCount);

    if (!title || !coreLoop || !winCondition || !loseCondition) {
      return {
        status: "vacio",
        title: "Faltan piezas obligatorias del GDD",
        message: "Todo GDD mínimo necesita título, bucle central, condición de victoria y condición de derrota antes de abrir el motor.",
        extra: ""
      };
    }

    const problems = [];
    if (!Number.isFinite(levelCount) || levelCount < 1 || levelCount > 5) {
      problems.push("pedir más de 5 niveles desde el día uno");
    }
    if (data.isMultiplayerOnline) {
      problems.push("incluir multijugador en red desde el primer prototipo");
    }
    if (data.isOpenWorld) {
      problems.push("prometer mundo abierto masivo sin corte vertical previo");
    }

    if (problems.length > 0) {
      return {
        status: "invalido",
        title: "Alerta de desbordamiento de alcance (Scope Creep)",
        message: `Detectado riesgo crítico de proyecto inacabado: ${problems.join(", ")}. Recorta primero a 1 o 2 niveles cerrados para un jugador.`,
        extra: "Regla de oro: termina 1 nivel completo (inicio, desafío, audio, victoria, derrota) antes de agregar contenido extra."
      };
    }

    const gddSummary = [
      `# GDD Mínimo · ${title}`,
      `- Bucle central: ${coreLoop}`,
      `- Victoria: ${winCondition}`,
      `- Derrota: ${loseCondition}`,
      `- Alcance de corte vertical: ${levelCount} nivel(es) offline para 1 jugador`
    ].join("\n");

    return {
      status: "valido",
      title: "GDD acotado y construible con IA",
      message: "Tu diseño tiene objetivo claro, reglas finitas y alcance realista para avanzar por micro-hitos sin bloquearse.",
      extra: gddSummary
    };
  }

  return {
    evaluateGameLoopLab,
    evaluateEngineChooserLab,
    evaluateGddScopeLab
  };
});
