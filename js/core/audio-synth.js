(function (globalScope, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    globalScope.GuideAudioSynth = api;
  }
})(typeof window !== "undefined" ? window : globalThis, function () {
  const SAMPLE_RATE = 22050;
  const VALID_WAVES = ["sine", "square", "triangle", "sawtooth"];

  const AUDIO_PRESETS = [
    {
      id: "cristal",
      label: "Recoger cristal / moneda",
      wave: "sine",
      startHz: 660,
      endHz: 1180,
      durationSec: 0.22,
      volume: 0.45,
      bus: "Efectos",
      filename: "efecto_cristal.wav"
    },
    {
      id: "salto",
      label: "Salto / impulso",
      wave: "triangle",
      startHz: 240,
      endHz: 580,
      durationSec: 0.18,
      volume: 0.45,
      bus: "Efectos",
      filename: "efecto_salto.wav"
    },
    {
      id: "dano",
      label: "Golpe / daño",
      wave: "sawtooth",
      startHz: 320,
      endHz: 95,
      durationSec: 0.26,
      volume: 0.5,
      bus: "Efectos",
      filename: "efecto_dano.wav"
    },
    {
      id: "paso",
      label: "Paso ligero / clic UI",
      wave: "square",
      startHz: 180,
      endHz: 110,
      durationSec: 0.08,
      volume: 0.3,
      bus: "Efectos",
      filename: "efecto_paso.wav"
    },
    {
      id: "victoria",
      label: "Baliza / objetivo cumplido",
      wave: "triangle",
      startHz: 440,
      endHz: 880,
      durationSec: 0.45,
      volume: 0.45,
      bus: "Efectos",
      filename: "efecto_victoria.wav"
    }
  ];

  function getAudioPreset(presetId) {
    const target = String(presetId || "").trim().toLowerCase();
    const match = AUDIO_PRESETS.find((item) => item.id === target);
    return match ? { ...match } : null;
  }

  function isSnakeCaseWav(filename) {
    return /^[a-z0-9_]+\.wav$/.test(String(filename || "").trim());
  }

  function evaluateAudioSynthConfig(input, mode) {
    if (mode === "reset") {
      return {
        status: "reset",
        title: "Estudio de audio reiniciado",
        message: "Elige un tipo de efecto, escucha la vista previa y descarga tu archivo .wav listo para res://assets/audio/.",
        extra: buildGodotAudioSnippet(AUDIO_PRESETS[0])
      };
    }

    const data = input && typeof input === "object" ? input : {};
    const filename = String(data.filename || "").trim();
    const wave = String(data.wave || "").trim().toLowerCase();
    const startHz = Number(data.startHz);
    const endHz = Number(data.endHz);
    const durationSec = Number(data.durationSec);
    const volume = Number(data.volume);

    if (!filename || !wave || data.startHz === "" || data.endHz === "" || data.durationSec === "") {
      return {
        status: "vacio",
        title: "Faltan parámetros del efecto",
        message: "Completa nombre .wav, forma de onda, frecuencias y duración antes de generar el audio.",
        extra: ""
      };
    }

    const issues = [];
    if (!isSnakeCaseWav(filename)) {
      issues.push("el nombre debe ir en minúsculas snake_case y terminar en .wav (ej. efecto_cristal.wav)");
    }
    if (!VALID_WAVES.includes(wave)) {
      issues.push("forma de onda no soportada (usa sine, square, triangle o sawtooth)");
    }
    if (!Number.isFinite(startHz) || startHz < 60 || startHz > 4000 || !Number.isFinite(endHz) || endHz < 60 || endHz > 4000) {
      issues.push("las frecuencias deben estar entre 60 Hz y 4000 Hz");
    }
    if (!Number.isFinite(durationSec) || durationSec < 0.05 || durationSec > 2.0) {
      issues.push("la duración de un SFX puntual debe estar entre 0.05 s y 2.0 s");
    }
    if (!Number.isFinite(volume) || volume < 0.05 || volume > 1.0) {
      issues.push("el volumen normalizado debe estar entre 0.05 y 1.0");
    }

    if (issues.length > 0) {
      return {
        status: "invalido",
        title: "Configuración de audio fuera de rango",
        message: `Corrige antes de exportar: ${issues.join("; ")}.`,
        extra: ""
      };
    }

    const cleanConfig = { filename, wave, startHz, endHz, durationSec, volume, bus: "Efectos" };
    return {
      status: "valido",
      title: `Efecto ${filename} listo para Godot 4`,
      message: `WAV PCM 16-bit mono (${SAMPLE_RATE} Hz) · Onda ${wave} de ${startHz} Hz a ${endHz} Hz en ${durationSec} s.`,
      extra: buildGodotAudioSnippet(cleanConfig)
    };
  }

  function sampleWave(wave, phase) {
    const frac = phase - Math.floor(phase);
    if (wave === "square") return frac < 0.5 ? 1 : -1;
    if (wave === "sawtooth") return 2 * frac - 1;
    if (wave === "triangle") return 1 - 4 * Math.abs(frac - 0.5);
    return Math.sin(2 * Math.PI * frac);
  }

  function writeAscii(view, offset, text) {
    for (let i = 0; i < text.length; i += 1) {
      view.setUint8(offset + i, text.charCodeAt(i));
    }
  }

  function generateWavBytes(config) {
    const base = config && typeof config === "object" ? config : AUDIO_PRESETS[0];
    const wave = VALID_WAVES.includes(base.wave) ? base.wave : "sine";
    const startHz = Math.min(4000, Math.max(60, Number(base.startHz) || 660));
    const endHz = Math.min(4000, Math.max(60, Number(base.endHz) || 1180));
    const durationSec = Math.min(2.0, Math.max(0.05, Number(base.durationSec) || 0.22));
    const volume = Math.min(1.0, Math.max(0.05, Number(base.volume) || 0.45));

    const numSamples = Math.max(1, Math.floor(SAMPLE_RATE * durationSec));
    const dataBytes = numSamples * 2;
    const buffer = new ArrayBuffer(44 + dataBytes);
    const view = new DataView(buffer);

    writeAscii(view, 0, "RIFF");
    view.setUint32(4, 36 + dataBytes, true);
    writeAscii(view, 8, "WAVE");
    writeAscii(view, 12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, SAMPLE_RATE, true);
    view.setUint32(28, SAMPLE_RATE * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeAscii(view, 36, "data");
    view.setUint32(40, dataBytes, true);

    let phase = 0;
    const attackSamples = Math.max(1, Math.floor(numSamples * 0.04));
    for (let i = 0; i < numSamples; i += 1) {
      const progress = i / numSamples;
      const freq = startHz + (endHz - startHz) * progress;
      phase += freq / SAMPLE_RATE;
      const attack = i < attackSamples ? i / attackSamples : 1;
      const decay = Math.pow(1 - progress, 1.35);
      const raw = sampleWave(wave, phase) * volume * attack * decay;
      const clamped = Math.max(-1, Math.min(1, raw));
      view.setInt16(44 + i * 2, Math.round(clamped * 32767), true);
    }

    return new Uint8Array(buffer);
  }

  function buildGodotAudioSnippet(config) {
    const cfg = config && typeof config === "object" ? config : AUDIO_PRESETS[0];
    const file = String(cfg.filename || "efecto_cristal.wav").trim() || "efecto_cristal.wav";
    const stem = file.replace(/\.wav$/i, "");
    const nodeName = stem
      .split("_")
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join("") || "AudioEfecto";

    return [
      `# 1. Guarda el archivo en res://assets/audio/${file}`,
      `# 2. Añade un nodo AudioStreamPlayer llamado ${nodeName} (Bus: Efectos)`,
      `@onready var _${stem}: AudioStreamPlayer = $${nodeName}`,
      "",
      `func reproducir_${stem}() -> void:`,
      `\tif _${stem} != null:`,
      `\t\t_${stem}.play()`
    ].join("\n");
  }

  return {
    SAMPLE_RATE,
    AUDIO_PRESETS,
    getAudioPreset,
    evaluateAudioSynthConfig,
    generateWavBytes,
    buildGodotAudioSnippet
  };
});
