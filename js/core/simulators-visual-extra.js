(function (globalScope, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    globalScope.SimulatorsVisualExtra = api;
  }
})(typeof window !== "undefined" ? window : globalThis, function () {
  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function round1(value) {
    return Math.round(value * 10) / 10;
  }

  /* =========================================================
     M2: Comparador visual de motores según tu perfil
     ========================================================= */

  // Tabla autónoma del laboratorio: no depende del catálogo del portal para
  // poder probarse sin DOM. Cada motor declara qué tan bien encaja con cada
  // respuesta del perfil, en una escala de 0 a 3.
  const ENGINE_FIT = [
    { id: "godot", name: "Godot 4", dim: { "2d": 3, "3d": 2 }, equipo: { bajo: 3, medio: 3, alto: 3 }, meta: { aprender: 3, publicar: 3, empleo: 2 }, ia: 3 },
    { id: "phaser", name: "Phaser 3", dim: { "2d": 3, "3d": 0 }, equipo: { bajo: 3, medio: 3, alto: 3 }, meta: { aprender: 2, publicar: 3, empleo: 2 }, ia: 3 },
    { id: "gdevelop", name: "GDevelop", dim: { "2d": 3, "3d": 1 }, equipo: { bajo: 3, medio: 3, alto: 3 }, meta: { aprender: 3, publicar: 2, empleo: 1 }, ia: 2 },
    { id: "bevy", name: "Bevy", dim: { "2d": 2, "3d": 2 }, equipo: { bajo: 1, medio: 2, alto: 3 }, meta: { aprender: 1, publicar: 1, empleo: 1 }, ia: 2 },
    { id: "unity", name: "Unity 6 LTS", dim: { "2d": 3, "3d": 3 }, equipo: { bajo: 1, medio: 2, alto: 3 }, meta: { aprender: 2, publicar: 2, empleo: 3 }, ia: 2 },
    { id: "unreal", name: "Unreal Engine 5", dim: { "2d": 1, "3d": 3 }, equipo: { bajo: 0, medio: 1, alto: 3 }, meta: { aprender: 1, publicar: 1, empleo: 3 }, ia: 1 },
    { id: "gamemaker", name: "GameMaker", dim: { "2d": 3, "3d": 1 }, equipo: { bajo: 2, medio: 3, alto: 3 }, meta: { aprender: 2, publicar: 2, empleo: 2 }, ia: 2 },
    { id: "construct", name: "Construct 3", dim: { "2d": 3, "3d": 1 }, equipo: { bajo: 3, medio: 3, alto: 3 }, meta: { aprender: 3, publicar: 2, empleo: 1 }, ia: 1 }
  ];

  const DIMENSIONES = ["2d", "3d"];
  const EQUIPOS = ["bajo", "medio", "alto"];
  const METAS = ["aprender", "publicar", "empleo"];

  function engineScore(engine, dimension, equipo, meta) {
    // El peso de la compatibilidad con IA es parte del criterio del curso:
    // un motor que la IA no puede leer deja al aprendiz sin su mejor ayuda.
    return engine.dim[dimension] * 3 + engine.equipo[equipo] * 2 + engine.meta[meta] * 2 + engine.ia;
  }

  function computeEngineFit(profile, mode) {
    if (mode === "reset") {
      return {
        status: "reset",
        title: "Comparador de motores reiniciado",
        message: "Declara dimensión, equipo disponible y meta para ver qué motores encajan contigo.",
        ranking: [],
        best: null
      };
    }

    const data = profile && typeof profile === "object" ? profile : {};
    const dimension = String(data.dimension || "").trim().toLowerCase();
    const equipo = String(data.equipo || "").trim().toLowerCase();
    const meta = String(data.meta || "").trim().toLowerCase();

    if (!dimension || !equipo || !meta) {
      return {
        status: "vacio",
        title: "Falta describir tu situación",
        message: "Elige si tu juego será 2D o 3D, qué equipo tienes y para qué lo estás haciendo.",
        ranking: [],
        best: null
      };
    }

    if (DIMENSIONES.indexOf(dimension) === -1 || EQUIPOS.indexOf(equipo) === -1 || METAS.indexOf(meta) === -1) {
      return {
        status: "invalido",
        title: "Perfil fuera de las opciones previstas",
        message: "La dimensión debe ser 2d o 3d, el equipo bajo, medio o alto, y la meta aprender, publicar o empleo.",
        ranking: [],
        best: null
      };
    }

    const maximo = engineScore(
      { dim: { "2d": 3, "3d": 3 }, equipo: { bajo: 3, medio: 3, alto: 3 }, meta: { aprender: 3, publicar: 3, empleo: 3 }, ia: 3 },
      dimension,
      equipo,
      meta
    );

    const ranking = ENGINE_FIT.map(function (engine) {
      const score = engineScore(engine, dimension, equipo, meta);
      return {
        id: engine.id,
        name: engine.name,
        score,
        percent: Math.round((score / maximo) * 100)
      };
    }).sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return a.name.localeCompare(b.name, "es");
    });

    const best = ranking[0];
    return {
      status: "valido",
      title: "Motor recomendado para tu perfil: " + best.name,
      message:
        "Con un juego " + dimension.toUpperCase() + ", equipo " + equipo + " y meta de " + meta +
        ", " + best.name + " alcanza " + best.percent + " % de ajuste. El resultado es una guía, no un veredicto: lee las debilidades antes de decidir.",
      ranking,
      best
    };
  }

  /* =========================================================
     M5: Auditor visual de los cinco pilares CRTT+L
     ========================================================= */

  const PILARES = [
    { key: "contexto", label: "Contexto", patron: /(^|\n)\s*contexto\s*:/i },
    { key: "rol", label: "Rol", patron: /(^|\n)\s*rol\s*:/i },
    { key: "tarea", label: "Tarea", patron: /(^|\n)\s*tarea\s*:/i },
    { key: "tono", label: "Tono", patron: /(^|\n)\s*tono\s*:/i },
    { key: "limites", label: "Límites", patron: /(^|\n)\s*l[íi]mites\s*:/i }
  ];

  // «Rol y Límites» se lee mejor que «Rol, Límites» en una frase.
  function enumerar(lista) {
    if (lista.length === 0) return "";
    if (lista.length === 1) return lista[0];
    return lista.slice(0, -1).join(", ") + " y " + lista[lista.length - 1];
  }

  function analyzePromptPillars(texto, mode) {
    if (mode === "reset") {
      return {
        status: "reset",
        title: "Auditor de prompts reiniciado",
        message: "Pega un prompt para comprobar si tiene los cinco pilares en orden.",
        pillars: PILARES.map(function (p) {
          return { key: p.key, label: p.label, found: false, position: -1 };
        }),
        missing: [],
        orderOk: false
      };
    }

    const bruto = typeof texto === "string" ? texto : "";
    const limpio = bruto.trim();

    const pillars = PILARES.map(function (p) {
      const m = bruto.match(p.patron);
      return {
        key: p.key,
        label: p.label,
        found: m !== null,
        position: m !== null ? m.index : -1
      };
    });

    if (!limpio) {
      return {
        status: "vacio",
        title: "No hay nada que auditar",
        message: "Escribe o pega el prompt que le vas a entregar a la IA.",
        pillars,
        missing: PILARES.map(function (p) { return p.label; }),
        orderOk: false
      };
    }

    const encontrados = pillars.filter(function (p) { return p.found; });
    const missing = pillars.filter(function (p) { return !p.found; }).map(function (p) { return p.label; });

    let orderOk = true;
    for (let i = 1; i < encontrados.length; i += 1) {
      if (encontrados[i].position < encontrados[i - 1].position) {
        orderOk = false;
      }
    }

    if (missing.length > 0) {
      return {
        status: "invalido",
        title: "Prompt incompleto: faltan " + missing.length + " de 5 pilares",
        message:
          "Sin " + enumerar(missing) + " la IA rellena esos huecos por su cuenta y por eso la respuesta se desvía. " +
          "Agrega cada pilar en su propia línea, empezando con su nombre y dos puntos.",
        pillars,
        missing,
        orderOk
      };
    }

    if (!orderOk) {
      return {
        status: "invalido",
        title: "Los cinco pilares están, pero fuera de orden",
        message:
          "El orden Contexto, Rol, Tarea, Tono y Límites no es decorativo: cada pilar acota al siguiente. " +
          "Reordénalos antes de enviar el prompt.",
        pillars,
        missing,
        orderOk
      };
    }

    return {
      status: "valido",
      title: "Prompt completo con los cinco pilares en orden",
      message:
        "Contexto, Rol, Tarea, Tono y Límites están presentes y en secuencia. " +
        "Ahora revisa la respuesta con V.E.R.A. antes de pegar nada en tu proyecto.",
      pillars,
      missing,
      orderOk
    };
  }

  /* =========================================================
     M9: Semáforo de exportación por plataforma
     ========================================================= */

  const PASOS_EXPORTACION = [
    { key: "probadoOtroEquipo", label: "Probado en un equipo distinto al tuyo", pista: "Si solo corre en tu computador, no está publicado: apenas está funcionando." },
    { key: "nombresEnMinuscula", label: "Archivos sin tildes ni mayúsculas", pista: "El servidor web distingue mayúsculas: Guardiana.png no es guardiana.png." },
    { key: "licenciasRegistradas", label: "Licencias y créditos de los activos registrados", pista: "Incluye el plan con el que generaste cada activo de IA y la fecha de consulta." },
    { key: "pausaReinicio", label: "Pausa y reinicio funcionan sin cerrar el juego", pista: "Es lo primero que prueba cualquier persona que recibe tu juego." },
    { key: "requisitosDeclarados", label: "Requisitos declarados en la página del juego", pista: "Sistema operativo, memoria, si pide tarjeta gráfica dedicada y con qué se juega." }
  ];

  function computeExportChecklist(flags, mode) {
    if (mode === "reset") {
      return {
        status: "reset",
        title: "Semáforo de publicación reiniciado",
        message: "Marca cada comprobación que ya hiciste sobre tu compilación.",
        items: PASOS_EXPORTACION.map(function (p) {
          return { key: p.key, label: p.label, ok: false, pista: p.pista };
        }),
        percent: 0,
        ready: false,
        blockers: []
      };
    }

    if (flags === null || flags === undefined || typeof flags !== "object") {
      return {
        status: "vacio",
        title: "Todavía no hay comprobaciones",
        message: "Marca al menos una casilla para ver cómo avanza tu publicación.",
        items: PASOS_EXPORTACION.map(function (p) {
          return { key: p.key, label: p.label, ok: false, pista: p.pista };
        }),
        percent: 0,
        ready: false,
        blockers: PASOS_EXPORTACION.map(function (p) { return p.label; })
      };
    }

    const items = PASOS_EXPORTACION.map(function (p) {
      return { key: p.key, label: p.label, ok: flags[p.key] === true, pista: p.pista };
    });
    const hechos = items.filter(function (i) { return i.ok; }).length;
    const percent = Math.round((hechos / items.length) * 100);
    const blockers = items.filter(function (i) { return !i.ok; }).map(function (i) { return i.label; });

    if (hechos === 0) {
      return {
        status: "vacio",
        title: "Todavía no hay comprobaciones",
        message: "Marca al menos una casilla para ver cómo avanza tu publicación.",
        items,
        percent,
        ready: false,
        blockers
      };
    }

    if (blockers.length > 0) {
      return {
        status: "invalido",
        title: "Publicación incompleta: " + percent + " % listo",
        message: "Falta por verificar: " + blockers.join("; ") + ".",
        items,
        percent,
        ready: false,
        blockers
      };
    }

    return {
      status: "valido",
      title: "Compilación lista para publicar (100 %)",
      message: "Las cinco comprobaciones están hechas. Sube la compilación y deja los requisitos visibles en la página.",
      items,
      percent,
      ready: true,
      blockers
    };
  }

  /* =========================================================
     M10: Reloj de sincronización en red
     ========================================================= */

  function createNetworkSyncState(options) {
    const opts = options && typeof options === "object" ? options : {};
    const hzNum = Number(opts.syncRateHz);
    const syncRateHz = Number.isFinite(hzNum) && hzNum > 0 ? clamp(hzNum, 1, 120) : 20;
    const latNum = Number(opts.latencyMs);
    const latencyMs = Number.isFinite(latNum) && latNum >= 0 ? clamp(latNum, 0, 600) : 80;

    return {
      syncRateHz,
      latencyMs,
      elapsed: 0,
      trackLength: 520,
      // Posición que el servidor considera verdadera.
      serverX: 0,
      // Último paquete que alcanzó al cliente: se mueve a saltos.
      rawClientX: 0,
      // Posición mostrada tras interpolar: se mueve suave.
      smoothClientX: 0,
      lastPacketAt: 0,
      packets: 0,
      status: "valido"
    };
  }

  function stepNetworkSyncState(state, options, delta) {
    if (!state || typeof state !== "object") return null;
    const paso = Number(delta);
    if (!Number.isFinite(paso) || paso <= 0) return state;

    const opts = options && typeof options === "object" ? options : {};
    const hzNum = Number(opts.syncRateHz);
    if (Number.isFinite(hzNum) && hzNum > 0) state.syncRateHz = clamp(hzNum, 1, 120);
    const latNum = Number(opts.latencyMs);
    if (Number.isFinite(latNum) && latNum >= 0) state.latencyMs = clamp(latNum, 0, 600);

    const avance = clamp(paso, 0, 0.25);
    // Sin redondear: a 0,05 s por paso, redondear a decimas duplicaria el tiempo.
    state.elapsed = state.elapsed + avance;

    // El servidor avanza de forma continua y da la vuelta al llegar al final.
    state.serverX = (state.serverX + 150 * avance) % state.trackLength;

    // Un paquete llega cada 1/Hz segundos, con el retraso de la latencia.
    const intervalo = 1 / state.syncRateHz;
    const retraso = state.latencyMs / 1000;
    if (state.elapsed - state.lastPacketAt >= intervalo) {
      state.lastPacketAt = state.elapsed;
      state.packets += 1;
      // Lo que el cliente recibe es dónde estaba el servidor hace «retraso» segundos.
      const atrasado = state.serverX - 150 * retraso;
      state.rawClientX = atrasado < 0 ? atrasado + state.trackLength : atrasado;
    }

    // La interpolación acerca la posición mostrada a la última recibida.
    const peso = clamp(12 * avance, 0, 1);
    state.smoothClientX = state.smoothClientX + (state.rawClientX - state.smoothClientX) * peso;

    const desfase = Math.abs(state.serverX - state.smoothClientX);
    state.gap = round1(Math.min(desfase, state.trackLength - desfase));
    state.status = state.syncRateHz < 10 || state.latencyMs > 300 ? "invalido" : "valido";
    return state;
  }

  return {
    ENGINE_FIT,
    PILARES,
    PASOS_EXPORTACION,
    enumerar,
    computeEngineFit,
    analyzePromptPillars,
    computeExportChecklist,
    createNetworkSyncState,
    stepNetworkSyncState
  };
});
