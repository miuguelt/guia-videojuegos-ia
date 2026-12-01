(function (globalScope) {
  const PALETTE = {
    bg: "#eef3ef",
    surface: "#ffffff",
    border: "#b8cabf",
    ink: "#1b2a22",
    muted: "#4a5f53",
    accent: "#407156",
    accentStrong: "#256445",
    warn: "#d97706",
    amber: "#f59e0b",
    err: "#9e2a2b",
    sky: "#38bdf8"
  };

  function updateStatusBox(boxEl, status, title, message) {
    if (!boxEl) return;
    boxEl.setAttribute("data-state", status || "reset");
    const strongEl = boxEl.querySelector("strong");
    const msgEl = boxEl.querySelector("p");
    if (strongEl && msgEl) {
      strongEl.textContent = title || "";
      msgEl.textContent = message || "";
    } else {
      boxEl.textContent = title ? title + ": " + message : message || "";
    }
  }

  function limpiar(ctx, canvas) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = PALETTE.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = "12px system-ui, sans-serif";
    ctx.textBaseline = "middle";
  }

  /* =========================================================
     M2: Comparador visual de motores según el perfil
     ========================================================= */
  function bindVisualLab2(extra) {
    const canvas = document.getElementById("lab2-engines-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dimSel = document.getElementById("lab2-fit-dimension");
    const eqSel = document.getElementById("lab2-fit-equipo");
    const metaSel = document.getElementById("lab2-fit-meta");
    const statusBox = document.getElementById("lab2-engines-status");

    function render() {
      const res = extra.computeEngineFit({
        dimension: dimSel ? dimSel.value : "",
        equipo: eqSel ? eqSel.value : "",
        meta: metaSel ? metaSel.value : ""
      }, "eval");

      limpiar(ctx, canvas);

      if (res.ranking.length === 0) {
        ctx.fillStyle = PALETTE.muted;
        ctx.fillText("Elige dimensión, equipo y meta para comparar los 8 motores.", 16, canvas.height / 2);
        updateStatusBox(statusBox, res.status, res.title, res.message);
        return;
      }

      const filas = res.ranking;
      const alto = Math.floor((canvas.height - 18) / filas.length);
      const xBarra = 148;
      const anchoMax = canvas.width - xBarra - 56;

      filas.forEach(function (fila, i) {
        const y = 14 + i * alto + alto / 2;
        ctx.fillStyle = PALETTE.ink;
        ctx.textAlign = "end";
        ctx.fillText(fila.name, xBarra - 10, y);

        const ancho = Math.max(4, Math.round((fila.percent / 100) * anchoMax));
        ctx.fillStyle = i === 0 ? PALETTE.accentStrong : PALETTE.accent;
        if (fila.percent < 55) ctx.fillStyle = PALETTE.warn;
        ctx.fillRect(xBarra, y - alto * 0.3, ancho, Math.max(8, alto * 0.6));

        ctx.fillStyle = PALETTE.muted;
        ctx.textAlign = "start";
        ctx.fillText(fila.percent + " %", xBarra + ancho + 8, y);
      });

      ctx.textAlign = "start";
      updateStatusBox(statusBox, res.status, res.title, res.message);
    }

    [dimSel, eqSel, metaSel].forEach(function (el) {
      if (el) el.addEventListener("change", render);
    });
    render();
  }

  /* =========================================================
     M5: Auditor visual de los cinco pilares CRTT+L
     ========================================================= */
  function bindVisualLab5(extra) {
    const canvas = document.getElementById("lab5-pillars-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const area = document.getElementById("lab5-pillars-input");
    const statusBox = document.getElementById("lab5-pillars-status");
    const btnReset = document.getElementById("lab5-pillars-reset");

    function pintar(res) {
      limpiar(ctx, canvas);
      const pilares = res.pillars;
      const ancho = Math.floor((canvas.width - 24) / pilares.length);

      pilares.forEach(function (p, i) {
        const x = 12 + i * ancho;
        const y = 34;
        const h = canvas.height - 72;
        ctx.fillStyle = p.found ? PALETTE.accent : PALETTE.bg;
        ctx.strokeStyle = p.found ? PALETTE.accentStrong : PALETTE.err;
        ctx.lineWidth = 2;
        ctx.fillRect(x, y, ancho - 10, h);
        ctx.strokeRect(x, y, ancho - 10, h);

        ctx.fillStyle = p.found ? PALETTE.surface : PALETTE.err;
        ctx.textAlign = "center";
        ctx.font = "700 12px system-ui, sans-serif";
        ctx.fillText(p.label, x + (ancho - 10) / 2, y + h / 2 - 8);
        ctx.font = "12px system-ui, sans-serif";
        ctx.fillText(p.found ? "presente" : "falta", x + (ancho - 10) / 2, y + h / 2 + 12);

        if (i < pilares.length - 1) {
          ctx.strokeStyle = PALETTE.muted;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(x + ancho - 9, y + h / 2);
          ctx.lineTo(x + ancho - 1, y + h / 2);
          ctx.stroke();
        }
      });

      ctx.fillStyle = PALETTE.ink;
      ctx.textAlign = "start";
      ctx.font = "700 12px system-ui, sans-serif";
      ctx.fillText("Orden obligatorio: Contexto → Rol → Tarea → Tono → Límites", 12, 16);
      ctx.font = "12px system-ui, sans-serif";
      ctx.fillStyle = res.orderOk ? PALETTE.accentStrong : PALETTE.err;
      ctx.fillText(
        res.orderOk ? "Los pilares presentes están en secuencia." : "Revisa el orden o los pilares que faltan.",
        12,
        canvas.height - 18
      );

      updateStatusBox(statusBox, res.status, res.title, res.message);
    }

    function render() {
      pintar(extra.analyzePromptPillars(area ? area.value : "", "eval"));
    }

    if (area) area.addEventListener("input", render);
    if (btnReset) {
      btnReset.addEventListener("click", function () {
        if (area) area.value = "";
        pintar(extra.analyzePromptPillars("", "reset"));
      });
    }
    render();
  }

  /* =========================================================
     M9: Semáforo visual de publicación
     ========================================================= */
  function bindVisualLab9(extra) {
    const canvas = document.getElementById("lab9-release-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const checks = Array.prototype.slice.call(document.querySelectorAll("[data-release-check]"));
    if (checks.length === 0) return;
    const statusBox = document.getElementById("lab9-release-status");
    const btnReset = document.getElementById("lab9-release-reset");

    function leer() {
      const flags = {};
      checks.forEach(function (chk) {
        flags[chk.getAttribute("data-release-check")] = chk.checked;
      });
      return flags;
    }

    function pintar(res) {
      limpiar(ctx, canvas);
      const alto = Math.floor((canvas.height - 44) / res.items.length);

      res.items.forEach(function (item, i) {
        const y = 14 + i * alto + alto / 2;
        ctx.beginPath();
        ctx.fillStyle = item.ok ? PALETTE.accentStrong : PALETTE.err;
        ctx.arc(22, y, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = item.ok ? PALETTE.ink : PALETTE.muted;
        ctx.fillText(item.label, 40, y);
      });

      const yBarra = canvas.height - 20;
      ctx.fillStyle = PALETTE.surface;
      ctx.strokeStyle = PALETTE.border;
      ctx.lineWidth = 1.5;
      ctx.fillRect(14, yBarra - 8, canvas.width - 28, 16);
      ctx.strokeRect(14, yBarra - 8, canvas.width - 28, 16);
      ctx.fillStyle = res.ready ? PALETTE.accentStrong : PALETTE.amber;
      ctx.fillRect(15, yBarra - 7, Math.round(((canvas.width - 30) * res.percent) / 100), 14);
      ctx.fillStyle = PALETTE.ink;
      ctx.font = "700 12px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(res.percent + " % listo", canvas.width / 2, yBarra);
      ctx.textAlign = "start";
      ctx.font = "12px system-ui, sans-serif";

      updateStatusBox(statusBox, res.status, res.title, res.message);
    }

    function render() {
      pintar(extra.computeExportChecklist(leer(), "eval"));
    }

    checks.forEach(function (chk) {
      chk.addEventListener("change", render);
    });
    if (btnReset) {
      btnReset.addEventListener("click", function () {
        checks.forEach(function (chk) {
          chk.checked = false;
        });
        pintar(extra.computeExportChecklist({}, "reset"));
      });
    }
    render();
  }

  /* =========================================================
     M10: Reloj de sincronización en red
     ========================================================= */
  function bindVisualLab10(extra) {
    const canvas = document.getElementById("lab10-sync-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const hzInput = document.getElementById("lab10-sync-hz");
    const latInput = document.getElementById("lab10-sync-lat");
    const statusBox = document.getElementById("lab10-sync-status");

    let state = extra.createNetworkSyncState({
      syncRateHz: hzInput ? Number(hzInput.value) : 20,
      latencyMs: latInput ? Number(latInput.value) : 80
    });
    let ultimo = 0;

    function marcador(x, y, color, etiqueta) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.ink;
      ctx.textAlign = "center";
      ctx.fillText(etiqueta, x, y - 18);
      ctx.textAlign = "start";
    }

    function pintar() {
      limpiar(ctx, canvas);
      const margen = 24;
      const escala = (canvas.width - margen * 2) / state.trackLength;

      ctx.strokeStyle = PALETTE.border;
      ctx.lineWidth = 2;
      [52, 104, 156].forEach(function (y) {
        ctx.beginPath();
        ctx.moveTo(margen, y);
        ctx.lineTo(canvas.width - margen, y);
        ctx.stroke();
      });

      marcador(margen + state.serverX * escala, 52, PALETTE.accentStrong, "Servidor (verdad)");
      marcador(margen + state.rawClientX * escala, 104, PALETTE.err, "Último paquete (a saltos)");
      marcador(margen + state.smoothClientX * escala, 156, PALETTE.sky, "Interpolado (lo que se ve)");

      ctx.fillStyle = PALETTE.ink;
      ctx.font = "700 12px system-ui, sans-serif";
      ctx.fillText(
        state.syncRateHz + " Hz · " + state.latencyMs + " ms de latencia · desfase " +
          String(state.gap).replace(".", ",") + " px",
        margen,
        18
      );
      ctx.font = "12px system-ui, sans-serif";

      updateStatusBox(
        statusBox,
        state.status,
        state.status === "invalido" ? "Red insostenible para tiempo real" : "Sincronización dentro de lo jugable",
        state.status === "invalido"
          ? "Con " + state.syncRateHz + " Hz y " + state.latencyMs + " ms el personaje remoto se ve a saltos y las decisiones del servidor llegan tarde. Sube la frecuencia a 20 Hz o más y baja la latencia por debajo de 300 ms."
          : "El marcador azul persigue al rojo: eso es la interpolación. El servidor sigue siendo la única autoridad; el cliente solo suaviza lo que ya recibió."
      );
    }

    function bucle(ahora) {
      const delta = ultimo === 0 ? 0.016 : (ahora - ultimo) / 1000;
      ultimo = ahora;
      extra.stepNetworkSyncState(state, {
        syncRateHz: hzInput ? Number(hzInput.value) : 20,
        latencyMs: latInput ? Number(latInput.value) : 80
      }, delta);
      pintar();
      globalScope.requestAnimationFrame(bucle);
    }

    [hzInput, latInput].forEach(function (el) {
      if (el) {
        el.addEventListener("input", function () {
          state = extra.createNetworkSyncState({
            syncRateHz: hzInput ? Number(hzInput.value) : 20,
            latencyMs: latInput ? Number(latInput.value) : 80
          });
        });
      }
    });

    pintar();
    globalScope.requestAnimationFrame(bucle);
  }

  function initVisualLabsExtraUi() {
    const extra = globalScope.SimulatorsVisualExtra;
    if (!extra) return;
    bindVisualLab2(extra);
    bindVisualLab5(extra);
    bindVisualLab9(extra);
    bindVisualLab10(extra);
  }

  document.addEventListener("DOMContentLoaded", initVisualLabsExtraUi);
})(typeof globalThis !== "undefined" ? globalThis : window);
