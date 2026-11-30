(function (globalScope, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    globalScope.GuideStore = api;
  }
})(typeof window !== "undefined" ? window : globalThis, function () {
  const STORAGE_KEY = "guia-videojuegos-ia-v1";
  const TOTAL_MODULES = 11;

  function createDefaultState() {
    return {
      theme: "claro",
      completedModules: [],
      verifiedLabs: [],
      veraChecks: {},
      selectedEngine: "godot",
      selectedTargetGenre: "topdown",
      evidenceNotes: {}
    };
  }

  function sanitizeIdList(input, maxId) {
    if (!Array.isArray(input)) return [];
    const seen = new Set();
    const out = [];
    for (const raw of input) {
      const n = Number(raw);
      if (Number.isInteger(n) && n >= 1 && n <= maxId && !seen.has(n)) {
        seen.add(n);
        out.push(n);
      }
    }
    return out.sort((a, b) => a - b);
  }

  function sanitizeMap(rawMap, booleanOnly) {
    if (!rawMap || typeof rawMap !== "object" || Array.isArray(rawMap)) return {};
    const out = {};
    for (const key of Object.keys(rawMap)) {
      if (booleanOnly) {
        if (rawMap[key]) out[key] = true;
      } else {
        const text = String(rawMap[key] || "").trim();
        if (text) out[key] = text;
      }
    }
    return out;
  }

  function normalizeState(raw) {
    const def = createDefaultState();
    if (!raw || typeof raw !== "object") return def;
    return {
      theme: raw.theme === "oscuro" ? "oscuro" : "claro",
      completedModules: sanitizeIdList(raw.completedModules, TOTAL_MODULES),
      verifiedLabs: sanitizeIdList(raw.verifiedLabs, TOTAL_MODULES),
      veraChecks: sanitizeMap(raw.veraChecks, true),
      selectedEngine: String(raw.selectedEngine || def.selectedEngine).trim() || def.selectedEngine,
      selectedTargetGenre:
        String(raw.selectedTargetGenre || def.selectedTargetGenre).trim() || def.selectedTargetGenre,
      evidenceNotes: sanitizeMap(raw.evidenceNotes, false)
    };
  }

  function loadState(storage) {
    if (!storage || typeof storage.getItem !== "function") return createDefaultState();
    try {
      const raw = storage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      return normalizeState(JSON.parse(raw));
    } catch {
      return createDefaultState();
    }
  }

  function saveState(state, storage) {
    if (!storage || typeof storage.setItem !== "function") return false;
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(normalizeState(state)));
      return true;
    } catch {
      return false;
    }
  }

  function setTheme(state, theme, storage) {
    if (!state || typeof state !== "object") return "claro";
    state.theme = theme === "oscuro" ? "oscuro" : "claro";
    saveState(state, storage);
    return state.theme;
  }

  function toggleModuleCompleted(state, moduleId, storage) {
    const id = Number(moduleId);
    if (!state || !Number.isInteger(id) || id < 1 || id > TOTAL_MODULES) {
      return { completed: false, count: state ? state.completedModules.length : 0 };
    }
    const idx = state.completedModules.indexOf(id);
    let completed = false;
    if (idx === -1) {
      state.completedModules.push(id);
      state.completedModules.sort((a, b) => a - b);
      completed = true;
    } else {
      state.completedModules.splice(idx, 1);
    }
    saveState(state, storage);
    return { completed, count: state.completedModules.length };
  }

  function markLabVerified(state, moduleId, passed, storage) {
    const id = Number(moduleId);
    if (!state || !Number.isInteger(id) || id < 1 || id > TOTAL_MODULES) return false;
    const exists = state.verifiedLabs.includes(id);
    if (passed && !exists) {
      state.verifiedLabs.push(id);
      state.verifiedLabs.sort((a, b) => a - b);
    } else if (!passed && exists) {
      state.verifiedLabs = state.verifiedLabs.filter((item) => item !== id);
    }
    saveState(state, storage);
    return Boolean(passed);
  }

  function setVeraCheck(state, checkId, checked, storage) {
    const key = String(checkId || "").trim();
    if (!state || !key) return false;
    if (!state.veraChecks || typeof state.veraChecks !== "object") state.veraChecks = {};
    if (checked) {
      state.veraChecks[key] = true;
    } else {
      delete state.veraChecks[key];
    }
    saveState(state, storage);
    return Boolean(checked);
  }

  function saveEvidenceNote(state, evidenceId, noteText, storage) {
    const key = String(evidenceId || "").trim().toUpperCase();
    if (!state || !key) return "";
    if (!state.evidenceNotes || typeof state.evidenceNotes !== "object") state.evidenceNotes = {};
    const clean = String(noteText || "").trim();
    if (clean) {
      state.evidenceNotes[key] = clean;
    } else {
      delete state.evidenceNotes[key];
    }
    saveState(state, storage);
    return clean;
  }

  function computeMetrics(state) {
    const clean = normalizeState(state);
    const completedCount = clean.completedModules.length;
    const verifiedLabsCount = clean.verifiedLabs.length;
    const notesCount = Object.keys(clean.evidenceNotes).length;
    const progressPercent = Math.round(((completedCount + verifiedLabsCount) / (TOTAL_MODULES * 2)) * 100);
    return {
      totalModules: TOTAL_MODULES,
      completedCount,
      verifiedLabsCount,
      notesCount,
      progressPercent
    };
  }

  function buildPortfolioMarkdown(state, modulesList) {
    const clean = normalizeState(state);
    const metrics = computeMetrics(clean);
    const mods = Array.isArray(modulesList) ? modulesList : [];
    const lines = [
      "# Portafolio de Evidencias · Creación de Videojuegos desde Cero con IA",
      "",
      `- **Avance global:** ${metrics.progressPercent} % (${metrics.completedCount}/${TOTAL_MODULES} módulos completados, ${metrics.verifiedLabsCount}/${TOTAL_MODULES} simuladores validados)`,
      `- **Motor seleccionado:** ${clean.selectedEngine}`,
      `- **Género objetivo de transferencia:** ${clean.selectedTargetGenre}`,
      "",
      "## Hitos verificados (H01–H11)",
      ""
    ];

    for (let i = 1; i <= TOTAL_MODULES; i += 1) {
      const mod = mods.find((m) => m.id === i);
      const hid = `H${String(i).padStart(2, "0")}`;
      const modState = clean.completedModules.includes(i) ? "Completado" : "Pendiente";
      const labState = clean.verifiedLabs.includes(i) ? "Validado" : "Pendiente";
      const note = clean.evidenceNotes[hid] || "Sin nota registrada todavía.";
      const title = mod ? mod.title : `Módulo ${i}`;
      lines.push(`### ${hid} · ${title}`);
      lines.push(`- Estado del módulo: **${modState}** | Simulador: **${labState}**`);
      lines.push(`- Registro del aprendiz: ${note}`);
      lines.push("");
    }
    return lines.join("\n");
  }

  function resetAllState(storage) {
    const fresh = createDefaultState();
    saveState(fresh, storage);
    return fresh;
  }

  return {
    STORAGE_KEY,
    TOTAL_MODULES,
    createDefaultState,
    sanitizeIdList,
    normalizeState,
    loadState,
    saveState,
    setTheme,
    toggleModuleCompleted,
    markLabVerified,
    setVeraCheck,
    saveEvidenceNote,
    computeMetrics,
    buildPortfolioMarkdown,
    resetAllState
  };
});
