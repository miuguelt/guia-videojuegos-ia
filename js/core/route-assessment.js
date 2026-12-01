(function (globalScope, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    globalScope.RouteAssessment = api;
  }
})(typeof window !== "undefined" ? window : globalThis, function () {
  // Criterios de salida por fase del ciclo de vida. "required" marca los criterios
  // que bloquean el paso a la siguiente fase; los demás son buenas prácticas.
  const PHASES = [
    {
      id: "concepcion",
      title: "Concepción",
      criteria: [
        { id: "pitch", text: "Puedo explicar el juego en una frase con verbo, objetivo y obstáculo.", required: true },
        { id: "publico", text: "Sé para quién es y en qué plataforma se juega.", required: true },
        { id: "referentes", text: "Anoté 2 o 3 juegos de referencia y qué tomo de cada uno.", required: false },
        { id: "riesgo", text: "Identifiqué el mayor riesgo técnico o de diseño.", required: true }
      ]
    },
    {
      id: "preproduccion",
      title: "Preproducción (GDD)",
      criteria: [
        { id: "bucle", text: "El GDD describe el bucle central de 30 segundos.", required: true },
        { id: "victoria", text: "Victoria y derrota son medibles (números, no adjetivos).", required: true },
        { id: "fuera", text: "Hay una lista explícita de lo que queda fuera del alcance.", required: true },
        { id: "hitos", text: "El trabajo está partido en hitos con criterio observable.", required: true },
        { id: "motor", text: "La elección de motor está sustentada por escrito.", required: false }
      ]
    },
    {
      id: "prototipo",
      title: "Prototipo",
      criteria: [
        { id: "grises", text: "El bucle se juega con formas grises, sin arte final.", required: true },
        { id: "divertido", text: "Al menos 3 personas lo jugaron y anoté sus reacciones.", required: true },
        { id: "decision", text: "Decidí seguir, ajustar o descartar con base en esa evidencia.", required: true },
        { id: "desechable", text: "Acepto que el código del prototipo puede tirarse.", required: false }
      ]
    },
    {
      id: "produccion",
      title: "Producción por hitos",
      criteria: [
        { id: "commit", text: "Cada hito termina en un commit que compila y se puede jugar.", required: true },
        { id: "backlog", text: "El backlog está priorizado y actualizado.", required: true },
        { id: "ia", text: "Cada aporte de IA pasó por V.E.R.A. antes de entrar al repositorio.", required: true },
        { id: "licencias", text: "Cada activo tiene origen y licencia anotados.", required: true },
        { id: "contexto", text: "PROJECT_CONTEXT.md refleja el estado real del proyecto.", required: false }
      ]
    },
    {
      id: "pruebas",
      title: "Pruebas y QA",
      criteria: [
        { id: "plan", text: "Existe un plan de pruebas con casos y resultado esperado.", required: true },
        { id: "bugs", text: "Los errores se reportan con pasos para reproducirlos.", required: true },
        { id: "bloqueantes", text: "No quedan errores bloqueantes ni críticos abiertos.", required: true },
        { id: "rendimiento", text: "Medí los fotogramas por segundo en el equipo objetivo.", required: true },
        { id: "accesible", text: "Revisé contraste, tamaño de texto y controles reasignables.", required: false }
      ]
    },
    {
      id: "lanzamiento",
      title: "Lanzamiento",
      criteria: [
        { id: "limpia", text: "El ejecutable funciona en una carpeta limpia de otro equipo.", required: true },
        { id: "pagina", text: "La página de publicación tiene capturas, descripción y controles.", required: true },
        { id: "creditos", text: "Los créditos y licencias están dentro del juego.", required: true },
        { id: "version", text: "La versión está etiquetada en Git (por ejemplo, v1.0.0).", required: false }
      ]
    },
    {
      id: "mantenimiento",
      title: "Mantenimiento y cierre",
      criteria: [
        { id: "comentarios", text: "Recojo los comentarios de quienes juegan en un solo lugar.", required: true },
        { id: "parches", text: "Cada corrección sale como versión nueva con notas de cambio.", required: true },
        { id: "postmortem", text: "Escribí un postmortem: qué salió bien, qué mal y qué cambio.", required: true }
      ]
    }
  ];

  function findPhase(phaseId) {
    return PHASES.find((p) => p.id === phaseId) || null;
  }

  function evaluatePhase(phaseId, checkedIds) {
    const phase = findPhase(phaseId);
    if (!phase) {
      return { status: "invalido", message: "La fase indicada no existe en la ruta.", missing: [], score: 0 };
    }
    const checked = Array.isArray(checkedIds) ? checkedIds.filter((id) => typeof id === "string") : [];
    if (checked.length === 0) {
      return {
        status: "vacio",
        message: "Marca los criterios que ya cumples para evaluar la fase.",
        missing: phase.criteria.filter((c) => c.required).map((c) => c.text),
        score: 0
      };
    }
    const known = new Set(phase.criteria.map((c) => c.id));
    if (checked.some((id) => !known.has(id))) {
      return { status: "invalido", message: "Hay criterios que no pertenecen a esta fase.", missing: [], score: 0 };
    }
    const set = new Set(checked);
    const missing = phase.criteria.filter((c) => c.required && !set.has(c.id)).map((c) => c.text);
    const score = Math.round((set.size / phase.criteria.length) * 100);
    if (missing.length > 0) {
      return {
        status: "pendiente",
        message: `Aún no cumples el criterio de salida de «${phase.title}». Faltan ${missing.length} criterio(s) obligatorio(s).`,
        missing,
        score
      };
    }
    return {
      status: "valido",
      message: `Cumples el criterio de salida de «${phase.title}». Puedes avanzar a la siguiente fase.`,
      missing: [],
      score
    };
  }

  function resetPhase(phaseId) {
    const phase = findPhase(phaseId);
    return { status: "reset", message: phase ? `Se reinició «${phase.title}».` : "Se reinició la autoevaluación.", missing: [], score: 0 };
  }

  function summarizeRoute(results) {
    const map = results && typeof results === "object" ? results : {};
    const passed = PHASES.filter((p) => map[p.id] === "valido").map((p) => p.id);
    const next = PHASES.find((p) => map[p.id] !== "valido");
    return { passed: passed.length, total: PHASES.length, nextPhase: next ? next.id : null };
  }

  return { PHASES, evaluatePhase, resetPhase, summarizeRoute };
});
