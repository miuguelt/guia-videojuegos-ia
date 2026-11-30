(function (globalScope) {
  function drawGame(ctx, engine, state, view) {
    ctx.fillStyle = "#dce6df";
    ctx.fillRect(0, 0, engine.WORLD_WIDTH, engine.WORLD_HEIGHT);

    ctx.strokeStyle = "#cad8cf";
    ctx.lineWidth = 1;
    for (let x = 24; x < engine.WORLD_WIDTH; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, engine.WORLD_HEIGHT);
      ctx.stroke();
    }
    for (let y = 24; y < engine.WORLD_HEIGHT; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(engine.WORLD_WIDTH, y);
      ctx.stroke();
    }

    for (const wall of engine.WALLS) {
      ctx.fillStyle = "#4a5f53";
      ctx.fillRect(wall.x, wall.y, wall.w, wall.h);
      ctx.strokeStyle = "#2d3f36";
      ctx.strokeRect(wall.x + 1, wall.y + 1, wall.w - 2, wall.h - 2);
    }

    ctx.beginPath();
    ctx.arc(state.beacon.x, state.beacon.y, state.beacon.radius, 0, Math.PI * 2);
    ctx.fillStyle = state.beacon.unlocked ? "#256445" : "#9fb7a8";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = state.beacon.unlocked ? "#facc15" : "#4a5f53";
    ctx.stroke();
    ctx.fillStyle = "#1b2a22";
    ctx.font = "700 10px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Baliza", state.beacon.x, state.beacon.y + state.beacon.radius + 12);

    for (const c of state.crystals) {
      if (c.collected) continue;
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.lineTo(10, 0);
      ctx.lineTo(0, 12);
      ctx.lineTo(-10, 0);
      ctx.closePath();
      ctx.fillStyle = "#38bdf8";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#1b2a22";
      ctx.stroke();
      ctx.restore();
    }

    ctx.beginPath();
    ctx.arc(state.drone.x, state.drone.y, state.drone.detectRadius, 0, Math.PI * 2);
    ctx.fillStyle =
      state.drone.state === "PERSECUCION" ? "rgba(158, 42, 43, 0.09)" : "rgba(64, 113, 86, 0.07)";
    ctx.fill();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = state.drone.state === "PERSECUCION" ? "#9e2a2b" : "#407156";
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.arc(state.drone.x, state.drone.y, state.drone.radius, 0, Math.PI * 2);
    ctx.fillStyle = "#334155";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(state.drone.x, state.drone.y, 5, 0, Math.PI * 2);
    ctx.fillStyle = state.drone.state === "PERSECUCION" ? "#ef4444" : "#f59e0b";
    ctx.fill();
    ctx.fillStyle = "#1b2a22";
    ctx.fillText("Dron", state.drone.x, state.drone.y - state.drone.radius - 6);

    const blink = state.player.invuln > 0 && Math.floor(state.player.invuln * 14) % 2 === 0;
    ctx.save();
    ctx.globalAlpha = blink ? 0.45 : 1;
    ctx.beginPath();
    ctx.arc(state.player.x, state.player.y, state.player.radius, 0, Math.PI * 2);
    ctx.fillStyle = "#407156";
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#1b2a22";
    ctx.stroke();
    const fx = view && typeof view.facingX === "number" ? view.facingX : 1;
    const fy = view && typeof view.facingY === "number" ? view.facingY : 0;
    ctx.beginPath();
    ctx.arc(state.player.x + fx * 6.5, state.player.y + fy * 6.5, 4, 0, Math.PI * 2);
    ctx.fillStyle = "#facc15";
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = "#1b2a22";
    ctx.fillText("Tú", state.player.x, state.player.y - state.player.radius - 6);

    if (view && !view.activeLoop && state.status === "jugando") {
      ctx.fillStyle = "rgba(27, 42, 34, 0.82)";
      ctx.fillRect(110, engine.WORLD_HEIGHT - 56, engine.WORLD_WIDTH - 220, 26);
      ctx.fillStyle = "#ffffff";
      ctx.font = "600 11px system-ui, sans-serif";
      ctx.fillText("Haz clic o usa WASD / Flechas / cruceta para moverte", engine.WORLD_WIDTH / 2, engine.WORLD_HEIGHT - 39);
    }
    ctx.textAlign = "start";
  }

  function initMiniCentinelaUi() {
    const root = document.querySelector("[data-mini-centinela]");
    const canvas = document.getElementById("mini-centinela-canvas");
    const engine = globalScope.MiniCentinelaEngine;
    if (!root || !canvas || !engine) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.setAttribute("tabindex", "0");
    let state = engine.createMiniGameState();
    let activeLoop = false;
    let rafId = 0;
    let lastTs = 0;
    let activePointerDir = "";
    let pointerUsedHold = false;
    const facing = { x: 1, y: 0 };
    const input = { up: false, down: false, left: false, right: false };

    const livesEl = root.querySelector("[data-mini-hud-lives]");
    const crystalsEl = root.querySelector("[data-mini-hud-crystals]");
    const droneEl = root.querySelector("[data-mini-hud-drone]");
    const statusEl = root.querySelector("[data-mini-status-msg]");
    const toggleBtn = document.getElementById("mini-toggle-btn");
    const hitBtn = document.getElementById("mini-hit-btn");
    const resetBtn = document.getElementById("mini-reset-btn");

    function syncFacing() {
      const ax = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      const ay = (input.down ? 1 : 0) - (input.up ? 1 : 0);
      const mag = Math.hypot(ax, ay);
      if (mag > 0) {
        facing.x = ax / mag;
        facing.y = ay / mag;
      }
    }

    function updateHud() {
      if (livesEl) livesEl.textContent = `Vidas: ${state.player.lives} / 3`;
      if (crystalsEl) crystalsEl.textContent = `Cristales: ${state.collectedCount} / 3`;
      if (droneEl) droneEl.textContent = `Dron: ${state.drone.state}`;
      if (statusEl) statusEl.textContent = state.message;
      if (toggleBtn) {
        if (!activeLoop && state.status === "jugando") toggleBtn.textContent = "Activar teclado y jugar";
        else if (state.status === "pausa") toggleBtn.textContent = "Reanudar";
        else if (state.status === "jugando") toggleBtn.textContent = "Pausar";
        else toggleBtn.textContent = "Finalizado";
      }
      drawGame(ctx, engine, state, { activeLoop, facingX: facing.x, facingY: facing.y });
    }

    function stopRaf() {
      if (rafId) {
        globalScope.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    function frame(ts) {
      if (!activeLoop || state.status !== "jugando") {
        stopRaf();
        updateHud();
        return;
      }
      const dt = lastTs ? (ts - lastTs) / 1000 : 0.016;
      lastTs = ts;
      syncFacing();
      engine.stepMiniGame(state, input, dt);
      updateHud();
      if (state.status === "jugando") {
        rafId = globalScope.requestAnimationFrame(frame);
      } else {
        activeLoop = false;
        stopRaf();
      }
    }

    function startLoop() {
      if (state.status === "pausa") engine.toggleMiniPause(state);
      if (state.status !== "jugando") return;
      if (!activeLoop) {
        activeLoop = true;
        lastTs = 0;
        rafId = globalScope.requestAnimationFrame(frame);
      }
      updateHud();
    }

    function mapKey(key, pressed) {
      const k = key.toLowerCase();
      if (k === "w" || key === "arrowup") { input.up = pressed; return true; }
      if (k === "s" || key === "arrowdown") { input.down = pressed; return true; }
      if (k === "a" || key === "arrowleft") { input.left = pressed; return true; }
      if (k === "d" || key === "arrowright") { input.right = pressed; return true; }
      return false;
    }

    function isEditableTarget(target) {
      if (!target || !target.tagName) return false;
      const tag = target.tagName.toLowerCase();
      return tag === "input" || tag === "textarea" || tag === "select";
    }

    canvas.addEventListener("click", () => {
      canvas.focus();
      startLoop();
    });

    globalScope.addEventListener("keydown", (ev) => {
      if (isEditableTarget(ev.target)) return;
      if (canvas.offsetParent === null) return;
      if (mapKey(ev.key, true)) {
        ev.preventDefault();
        syncFacing();
        if (!activeLoop && state.status === "jugando") {
          startLoop();
        }
      }
    });
    globalScope.addEventListener("keyup", (ev) => {
      mapKey(ev.key, false);
    });

    function clearPointerHold() {
      if (activePointerDir) {
        input[activePointerDir] = false;
        activePointerDir = "";
      }
    }

    globalScope.addEventListener("pointerup", clearPointerHold);
    globalScope.addEventListener("pointercancel", clearPointerHold);

    root.querySelectorAll("[data-mini-dir]").forEach((btn) => {
      const dir = btn.getAttribute("data-mini-dir");
      btn.addEventListener("pointerdown", (ev) => {
        ev.preventDefault();
        clearPointerHold();
        activePointerDir = dir;
        pointerUsedHold = true;
        input[dir] = true;
        syncFacing();
        startLoop();
      });
      btn.addEventListener("click", () => {
        if (state.status !== "jugando") return;
        if (pointerUsedHold) {
          pointerUsedHold = false;
          return;
        }
        const stepInput = { up: dir === "up", down: dir === "down", left: dir === "left", right: dir === "right" };
        const ax = (stepInput.right ? 1 : 0) - (stepInput.left ? 1 : 0);
        const ay = (stepInput.down ? 1 : 0) - (stepInput.up ? 1 : 0);
        if (ax || ay) { facing.x = ax; facing.y = ay; }
        engine.stepMiniGame(state, stepInput, 0.14);
        updateHud();
      });
    });

    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        if (!activeLoop && state.status === "jugando") {
          startLoop();
          return;
        }
        const next = engine.toggleMiniPause(state);
        if (next === "pausa") {
          activeLoop = false;
          stopRaf();
        } else if (next === "jugando") {
          startLoop();
        }
        updateHud();
      });
    }

    if (hitBtn) {
      hitBtn.addEventListener("click", () => {
        engine.triggerSimulatedHit(state);
        updateHud();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        activeLoop = false;
        stopRaf();
        clearPointerHold();
        input.up = input.down = input.left = input.right = false;
        facing.x = 1;
        facing.y = 0;
        state = engine.createMiniGameState();
        updateHud();
      });
    }

    updateHud();
  }

  document.addEventListener("DOMContentLoaded", initMiniCentinelaUi);
})(typeof globalThis !== "undefined" ? globalThis : window);
