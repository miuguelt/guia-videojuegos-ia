(function () {
  const api = window.RouteAssessment;
  if (!api) return;
  const STORAGE_KEY = "guia-videojuegos-ia:ruta-profesional";

  function loadResults() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (error) {
      return {};
    }
  }

  function saveResults(results) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(results));
    } catch (error) {
      /* Sin almacenamiento disponible: la autoevaluación sigue funcionando en la sesión. */
    }
  }

  const results = loadResults();

  function renderSummary() {
    const target = document.querySelector("[data-route-summary]");
    if (!target) return;
    const summary = api.summarizeRoute(results);
    const next = api.PHASES.find((p) => p.id === summary.nextPhase);
    target.textContent = next
      ? `Fases con criterio de salida cumplido: ${summary.passed} de ${summary.total}. Siguiente fase: ${next.title}.`
      : `Cumpliste el criterio de salida de las ${summary.total} fases. Tu proyecto recorrió el ciclo completo.`;
  }

  function showResult(box, result) {
    const visualState = result.status === "pendiente" ? "invalido" : result.status === "reset" ? "vacio" : result.status;
    box.dataset.state = visualState;
    box.replaceChildren();
    const msg = document.createElement("p");
    msg.textContent = result.status === "reset" ? result.message : `${result.message} Avance: ${result.score} %.`;
    box.appendChild(msg);
    if (result.missing.length > 0 && result.status !== "reset") {
      const list = document.createElement("ul");
      for (const text of result.missing) {
        const li = document.createElement("li");
        li.textContent = `Falta: ${text}`;
        list.appendChild(li);
      }
      box.appendChild(list);
    }
  }

  for (const phase of api.PHASES) {
    const host = document.querySelector(`[data-route-check="${phase.id}"]`);
    if (!host) continue;
    const list = document.createElement("ul");
    list.className = "checklist-stack";
    for (const c of phase.criteria) {
      const li = document.createElement("li");
      li.className = "checklist-item";
      const input = document.createElement("input");
      input.type = "checkbox";
      input.id = `ruta-${phase.id}-${c.id}`;
      input.value = c.id;
      const label = document.createElement("label");
      label.htmlFor = input.id;
      label.textContent = c.required ? `${c.text} (obligatorio)` : c.text;
      li.append(input, label);
      list.appendChild(li);
    }
    const actions = document.createElement("div");
    actions.className = "lab-actions";
    const evalBtn = document.createElement("button");
    evalBtn.type = "button";
    evalBtn.className = "btn btn-primary";
    evalBtn.textContent = "Evaluar la fase";
    const resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "btn";
    resetBtn.textContent = "Reiniciar";
    actions.append(evalBtn, resetBtn);
    const box = document.createElement("div");
    box.className = "lab-result";
    box.setAttribute("role", "status");
    box.dataset.state = "vacio";
    box.textContent = "Marca los criterios que ya cumples y presiona «Evaluar la fase».";
    host.append(list, actions, box);

    evalBtn.addEventListener("click", () => {
      const checked = [...list.querySelectorAll("input:checked")].map((i) => i.value);
      const result = api.evaluatePhase(phase.id, checked);
      results[phase.id] = result.status;
      saveResults(results);
      showResult(box, result);
      renderSummary();
    });
    resetBtn.addEventListener("click", () => {
      list.querySelectorAll("input").forEach((i) => { i.checked = false; });
      delete results[phase.id];
      saveResults(results);
      showResult(box, api.resetPhase(phase.id));
      renderSummary();
    });
  }
  renderSummary();
})();
