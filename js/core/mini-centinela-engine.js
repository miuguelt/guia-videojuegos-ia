(function (globalScope, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    globalScope.MiniCentinelaEngine = api;
  }
})(typeof window !== "undefined" ? window : globalThis, function () {
  const WORLD_WIDTH = 640;
  const WORLD_HEIGHT = 360;
  const PLAYER_RADIUS = 13;
  const DRONE_RADIUS = 13;
  const CRYSTAL_RADIUS = 12;
  const BEACON_RADIUS = 18;
  const MAX_LIVES = 3;

  const WALLS = [
    { x: 0, y: 0, w: 640, h: 24 },
    { x: 0, y: 336, w: 640, h: 24 },
    { x: 0, y: 0, w: 24, h: 360 },
    { x: 616, y: 0, w: 24, h: 360 },
    { x: 200, y: 112, w: 96, h: 26 },
    { x: 356, y: 220, w: 96, h: 26 }
  ];

  function createMiniGameState() {
    return {
      status: "jugando",
      message: "Recoge los 3 cristales y cruza la baliza evitando al dron.",
      player: {
        x: 78,
        y: 180,
        radius: PLAYER_RADIUS,
        speed: 185,
        lives: MAX_LIVES,
        invuln: 0
      },
      crystals: [
        { id: 1, x: 248, y: 72, collected: false },
        { id: 2, x: 320, y: 180, collected: false },
        { id: 3, x: 492, y: 282, collected: false }
      ],
      collectedCount: 0,
      drone: {
        x: 340,
        y: 96,
        originX: 340,
        originY: 96,
        patrolTargetY: 264,
        movingToTarget: true,
        radius: DRONE_RADIUS,
        detectRadius: 125,
        patrolSpeed: 80,
        chaseSpeed: 120,
        state: "PATRULLA"
      },
      beacon: {
        x: 562,
        y: 180,
        radius: BEACON_RADIUS,
        unlocked: false
      }
    };
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function resolveCircleWallCollision(entity, walls) {
    for (const wall of walls) {
      const closestX = clamp(entity.x, wall.x, wall.x + wall.w);
      const closestY = clamp(entity.y, wall.y, wall.y + wall.h);
      const dx = entity.x - closestX;
      const dy = entity.y - closestY;
      const distSq = dx * dx + dy * dy;
      if (distSq < entity.radius * entity.radius) {
        const dist = Math.sqrt(distSq);
        if (dist > 0.0001) {
          const overlap = entity.radius - dist;
          entity.x += (dx / dist) * overlap;
          entity.y += (dy / dist) * overlap;
        } else {
          entity.y = wall.y - entity.radius;
        }
      }
    }
  }

  function moveTowards(entity, targetX, targetY, speed, dt) {
    const dx = targetX - entity.x;
    const dy = targetY - entity.y;
    const dist = Math.hypot(dx, dy);
    if (dist <= 0.001) return 0;
    const step = Math.min(dist, speed * dt);
    entity.x += (dx / dist) * step;
    entity.y += (dy / dist) * step;
    return dist;
  }

  function applyHitToPlayer(state) {
    if (state.status !== "jugando" || state.player.invuln > 0) return false;
    state.player.lives = Math.max(0, state.player.lives - 1);
    state.player.invuln = 1.1;
    if (state.player.lives === 0) {
      state.status = "derrota";
      state.message = "Sin vidas restantes. Reinicia para intentar de nuevo.";
    } else {
      state.message = "Impacto del dron: invulnerabilidad breve activa (1,1 s).";
    }
    return true;
  }

  function updateDroneFsm(state, dt) {
    const drone = state.drone;
    const distToPlayer = Math.hypot(state.player.x - drone.x, state.player.y - drone.y);
    if (distToPlayer <= drone.detectRadius) {
      drone.state = "PERSECUCION";
    } else if (drone.state === "PERSECUCION") {
      drone.state = "RETORNO";
    }

    if (drone.state === "PERSECUCION") {
      moveTowards(drone, state.player.x, state.player.y, drone.chaseSpeed, dt);
    } else if (drone.state === "RETORNO") {
      const remaining = moveTowards(drone, drone.originX, drone.originY, drone.patrolSpeed, dt);
      if (remaining < 6) {
        drone.state = "PATRULLA";
        drone.movingToTarget = true;
      }
    } else {
      const targetY = drone.movingToTarget ? drone.patrolTargetY : drone.originY;
      const remaining = moveTowards(drone, drone.originX, targetY, drone.patrolSpeed, dt);
      if (remaining < 4) {
        drone.movingToTarget = !drone.movingToTarget;
      }
    }
    resolveCircleWallCollision(drone, WALLS);
  }

  function stepMiniGame(state, input, rawDt) {
    if (!state || state.status !== "jugando") return state;
    const dt = clamp(Number(rawDt) || 0, 0, 0.05);
    const inp = input && typeof input === "object" ? input : {};
    const ax = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
    const ay = (inp.down ? 1 : 0) - (inp.up ? 1 : 0);
    const mag = Math.hypot(ax, ay);

    if (mag > 0) {
      state.player.x += (ax / mag) * state.player.speed * dt;
      state.player.y += (ay / mag) * state.player.speed * dt;
      resolveCircleWallCollision(state.player, WALLS);
    }

    if (state.player.invuln > 0) {
      state.player.invuln = Math.max(0, state.player.invuln - dt);
    }

    for (const crystal of state.crystals) {
      if (!crystal.collected) {
        const d = Math.hypot(state.player.x - crystal.x, state.player.y - crystal.y);
        if (d <= state.player.radius + CRYSTAL_RADIUS) {
          crystal.collected = true;
          state.collectedCount += 1;
          state.message = `Cristal ${state.collectedCount} de 3 recolectado.`;
        }
      }
    }

    if (!state.beacon.unlocked && state.collectedCount === state.crystals.length) {
      state.beacon.unlocked = true;
      state.message = "Baliza desbloqueada: entra al portal verde a la derecha.";
    }

    updateDroneFsm(state, dt);

    const hitDist = Math.hypot(state.player.x - state.drone.x, state.player.y - state.drone.y);
    if (hitDist <= state.player.radius + state.drone.radius) {
      applyHitToPlayer(state);
    }

    if (state.status === "jugando" && state.beacon.unlocked) {
      const exitDist = Math.hypot(state.player.x - state.beacon.x, state.player.y - state.beacon.y);
      if (exitDist <= state.player.radius + state.beacon.radius) {
        state.status = "victoria";
        state.message = "Zona completada: recolectaste los 3 cristales y activaste la baliza.";
      }
    }

    return state;
  }

  function triggerSimulatedHit(state) {
    if (!state) return false;
    return applyHitToPlayer(state);
  }

  function toggleMiniPause(state) {
    if (!state) return "pausa";
    if (state.status === "jugando") {
      state.status = "pausa";
      state.message = "Juego en pausa. Presiona Reanudar para continuar.";
    } else if (state.status === "pausa") {
      state.status = "jugando";
      state.message = "Partida reanudada.";
    }
    return state.status;
  }

  return {
    WORLD_WIDTH,
    WORLD_HEIGHT,
    WALLS,
    createMiniGameState,
    resolveCircleWallCollision,
    stepMiniGame,
    triggerSimulatedHit,
    toggleMiniPause
  };
});
