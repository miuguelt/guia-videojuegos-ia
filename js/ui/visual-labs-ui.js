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
    sky: "#38bdf8",
    wall: "#3f5348"
  };

  function createControlRow(targetEl, id, buttonsHtml, statusText) {
    let row = document.getElementById(id);
    if (!row && targetEl && targetEl.parentNode) {
      row = document.createElement("div");
      row.id = id;
      row.className = "visual-lab-controls";
      row.innerHTML = buttonsHtml;
      targetEl.parentNode.insertBefore(row, targetEl.nextSibling);
    }
    if (row && statusText !== undefined) {
      const statusEl = row.querySelector("[data-visual-status]");
      if (statusEl) statusEl.textContent = statusText;
    }
    return row;
  }

  function updateStatusBox(boxEl, status, title, message) {
    if (!boxEl) return;
    boxEl.setAttribute("data-state", status || "reset");
    const strongEl = boxEl.querySelector("strong");
    const msgEl = boxEl.querySelector("p");
    if (strongEl && msgEl) {
      strongEl.textContent = title || "";
      msgEl.textContent = message || "";
    } else {
      boxEl.textContent = title ? `${title}: ${message}` : message || "";
    }
  }

  /* =========================================================
     M1: Comparativa visual deltaTime (30 / 60 / 144 FPS)
     ========================================================= */
  function bindVisualLab1(vis) {
    const canvas = document.getElementById("lab1-visual-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const speedInput = document.getElementById("lab1-speed");
    const deltaSelect = document.getElementById("lab1-delta");

    function readSpeed() {
      const val = speedInput ? Number(speedInput.value) : 210;
      return Number.isFinite(val) && val > 0 ? val : 210;
    }

    let state = vis.createDeltaVisualState({ speedPxPerSec: readSpeed(), trackLength: 420 });
    let animating = false;
    let rafId = 0;
    let lastTs = 0;

    // Avanza 1 segundo por defecto para mostrar la diferencia desde el primer vistazo
    vis.stepDeltaVisualState(state, 0.25);
    vis.stepDeltaVisualState(state, 0.25);
    vis.stepDeltaVisualState(state, 0.25);
    vis.stepDeltaVisualState(state, 0.25);

    const row = createControlRow(
      canvas,
      "lab1-visual-controls",
      '<div class="btn-row">' +
        '<button type="button" class="btn btn-primary" id="lab1-visual-play">Animar comparación en vivo</button>' +
        '<button type="button" class="btn" id="lab1-visual-step">Avanzar +0,25 s</button>' +
        '<button type="button" class="btn" id="lab1-visual-reset">Reiniciar pista</button>' +
      "</div>" +
      '<p class="visual-lab-status" data-visual-status aria-live="polite"></p>'
    );

    const playBtn = document.getElementById("lab1-visual-play");
    const stepBtn = document.getElementById("lab1-visual-step");
    const resetBtn = document.getElementById("lab1-visual-reset");
    const statusEl = row ? row.querySelector("[data-visual-status]") : null;

    function render() {
      const w = canvas.width;
      const h = canvas.height;
      const useDelta = !deltaSelect || deltaSelect.value === "si";
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = PALETTE.bg;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = PALETTE.ink;
      ctx.font = "600 12px system-ui, sans-serif";
      ctx.fillText(
        useDelta
          ? "Modo activo: CON deltaTime (los 3 monitores empatan)"
          : "Modo activo: SIN deltaTime (144 FPS avanza 4.8x más rápido que 30 FPS)",
        14,
        20
      );

      const trackStart = 110;
      const trackWidth = w - 140;
      const scale = trackWidth / state.trackLength;

      state.lanes.forEach((lane, idx) => {
        const yBase = 48 + idx * 46;
        ctx.fillStyle = PALETTE.ink;
        ctx.font = "700 12px system-ui, sans-serif";
        ctx.fillText(lane.label, 14, yBase + 16);

        ctx.strokeStyle = PALETTE.border;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(trackStart, yBase + 12);
        ctx.lineTo(trackStart + trackWidth, yBase + 12);
        ctx.stroke();

        // Marcador sin deltaTime (ámbar/rojo)
        const noX = trackStart + lane.noDeltaX * scale;
        ctx.fillStyle = useDelta ? "rgba(158, 42, 43, 0.35)" : PALETTE.err;
        ctx.beginPath();
        ctx.arc(noX, yBase + 6, 7, 0, Math.PI * 2);
        ctx.fill();

        // Marcador con deltaTime (verde salvia)
        const yesX = trackStart + lane.withDeltaX * scale;
        ctx.fillStyle = useDelta ? PALETTE.accentStrong : "rgba(37, 100, 69, 0.45)";
        ctx.beginPath();
        ctx.arc(yesX, yBase + 19, 8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = PALETTE.muted;
        ctx.font = "11px Consolas, monospace";
        ctx.fillText(
          `sin Δ: ${Math.round(lane.noDeltaDistance)} px | con Δ: ${Math.round(lane.withDeltaDistance)} px`,
          trackStart,
          yBase + 34
        );
      });

      if (statusEl) {
        statusEl.textContent = `Tiempo simulado: ${state.elapsed.toFixed(2)} s · Verde: con deltaTime · Rojo: sin deltaTime.`;
      }
    }

    function stopAnim() {
      animating = false;
      if (rafId) {
        globalScope.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (playBtn) playBtn.textContent = "Animar comparación en vivo";
    }

    function frame(ts) {
      if (!animating) return;
      const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;
      vis.stepDeltaVisualState(state, dt);
      render();
      rafId = globalScope.requestAnimationFrame(frame);
    }

    function resetTrack(preAdvanceSec) {
      stopAnim();
      state = vis.createDeltaVisualState({ speedPxPerSec: readSpeed(), trackLength: 420 });
      if (preAdvanceSec > 0) {
        vis.stepDeltaVisualState(state, 0.25);
        vis.stepDeltaVisualState(state, 0.25);
      }
      render();
    }

    if (playBtn) {
      playBtn.addEventListener("click", () => {
        if (animating) {
          stopAnim();
          return;
        }
        animating = true;
        lastTs = 0;
        playBtn.textContent = "Pausar animación";
        rafId = globalScope.requestAnimationFrame(frame);
      });
    }
    if (stepBtn) {
      stepBtn.addEventListener("click", () => {
        stopAnim();
        state.speedPxPerSec = readSpeed();
        vis.stepDeltaVisualState(state, 0.25);
        render();
      });
    }
    if (resetBtn) resetBtn.addEventListener("click", () => resetTrack(0));
    if (speedInput) speedInput.addEventListener("input", () => resetTrack(0.5));
    if (deltaSelect) deltaSelect.addEventListener("change", render);

    ["lab1-run", "lab1-bad", "lab1-reset"].forEach((btnId) => {
      const btn = document.getElementById(btnId);
      if (btn) {
        btn.addEventListener("click", () => {
          if (btnId === "lab1-reset") resetTrack(0.5);
          else {
            state.speedPxPerSec = readSpeed();
            render();
          }
        });
      }
    });

    render();
  }

  /* =========================================================
     M3: Constructor visual de nivel 8x5 + evaluación BFS
     ========================================================= */
  function normalizeLevelTool(tool) {
    const t = String(tool || "").trim().toLowerCase();
    if (t === "suelo") return "vacio";
    if (t === "meta") return "salida";
    if (t === "jugador") return "inicio";
    return t || "muro";
  }

  function bindVisualLab3(vis) {
    const canvas = document.getElementById("lab3-level-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let levelState = vis.createLevelGridState();
    let activeTool = "muro";
    let evalResult = vis.evaluateLevelGrid(levelState.cells);

    const statusEl = document.querySelector("[data-level-status]");
    const toolButtons = Array.from(document.querySelectorAll("[data-level-tool]"));

    function updateToolButtons() {
      toolButtons.forEach((btn) => {
        const mapped = normalizeLevelTool(btn.getAttribute("data-level-tool"));
        const isSelected = mapped === activeTool;
        btn.classList.toggle("btn-primary", isSelected);
        btn.setAttribute("aria-pressed", String(isSelected));
      });
    }

    function render() {
      const w = canvas.width;
      const h = canvas.height;
      const cellW = w / levelState.cols;
      const cellH = h / levelState.rows;
      const pathSet = new Set(evalResult.path || []);

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = PALETTE.bg;
      ctx.fillRect(0, 0, w, h);

      for (let r = 0; r < levelState.rows; r += 1) {
        for (let c = 0; c < levelState.cols; c += 1) {
          const idx = r * levelState.cols + c;
          const kind = levelState.cells[idx];
          const x = c * cellW;
          const y = r * cellH;

          ctx.fillStyle = pathSet.has(idx) ? "#d8efe1" : PALETTE.surface;
          ctx.fillRect(x + 2, y + 2, cellW - 4, cellH - 4);
          ctx.strokeStyle = PALETTE.border;
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 2, y + 2, cellW - 4, cellH - 4);

          const cx = x + cellW / 2;
          const cy = y + cellH / 2;
          ctx.font = "700 11px system-ui, sans-serif";
          ctx.textAlign = "center";

          if (kind === "muro") {
            ctx.fillStyle = PALETTE.wall;
            ctx.fillRect(x + 4, y + 4, cellW - 8, cellH - 8);
            ctx.fillStyle = "#ffffff";
            ctx.fillText("MURO", cx, cy + 4);
          } else if (kind === "inicio") {
            ctx.fillStyle = PALETTE.accentStrong;
            ctx.beginPath();
            ctx.arc(cx, cy, Math.min(cellW, cellH) * 0.28, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#ffffff";
            ctx.fillText("INICIO", cx, cy + 4);
          } else if (kind === "cristal") {
            ctx.fillStyle = PALETTE.sky;
            ctx.beginPath();
            ctx.moveTo(cx, cy - 14);
            ctx.lineTo(cx + 12, cy);
            ctx.lineTo(cx, cy + 14);
            ctx.lineTo(cx - 12, cy);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = PALETTE.ink;
            ctx.fillText("C", cx, cy + 4);
          } else if (kind === "dron") {
            ctx.fillStyle = PALETTE.err;
            ctx.beginPath();
            ctx.arc(cx, cy, Math.min(cellW, cellH) * 0.28, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#ffffff";
            ctx.fillText("DRON", cx, cy + 4);
          } else if (kind === "salida") {
            ctx.fillStyle = PALETTE.amber;
            ctx.fillRect(cx - 14, cy - 14, 28, 28);
            ctx.fillStyle = PALETTE.ink;
            ctx.fillText("META", cx, cy + 4);
          }
        }
      }
      ctx.textAlign = "start";

      if (statusEl) {
        updateStatusBox(statusEl, evalResult.status, evalResult.title, evalResult.message);
      }
    }

    toolButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeTool = normalizeLevelTool(btn.getAttribute("data-level-tool"));
        updateToolButtons();
      });
    });

    canvas.addEventListener("click", (ev) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / Math.max(1, rect.width);
      const scaleY = canvas.height / Math.max(1, rect.height);
      const col = Math.floor(((ev.clientX - rect.left) * scaleX) / (canvas.width / levelState.cols));
      const row = Math.floor(((ev.clientY - rect.top) * scaleY) / (canvas.height / levelState.rows));
      if (col < 0 || col >= levelState.cols || row < 0 || row >= levelState.rows) return;
      const idx = row * levelState.cols + col;

      if (activeTool === "inicio" || activeTool === "salida") {
        levelState.cells = levelState.cells.map((c) => (c === activeTool ? "vacio" : c));
      }
      levelState.cells[idx] = levelState.cells[idx] === activeTool ? "vacio" : activeTool;
      evalResult = vis.evaluateLevelGrid(levelState.cells);
      render();
    });

    const evalBtn = document.getElementById("lab3-level-eval");
    if (evalBtn) {
      evalBtn.addEventListener("click", () => {
        evalResult = vis.evaluateLevelGrid(levelState.cells);
        render();
      });
    }

    const exportBtn = document.getElementById("lab3-level-export");
    const exportBox = document.getElementById("lab3-level-export-box");
    if (exportBtn && exportBox && typeof vis.exportLevelGridSketch === "function") {
      exportBtn.addEventListener("click", () => {
        const sketch = vis.exportLevelGridSketch(levelState.cells, 120);
        if (sketch.status === "vacio") {
          exportBox.hidden = true;
          exportBox.textContent = "";
          if (statusEl) {
            updateStatusBox(statusEl, "vacio", sketch.title, sketch.message);
          }
          return;
        }
        const combined = `Rejilla ASCII (8x5):\n${sketch.ascii}\n\nJSON de coordenadas (120 px/celda):\n${sketch.json}`;
        exportBox.textContent = combined;
        exportBox.hidden = false;
        if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
          navigator.clipboard.writeText(combined).catch(() => {});
        }
        if (statusEl) {
          updateStatusBox(statusEl, sketch.status, sketch.title, sketch.message);
        }
      });
    }

    const resetBtn = document.getElementById("lab3-level-reset");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        levelState = vis.createLevelGridState();
        evalResult = vis.evaluateLevelGrid(levelState.cells);
        if (exportBox) {
          exportBox.hidden = true;
          exportBox.textContent = "";
        }
        render();
      });
    }

    updateToolButtons();
    render();
  }

  /* =========================================================
     M4: Vista previa de sprite/paleta + demo Web Audio
     ========================================================= */
  function parsePaletteColors(raw) {
    const matches = String(raw || "").match(/#[0-9a-fA-F]{3,6}/g);
    return matches && matches.length > 0 ? matches.slice(0, 6) : ["#407156", "#F6F8F5", "#F59E0B", "#38BDF8", "#1B2A22"];
  }

  function playCrystalTone(isCoherent) {
    const AudioCtx = globalScope.AudioContext || globalScope.webkitAudioContext;
    if (!AudioCtx) return false;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = isCoherent ? "triangle" : "sawtooth";
    osc.frequency.setValueAtTime(isCoherent ? 660 : 180, now);
    osc.frequency.exponentialRampToValueAtTime(isCoherent ? 990 : 120, now + 0.16);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);
    return true;
  }

  function bindVisualLab4() {
    const preview = document.getElementById("lab4-sprite-preview");
    const audioBtn = document.getElementById("lab4-audio-demo");
    if (!preview && !audioBtn) return;

    const styleEl = document.getElementById("lab4-style");
    const gridEl = document.getElementById("lab4-grid");
    const paletteEl = document.getElementById("lab4-palette");
    const audioEl = document.getElementById("lab4-audio");

    function renderPreview() {
      if (!preview) return;
      const colors = parsePaletteColors(paletteEl ? paletteEl.value : "");
      const primary = colors[0] || "#407156";
      const accent = colors[2] || "#F59E0B";
      const crystal = colors[3] || "#38BDF8";
      const isMixed =
        (styleEl && styleEl.value === "mezcla-ia-realista-pixel") ||
        (gridEl && gridEl.value === "mixta-sin-escala");

      const swatches = colors
        .map(
          (hex) =>
            `<span class="visual-swatch"><i style="background:${hex}"></i><code>${hex}</code></span>`
        )
        .join("");

      const guardianSize = isMixed ? 64 : 48;
      const crystalSize = isMixed ? 24 : 32;
      const audioLabel = audioEl ? audioEl.value.toUpperCase() : "WAV";

      preview.innerHTML =
        `<div class="visual-preview-stage">` +
          `<svg width="240" height="86" viewBox="0 0 240 86" role="img" aria-label="Vista previa de escala y paleta del juego">` +
            `<rect x="4" y="4" width="232" height="78" rx="8" fill="#eef3ef" stroke="#b8cabf"/>` +
            `<rect x="26" y="${72 - guardianSize}" width="${guardianSize}" height="${guardianSize}" rx="6" fill="${primary}" stroke="#1b2a22" stroke-width="2"/>` +
            `<circle cx="${26 + guardianSize * 0.65}" cy="${72 - guardianSize * 0.68}" r="5" fill="${accent}"/>` +
            `<polygon points="154,${44 - crystalSize / 2} ${154 + crystalSize / 2},44 154,${44 + crystalSize / 2} ${154 - crystalSize / 2},44" fill="${crystal}" stroke="#1b2a22" stroke-width="2"/>` +
            `<text x="190" y="34" font-size="11" font-family="sans-serif" fill="#1b2a22">${isMixed ? "Escala rota" : "32/48 px"}</text>` +
            `<text x="190" y="54" font-size="11" font-family="monospace" fill="#4a5f53">${audioLabel}</text>` +
          `</svg>` +
          `<div class="visual-swatch-row">${swatches}</div>` +
        `</div>`;
    }

    [styleEl, gridEl, paletteEl, audioEl].forEach((el) => {
      if (el) el.addEventListener("input", renderPreview);
      if (el) el.addEventListener("change", renderPreview);
    });
    ["lab4-run", "lab4-bad", "lab4-empty", "lab4-reset"].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) btn.addEventListener("click", renderPreview);
    });

    if (audioBtn) {
      audioBtn.addEventListener("click", () => {
        const isCoherent = !styleEl || styleEl.value !== "mezcla-ia-realista-pixel";
        const played = playCrystalTone(isCoherent);
        if (preview) {
          let note = preview.querySelector("[data-audio-note]");
          if (!note) {
            note = document.createElement("p");
            note.className = "visual-lab-status";
            note.setAttribute("data-audio-note", "");
            preview.appendChild(note);
          }
          note.textContent = played
            ? isCoherent
              ? "Tono de cristal reproducido con Web Audio API (660 Hz -> 990 Hz, sin archivos externos)."
              : "Tono disonante reproducido para evidenciar estilo inconsistente."
            : "Tu navegador no habilitó Web Audio API en esta sesión.";
        }
      });
    }

    renderPreview();
  }

  function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = String(text || "").split(/\s+/).filter(Boolean);
    let line = "";
    let offsetY = y;
    for (let i = 0; i < words.length; i += 1) {
      const testLine = line ? `${line} ${words[i]}` : words[i];
      if (ctx.measureText(testLine).width > maxWidth && line) {
        ctx.fillText(line, x, offsetY);
        line = words[i];
        offsetY += lineHeight;
      } else {
        line = testLine;
      }
    }
    if (line) ctx.fillText(line, x, offsetY);
  }

  /* =========================================================
     M6: Flujo visual de colisión y señales
     ========================================================= */
  function bindVisualLab6(vis) {
    const canvas = document.getElementById("lab6-signals-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const stepOrder = ["cristal", "nivel_base", "estadojuego", "hud"];
    let currentStepIdx = 0;
    let currentFlow = vis.computeSignalFlowStep(stepOrder[currentStepIdx]);

    function draw() {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = PALETTE.bg;
      ctx.fillRect(0, 0, w, h);

      // 1. Líneas de enlace entre nodos
      currentFlow.links.forEach((link, idx) => {
        const fromNode = currentFlow.nodes[idx];
        const toNode = currentFlow.nodes[idx + 1];
        const x1 = fromNode.x + fromNode.w;
        const y1 = fromNode.y + fromNode.h / 2;
        const x2 = toNode.x;
        const y2 = toNode.y + toNode.h / 2;

        ctx.strokeStyle = link.active ? PALETTE.accentStrong : PALETTE.border;
        ctx.lineWidth = link.active ? 3 : 2;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        // Punta de flecha pequeña
        ctx.fillStyle = link.active ? PALETTE.accentStrong : PALETTE.border;
        ctx.beginPath();
        ctx.moveTo(x2, y2);
        ctx.lineTo(x2 - 6, y2 - 4);
        ctx.lineTo(x2 - 6, y2 + 4);
        ctx.closePath();
        ctx.fill();
      });

      // 2. Cajas de nodos con texto centrado en dos líneas (nunca toca bordes)
      currentFlow.nodes.forEach((node) => {
        ctx.fillStyle = node.active ? PALETTE.accentStrong : node.passed ? "#d8efe1" : PALETTE.surface;
        ctx.fillRect(node.x, node.y, node.w, node.h);
        ctx.strokeStyle = node.active ? PALETTE.ink : PALETTE.accent;
        ctx.lineWidth = node.active ? 2.5 : 1.5;
        ctx.strokeRect(node.x, node.y, node.w, node.h);

        ctx.fillStyle = node.active ? "#ffffff" : PALETTE.ink;
        ctx.textAlign = "center";
        const parts = node.label.split(" (");
        const cx = node.x + node.w / 2;
        if (parts.length === 2) {
          ctx.font = "700 11px system-ui, sans-serif";
          ctx.fillText(parts[0], cx, node.y + 27);
          ctx.font = "600 10px Consolas, monospace";
          ctx.fillText(`(${parts[1]}`, cx, node.y + 44);
        } else {
          ctx.font = "700 11px system-ui, sans-serif";
          ctx.fillText(node.label, cx, node.y + 36);
        }
        ctx.textAlign = "start";
      });

      // 3. Píldoras de señales encima/debajo de las conexiones (sin solapar cajas)
      currentFlow.links.forEach((link, idx) => {
        const fromNode = currentFlow.nodes[idx];
        const toNode = currentFlow.nodes[idx + 1];
        const midX = (fromNode.x + fromNode.w + toNode.x) / 2;
        const pillY = idx % 2 === 0 ? 18 : 124;

        ctx.font = "600 10px Consolas, monospace";
        const labelW = ctx.measureText(link.signal).width + 12;
        const clampedX = Math.max(labelW / 2 + 8, Math.min(w - labelW / 2 - 8, midX));
        ctx.fillStyle = link.active ? "#ffffff" : PALETTE.bg;
        ctx.fillRect(clampedX - labelW / 2, pillY - 11, labelW, 16);
        ctx.strokeStyle = link.active ? PALETTE.accentStrong : PALETTE.border;
        ctx.lineWidth = 1;
        ctx.strokeRect(clampedX - labelW / 2, pillY - 11, labelW, 16);
        ctx.fillStyle = link.active ? PALETTE.accentStrong : PALETTE.muted;
        ctx.textAlign = "center";
        ctx.fillText(link.signal, clampedX, pillY + 1);
        ctx.textAlign = "start";
      });

      // 4. Cajas de colisión Area2D
      const pBox = currentFlow.collisionBox.playerBox;
      const cBox = currentFlow.collisionBox.crystalBox;
      ctx.fillStyle = "rgba(64, 113, 86, 0.25)";
      ctx.fillRect(pBox.x, pBox.y, pBox.w, pBox.h);
      ctx.strokeStyle = PALETTE.accentStrong;
      ctx.strokeRect(pBox.x, pBox.y, pBox.w, pBox.h);

      ctx.fillStyle = "rgba(56, 189, 248, 0.35)";
      ctx.fillRect(cBox.x, cBox.y, cBox.w, cBox.h);
      ctx.strokeStyle = PALETTE.ink;
      ctx.strokeRect(cBox.x, cBox.y, cBox.w, cBox.h);

      ctx.fillStyle = PALETTE.ink;
      ctx.font = "600 11px system-ui, sans-serif";
      wrapCanvasText(ctx, currentFlow.message, 150, 152, w - 166, 15);
      updateStatusBox(
        document.getElementById("lab6-signals-status"),
        currentFlow.status,
        currentFlow.title,
        currentFlow.message
      );
    }

    const stepButtons = Array.from(document.querySelectorAll("[data-signal-step]"));

    function syncSignalButtons() {
      stepButtons.forEach((btn, idx) => {
        const val = btn.getAttribute("data-signal-step") || "";
        const num = Number(val);
        const btnIdx = Number.isInteger(num) ? num : stepOrder.indexOf(val);
        const isSelected = btnIdx >= 0 ? btnIdx === currentStepIdx : idx === currentStepIdx;
        btn.classList.toggle("btn-primary", isSelected);
        btn.setAttribute("aria-pressed", String(isSelected));
      });
    }

    stepButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = btn.getAttribute("data-signal-step") || "";
        const num = Number(val);
        const nodeId = Number.isInteger(num) && stepOrder[num] ? stepOrder[num] : val;
        currentFlow = vis.computeSignalFlowStep(nodeId);
        if (currentFlow.activeIndex >= 0) currentStepIdx = currentFlow.activeIndex;
        syncSignalButtons();
        draw();
      });
    });

    const animBtn = document.getElementById("lab6-signals-animate");
    if (animBtn) {
      animBtn.addEventListener("click", () => {
        currentStepIdx = (currentStepIdx + 1) % stepOrder.length;
        currentFlow = vis.computeSignalFlowStep(stepOrder[currentStepIdx]);
        syncSignalButtons();
        draw();
      });
    }

    syncSignalButtons();
    draw();
  }

  /* =========================================================
     M7: Arena visual de Game Feel
     ========================================================= */
  function bindVisualLab7(vis) {
    const canvas = document.getElementById("lab7-feel-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const pSpdEl = document.getElementById("lab7-player-speed");
    const dSpdEl = document.getElementById("lab7-drone-speed");
    const invEl = document.getElementById("lab7-invuln");

    function readConfig() {
      return {
        playerSpeed: pSpdEl ? Number(pSpdEl.value) : 210,
        droneSpeed: dSpdEl ? Number(dSpdEl.value) : 135,
        invulnSeconds: invEl ? Number(invEl.value) : 1.1,
        cameraSmoothing: 6
      };
    }

    let state = vis.createFeelArenaState(readConfig());
    let playing = false;
    let rafId = 0;
    let lastTs = 0;

    const playBtn = document.getElementById("lab7-feel-play");
    const hitBtn = document.getElementById("lab7-feel-hit");
    const resetBtn = document.getElementById("lab7-feel-reset");

    function draw() {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = PALETTE.bg;
      ctx.fillRect(0, 0, w, h);

      // Marco de cámara suave
      ctx.strokeStyle = PALETTE.accent;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(state.camera.x - 86, 48, 172, 114);
      ctx.setLineDash([]);

      // Línea base de arena
      ctx.strokeStyle = PALETTE.border;
      ctx.beginPath();
      ctx.moveTo(40, 134);
      ctx.lineTo(w - 40, 134);
      ctx.stroke();

      // Jugador con parpadeo de invulnerabilidad
      ctx.save();
      ctx.globalAlpha = state.player.blinkVisible ? 1 : 0.3;
      ctx.fillStyle = PALETTE.accentStrong;
      ctx.beginPath();
      ctx.arc(state.player.x, state.player.y, state.player.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Dron
      ctx.fillStyle = PALETTE.err;
      ctx.beginPath();
      ctx.arc(state.drone.x, state.drone.y, state.drone.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = PALETTE.ink;
      ctx.font = "600 12px system-ui, sans-serif";
      ctx.fillText(state.message, 16, 24);
      ctx.fillStyle = PALETTE.muted;
      ctx.font = "11px Consolas, monospace";
      ctx.fillText(
        `Impactos: ${state.player.hits} · Invulnerabilidad: ${state.player.invuln.toFixed(2)} s · Marco punteado = Camera2D`,
        16,
        182
      );
      updateStatusBox(
        document.getElementById("lab7-feel-status"),
        state.status,
        state.fairBalance ? "Game Feel equilibrado" : "Ajusta el balanceo",
        `${state.message} Impactos: ${state.player.hits}.`
      );
    }

    function stopAnim() {
      playing = false;
      if (rafId) {
        globalScope.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (playBtn) playBtn.textContent = "Probar arena Game Feel";
    }

    function frame(ts) {
      if (!playing) return;
      const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;
      vis.stepFeelArena(state, readConfig(), dt);
      draw();
      rafId = globalScope.requestAnimationFrame(frame);
    }

    if (playBtn) {
      playBtn.addEventListener("click", () => {
        if (playing) {
          stopAnim();
          return;
        }
        playing = true;
        lastTs = 0;
        playBtn.textContent = "Pausar arena";
        rafId = globalScope.requestAnimationFrame(frame);
      });
    }

    if (hitBtn) {
      hitBtn.addEventListener("click", () => {
        const cfg = readConfig();
        state.player.invuln = Math.max(0, cfg.invulnSeconds);
        state.player.hits += 1;
        state.player.blinkVisible = false;
        vis.stepFeelArena(state, cfg, 0.05);
        draw();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        stopAnim();
        state = vis.createFeelArenaState(readConfig());
        draw();
      });
    }

    [pSpdEl, dSpdEl, invEl].forEach((el) => {
      if (el) {
        el.addEventListener("input", () => {
          vis.stepFeelArena(state, readConfig(), 0.016);
          draw();
        });
      }
    });

    draw();
  }

  /* =========================================================
     M8: Proyección SpringArm3D y ejes X/Y/Z
     ========================================================= */
  function bindVisualLab8(vis) {
    const canvas = document.getElementById("lab8-springarm-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const angleEl = document.getElementById("lab8-arm-angle");
    const wallEl = document.getElementById("lab8-arm-wall");
    const lenEl = document.getElementById("lab8-arm-len");

    function render() {
      const angle = angleEl ? Number(angleEl.value) : 28;
      const wallDist = wallEl ? Number(wallEl.value) : 3.2;
      const maxLen = lenEl ? Number(lenEl.value) : 5.0;
      const proj = vis.computeSpringArmProjection(angle, wallDist, maxLen);

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = PALETTE.bg;
      ctx.fillRect(0, 0, w, h);

      const originX = 430;
      const originY = 148;
      const pxPerMeter = 48;

      // Ejes 3D didácticos (X rojo, Y verde, Z azul)
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#dc2626";
      ctx.beginPath();
      ctx.moveTo(40, 54);
      ctx.lineTo(84, 54);
      ctx.stroke();
      ctx.fillStyle = "#dc2626";
      ctx.font = "700 11px sans-serif";
      ctx.fillText("+X", 88, 58);

      ctx.strokeStyle = "#16a34a";
      ctx.beginPath();
      ctx.moveTo(40, 54);
      ctx.lineTo(40, 16);
      ctx.stroke();
      ctx.fillStyle = "#16a34a";
      ctx.fillText("+Y", 46, 22);

      ctx.strokeStyle = "#2563eb";
      ctx.beginPath();
      ctx.moveTo(40, 54);
      ctx.lineTo(18, 76);
      ctx.stroke();
      ctx.fillStyle = "#2563eb";
      ctx.fillText("+Z", 12, 90);

      // Suelo y pivote del jugador
      ctx.strokeStyle = PALETTE.border;
      ctx.beginPath();
      ctx.moveTo(20, originY + 18);
      ctx.lineTo(w - 20, originY + 18);
      ctx.stroke();

      ctx.fillStyle = PALETTE.accentStrong;
      ctx.fillRect(originX - 10, originY - 18, 20, 36);

      if (proj.status === "valido") {
        const wallX = originX - wallDist * pxPerMeter;
        ctx.fillStyle = PALETTE.wall;
        ctx.fillRect(wallX - 16, 24, 16, originY - 6);

        const fixedX = originX + proj.fixedPos.x * pxPerMeter;
        const fixedY = originY - proj.fixedPos.y * pxPerMeter;
        ctx.strokeStyle = PALETTE.err;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(originX, originY - 10);
        ctx.lineTo(fixedX, fixedY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = PALETTE.err;
        ctx.beginPath();
        ctx.arc(fixedX, fixedY, 6, 0, Math.PI * 2);
        ctx.fill();

        const springX = originX + proj.springPos.x * pxPerMeter;
        const springY = originY - proj.springPos.y * pxPerMeter;
        ctx.strokeStyle = PALETTE.accentStrong;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(originX, originY - 10);
        ctx.lineTo(springX, springY);
        ctx.stroke();
        ctx.fillStyle = PALETTE.accentStrong;
        ctx.beginPath();
        ctx.arc(springX, springY, 7, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = PALETTE.ink;
      ctx.font = "600 12px system-ui, sans-serif";
      ctx.fillText(proj.message, 120, 24);
      updateStatusBox(
        document.getElementById("lab8-springarm-status"),
        proj.status,
        proj.title,
        proj.message
      );
    }

    [angleEl, wallEl, lenEl].forEach((el) => {
      if (el) el.addEventListener("input", render);
    });
    render();
  }

  /* =========================================================
     M11: Tablero táctico RayCast2D + ruta A*
     ========================================================= */
  function bindVisualLab11(vis) {
    const canvas = document.getElementById("lab11-ai-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let grid = vis.createAiGridState();
    let result = vis.computeAiTacticalPath(grid, grid.drone, grid.player);

    function render() {
      const w = canvas.width;
      const h = canvas.height;
      const topOffset = 28;
      const cellW = w / grid.cols;
      const cellH = (h - topOffset) / grid.rows;
      const wallSet = new Set(grid.walls.map((wall) => `${wall.x},${wall.y}`));
      const pathSet = new Set(result.path.map((pt) => `${pt.x},${pt.y}`));

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = PALETTE.bg;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = PALETTE.ink;
      ctx.font = "600 12px system-ui, sans-serif";
      ctx.fillText(result.message, 10, 18);

      for (let r = 0; r < grid.rows; r += 1) {
        for (let c = 0; c < grid.cols; c += 1) {
          const x = c * cellW;
          const y = topOffset + r * cellH;
          const key = `${c},${r}`;
          ctx.fillStyle = wallSet.has(key) ? PALETTE.wall : pathSet.has(key) ? "#d8efe1" : PALETTE.surface;
          ctx.fillRect(x + 1.5, y + 1.5, cellW - 3, cellH - 3);
          ctx.strokeStyle = PALETTE.border;
          ctx.strokeRect(x + 1.5, y + 1.5, cellW - 3, cellH - 3);
        }
      }

      // Línea RayCast2D
      const dx = (grid.drone.x + 0.5) * cellW;
      const dy = topOffset + (grid.drone.y + 0.5) * cellH;
      const endPt = result.blockedAt || grid.player;
      const ex = (endPt.x + 0.5) * cellW;
      const ey = topOffset + (endPt.y + 0.5) * cellH;
      ctx.strokeStyle = result.hasLineOfSight ? PALETTE.amber : PALETTE.err;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(dx, dy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.setLineDash([]);

      // Ruta A*
      if (result.path.length > 1) {
        ctx.strokeStyle = PALETTE.accentStrong;
        ctx.lineWidth = 3;
        ctx.beginPath();
        result.path.forEach((pt, idx) => {
          const px = (pt.x + 0.5) * cellW;
          const py = topOffset + (pt.y + 0.5) * cellH;
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();
      }

      // Dron y Guardiana
      ctx.fillStyle = PALETTE.err;
      ctx.beginPath();
      ctx.arc(dx, dy, 10, 0, Math.PI * 2);
      ctx.fill();

      const px = (grid.player.x + 0.5) * cellW;
      const py = topOffset + (grid.player.y + 0.5) * cellH;
      ctx.fillStyle = PALETTE.accentStrong;
      ctx.beginPath();
      ctx.arc(px, py, 10, 0, Math.PI * 2);
      ctx.fill();

      updateStatusBox(
        document.getElementById("lab11-ai-status"),
        result.status,
        `Estado IA: ${result.aiState}`,
        result.message
      );
    }

    canvas.addEventListener("click", (ev) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / Math.max(1, rect.width);
      const scaleY = canvas.height / Math.max(1, rect.height);
      const topOffset = 28;
      const col = Math.floor(((ev.clientX - rect.left) * scaleX) / (canvas.width / grid.cols));
      const row = Math.floor(((ev.clientY - rect.top) * scaleY - topOffset) / ((canvas.height - topOffset) / grid.rows));
      if (col < 0 || col >= grid.cols || row < 0 || row >= grid.rows) return;
      if ((col === grid.drone.x && row === grid.drone.y) || (col === grid.player.x && row === grid.player.y)) return;

      const idx = grid.walls.findIndex((w) => w.x === col && w.y === row);
      if (idx >= 0) grid.walls.splice(idx, 1);
      else grid.walls.push({ x: col, y: row });
      result = vis.computeAiTacticalPath(grid, grid.drone, grid.player);
      render();
    });

    const wallBtn = document.getElementById("lab11-ai-wall");
    if (wallBtn) {
      wallBtn.addEventListener("click", () => {
        const idx = grid.walls.findIndex((w) => w.x === 4 && w.y === 2);
        if (idx >= 0) grid.walls.splice(idx, 1);
        else grid.walls.push({ x: 4, y: 2 });
        result = vis.computeAiTacticalPath(grid, grid.drone, grid.player);
        render();
      });
    }

    const stepBtn = document.getElementById("lab11-ai-step");
    if (stepBtn) {
      stepBtn.addEventListener("click", () => {
        if (result.path.length > 1) {
          grid.drone = { x: result.path[1].x, y: result.path[1].y };
          result = vis.computeAiTacticalPath(grid, grid.drone, grid.player);
          render();
        }
      });
    }

    const resetBtn = document.getElementById("lab11-ai-reset");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        grid = vis.createAiGridState();
        result = vis.computeAiTacticalPath(grid, grid.drone, grid.player);
        render();
      });
    }

    render();
  }

  function bindVisualLab1Vectors(vis) {
    const canvas = document.getElementById("lab1-vectors-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const normCheck = document.getElementById("lab1-vec-norm");
    const statusBox = document.getElementById("lab1-vec-status");
    const dirState = { x: 1, y: 1 };

    function render() {
      const w = canvas.width;
      const h = canvas.height;
      const normalize = !normCheck || normCheck.checked;
      const res = vis.computeVectorExploration(dirState.x, dirState.y, 210, normalize);

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = PALETTE.bg;
      ctx.fillRect(0, 0, w, h);

      // Ejes de pantalla Godot 2D: (0,0) arriba-izquierda, +X derecha, +Y abajo
      ctx.fillStyle = PALETTE.muted;
      ctx.font = "600 11px Consolas, monospace";
      ctx.fillText("(0, 0) esquina superior izquierda", 12, 18);
      ctx.fillText("+X (derecha)", w - 102, 18);
      ctx.fillText("+Y (abajo)", 12, h - 10);

      const cx = Math.round(w * 0.48);
      const cy = Math.round(h * 0.52);
      ctx.strokeStyle = PALETTE.border;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx - 110, cy);
      ctx.lineTo(cx + 110, cy);
      ctx.moveTo(cx, cy - 65);
      ctx.lineTo(cx, cy + 65);
      ctx.stroke();

      // Círculo unitario de referencia (rapidez justa = 210 px/s)
      ctx.strokeStyle = PALETTE.accent;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(cx, cy, 48, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Flecha del vector resultante
      if (res.rawLen > 0) {
        const endX = cx + res.dirX * 48;
        const endY = cy + res.dirY * 48;
        ctx.strokeStyle = res.status === "invalido" ? PALETTE.err : PALETTE.accentStrong;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(endX, endY);
        ctx.stroke();

        ctx.fillStyle = res.status === "invalido" ? PALETTE.err : PALETTE.accentStrong;
        ctx.beginPath();
        ctx.arc(endX, endY, 6, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = PALETTE.accentStrong;
      ctx.beginPath();
      ctx.arc(cx, cy, 7, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = PALETTE.ink;
      ctx.font = "600 12px Consolas, monospace";
      ctx.fillText(`velocity = (${res.vx}, ${res.vy}) px/s`, w - 220, h - 28);
      ctx.fillText(`rapidez real = ${res.effectiveSpeed} px/s`, w - 220, h - 12);

      if (statusBox) updateStatusBox(statusBox, res.status, res.title, res.message);
    }

    document.querySelectorAll("[data-vec-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [x, y] = (btn.getAttribute("data-vec-preset") || "1,0").split(",").map(Number);
        dirState.x = x;
        dirState.y = y;
        render();
      });
    });
    if (normCheck) normCheck.addEventListener("change", render);
    render();
  }

  function bindVisualLab6Layers(vis) {
    const canvas = document.getElementById("lab6-layers-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const targetSel = document.getElementById("lab6-layer-target");
    const statusBox = document.getElementById("lab6-layers-status");
    const maskChecks = Array.from(document.querySelectorAll("[data-layer-bit]"));

    function computeMask() {
      return maskChecks.reduce((acc, chk) => (chk.checked ? acc | Number(chk.getAttribute("data-layer-bit")) : acc), 0);
    }

    function render() {
      const w = canvas.width;
      const h = canvas.height;
      const mask = computeMask();
      const target = targetSel ? Number(targetSel.value) : 1;
      const res = vis.evaluateCollisionLayers(mask, target);

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = PALETTE.bg;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = PALETTE.surface;
      ctx.fillRect(28, 34, 150, 74);
      ctx.strokeStyle = PALETTE.accentStrong;
      ctx.lineWidth = 2;
      ctx.strokeRect(28, 34, 150, 74);
      ctx.fillStyle = PALETTE.ink;
      ctx.textAlign = "center";
      ctx.font = "700 12px system-ui, sans-serif";
      ctx.fillText("Jugador (Layer 2)", 103, 66);
      ctx.font = "600 11px Consolas, monospace";
      ctx.fillText(`mask = ${mask}`, 103, 88);

      const targetInfo = vis.COLLISION_LAYERS.find((l) => l.bit === target);
      const tLabel = targetInfo ? targetInfo.name : `Capa ${target}`;
      ctx.fillStyle = res.collides ? "#d8efe1" : PALETTE.surface;
      ctx.fillRect(w - 188, 34, 160, 74);
      ctx.strokeStyle = res.collides ? PALETTE.accentStrong : PALETTE.err;
      ctx.strokeRect(w - 188, 34, 160, 74);
      ctx.fillStyle = PALETTE.ink;
      ctx.font = "700 12px system-ui, sans-serif";
      ctx.fillText(tLabel, w - 108, 66);
      ctx.font = "600 11px Consolas, monospace";
      ctx.fillText(`layer = ${target}`, w - 108, 88);

      ctx.strokeStyle = res.collides ? PALETTE.accentStrong : PALETTE.err;
      ctx.lineWidth = 3;
      if (!res.collides) ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(178, 71);
      ctx.lineTo(w - 188, 71);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = res.collides ? PALETTE.accentStrong : PALETTE.err;
      ctx.font = "700 12px system-ui, sans-serif";
      ctx.fillText(res.collides ? "CHOCA / DETECTA" : "ATRAVIESA SIN EVENTO", w / 2, 58);
      ctx.textAlign = "start";

      if (statusBox) updateStatusBox(statusBox, res.status, res.title, res.message);
    }

    maskChecks.forEach((chk) => chk.addEventListener("change", render));
    if (targetSel) targetSel.addEventListener("change", render);
    render();
  }

  function initVisualLabsUi() {
    const vis = globalScope.SimulatorsVisual;
    if (!vis) return;
    bindVisualLab1(vis);
    bindVisualLab1Vectors(vis);
    bindVisualLab3(vis);
    bindVisualLab4();
    bindVisualLab6(vis);
    bindVisualLab6Layers(vis);
    bindVisualLab7(vis);
    bindVisualLab8(vis);
    bindVisualLab11(vis);
  }

  document.addEventListener("DOMContentLoaded", initVisualLabsUi);
})(typeof globalThis !== "undefined" ? globalThis : window);
