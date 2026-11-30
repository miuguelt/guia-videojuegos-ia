(function (globalScope, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    globalScope.SimulatorsProduction = api;
  }
})(typeof window !== "undefined" ? window : globalThis, function () {
  function evaluateAssetConsistencyLab(input, mode) {
    if (mode === "reset") {
      return {
        status: "reset",
        title: "Auditor audiovisual reiniciado",
        message: "Verifica que estilo gráfico, cuadrícula de sprites, formato de audio y origen legal formen un paquete coherente.",
        extra: ""
      };
    }

    const data = input && typeof input === "object" ? input : {};
    const artStyle = String(data.artStyle || "").trim().toLowerCase();
    const resolutionGrid = String(data.resolutionGrid || "").trim().toLowerCase();
    const paletteColors = String(data.paletteColors || "").trim();
    const audioFormat = String(data.audioFormat || "").trim().toLowerCase();
    const licenseSource = String(data.licenseSource || "").trim().toLowerCase();

    if (!artStyle || !resolutionGrid || !paletteColors || !audioFormat || !licenseSource) {
      return {
        status: "vacio",
        title: "Especificación audiovisual incompleta",
        message: "Define estilo visual, cuadrícula, paleta de colores, formato de audio y origen de licencia antes de generar activos.",
        extra: ""
      };
    }

    const issues = [];
    if (artStyle === "mezcla-ia-realista-pixel") {
      issues.push("mezclar pixel art con render 3D realista rompe la unidad visual (efecto Frankenstein)");
    }
    if (resolutionGrid === "mixta-sin-escala") {
      issues.push("tamaños aleatorios sin múltiplo común deforman colisiones y baldosas");
    }
    if (licenseSource === "buscador-sin-licencia") {
      issues.push("usar imágenes o audios encontrados al azar sin licencia explícita bloquea la publicación");
    }

    if (issues.length > 0) {
      return {
        status: "invalido",
        title: "Inconsistencia visual o riesgo legal detectado",
        message: `Corrige antes de importar al motor: ${issues.join("; ")}.`,
        extra: "Recomendación: fija un único estilo (ej. plano costero 32x32) y usa bancos CC0 (Kenney, Freesound) o activos propios."
      };
    }

    const spec = [
      `Estilo visual: ${artStyle} · Cuadrícula: ${resolutionGrid}`,
      `Paleta fijada: ${paletteColors}`,
      `Audio: ${audioFormat.toUpperCase()} normalizado · Licencia: ${licenseSource.toUpperCase()}`
    ].join("\n");

    return {
      status: "valido",
      title: "Paquete de arte y audio coherente y libre de riesgos",
      message: "Tu guía de estilo conserva escala uniforme, identidad cromática clara y origen legal verificable.",
      extra: spec
    };
  }

  function evaluatePromptCrttlLab(promptText, mode) {
    if (mode === "reset") {
      return {
        status: "reset",
        title: "Evaluador CRTT+L reiniciado",
        message: "Pega tu prompt de desarrollo en Godot 4 y comprueba que contenga los 5 pilares en orden más versión exacta.",
        extra: ""
      };
    }

    const raw = String(promptText || "").trim();
    if (!raw) {
      return {
        status: "vacio",
        title: "Prompt vacío",
        message: "Escribe o carga una instrucción dirigida a tu asistente de IA antes de enviarla.",
        extra: ""
      };
    }

    const lower = raw.toLowerCase();
    const checks = [
      { label: "Contexto", ok: /contexto\s*:/.test(lower) },
      { label: "Rol", ok: /rol\s*:/.test(lower) },
      { label: "Tarea", ok: /tarea\s*:/.test(lower) },
      { label: "Tono", ok: /tono\s*:/.test(lower) },
      { label: "Límites", ok: /l[ií]mites\s*:/.test(lower) }
    ];
    const missing = checks.filter((c) => !c.ok).map((c) => c.label);
    const hasEngineVersion = /godot\s*4/i.test(raw);
    const legacyProhibited = /(proh[ií]b|no\s+uses|evita|nunca\s+uses|sin\s+sintaxis)/i.test(lower);
    const usesLegacyGodot3 = /(kinematicbody2d|export\s+var|onready\s+var)/i.test(raw) && !legacyProhibited;

    if (missing.length > 0 || !hasEngineVersion || usesLegacyGodot3) {
      const notes = [];
      if (missing.length > 0) notes.push(`faltan pilares CRTT+L (${missing.join(", ")})`);
      if (!hasEngineVersion) notes.push("falta fijar la versión exacta del motor (ej. Godot 4.3)");
      if (usesLegacyGodot3) notes.push("menciona APIs obsoletas de Godot 3 sin prohibirlas");
      return {
        status: "invalido",
        title: `Prompt incompleto (${5 - missing.length}/5 pilares)`,
        message: `Ajusta tu instrucción antes de enviarla a la IA: ${notes.join("; ")}.`,
        extra: "Orden canónico obligatorio: Contexto → Rol → Tarea → Tono → Límites."
      };
    }

    return {
      status: "valido",
      title: "Prompt CRTT+L completo y seguro (5/5 pilares)",
      message: "Incluye contexto acotado, versión Godot 4, entrega concreta y límites claros. Aplica V.E.R.A. cuando recibas la respuesta.",
      extra: "Checklist V.E.R.A. posterior: Verificar nodos en Godot 4, Examinar jugando con F5, Revisar git diff, Atribuir en commit."
    };
  }

  function evaluateSceneSaveLab(input, mode) {
    if (mode === "reset") {
      return {
        status: "reset",
        title: "Validador de escena y guardado reiniciado",
        message: "Comprueba el contrato de user://save.json y las señales principales de Centinela del Faro.",
        extra: ""
      };
    }

    const data = input && typeof input === "object" ? input : {};
    const jsonRaw = String(data.saveJson || "").trim();
    if (!jsonRaw) {
      return {
        status: "vacio",
        title: "Sin contenido JSON de guardado",
        message: "Ingresa un objeto JSON de partida para validar la lectura segura en EstadoJuego.",
        extra: ""
      };
    }

    let parsed;
    try {
      parsed = JSON.parse(jsonRaw);
    } catch {
      return {
        status: "invalido",
        title: "JSON malformado en user://save.json",
        message: "El archivo no se puede analizar como JSON válido. cargar_partida() debe descartarlo con seguridad y usar valores iniciales.",
        extra: ""
      };
    }

    const validLevels = ["zona_muelle", "zona_torre"];
    const errs = [];
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      errs.push("la raíz debe ser un objeto JSON");
    } else {
      if (!validLevels.includes(parsed.nivel_actual)) {
        errs.push("nivel_actual debe ser 'zona_muelle' o 'zona_torre'");
      }
      if (!Number.isInteger(parsed.cristales) || parsed.cristales < 0 || parsed.cristales > 50) {
        errs.push("cristales debe ser un entero entre 0 y 50");
      }
      if (!Number.isInteger(parsed.vida) || parsed.vida < 1 || parsed.vida > 3) {
        errs.push("vida debe ser un entero entre 1 y 3");
      }
    }

    if (!data.signalsConnected) {
      errs.push("las señales recolectado y estado_actualizado deben conectarse al HUD");
    }

    if (errs.length > 0) {
      return {
        status: "invalido",
        title: "Contrato de guardado o señales con fallos",
        message: `Se detectaron inconsistencias: ${errs.join("; ")}.`,
        extra: 'Formato esperado: {"nivel_actual":"zona_muelle","cristales":3,"vida":3,"mejor_puntaje":5}'
      };
    }

    return {
      status: "valido",
      title: "Guardado JSON y señales verificadas",
      message: `Partida restaurable en ${parsed.nivel_actual} con ${parsed.vida} vida(s) y ${parsed.cristales} cristal(es), con HUD conectado por señales.`,
      extra: JSON.stringify(parsed, null, 2)
    };
  }

  return {
    evaluateAssetConsistencyLab,
    evaluatePromptCrttlLab,
    evaluateSceneSaveLab
  };
});
