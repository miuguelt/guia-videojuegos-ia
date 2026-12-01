(function (globalScope) {
  function initAudioSynthLab() {
    const lab = document.getElementById("audio-synth-lab");
    const synth = globalScope.GuideAudioSynth;
    if (!lab || !synth) return;

    const presetEl = document.getElementById("synth-preset");
    const waveEl = document.getElementById("synth-wave");
    const startEl = document.getElementById("synth-start-hz");
    const endEl = document.getElementById("synth-end-hz");
    const durEl = document.getElementById("synth-duration");
    const volEl = document.getElementById("synth-volume");
    const fileEl = document.getElementById("synth-filename");
    const outBox = lab.querySelector("[data-synth-output]");
    const snippetEl = document.getElementById("synth-godot-snippet");

    if (!presetEl || !waveEl || !startEl || !endEl || !durEl || !volEl || !fileEl || !outBox) return;

    function readConfig() {
      return {
        wave: waveEl.value,
        startHz: startEl.value,
        endHz: endEl.value,
        durationSec: durEl.value,
        volume: volEl.value,
        filename: fileEl.value
      };
    }

    function applyPreset(presetId) {
      const preset = synth.getAudioPreset(presetId) || synth.AUDIO_PRESETS[0];
      waveEl.value = preset.wave;
      startEl.value = String(preset.startHz);
      endEl.value = String(preset.endHz);
      durEl.value = String(preset.durationSec);
      volEl.value = String(preset.volume);
      fileEl.value = preset.filename;
    }

    function renderResult(result) {
      outBox.setAttribute("data-state", result.status);
      const titleEl = outBox.querySelector("[data-lab-title]");
      const msgEl = outBox.querySelector("[data-lab-message]");
      if (titleEl) titleEl.textContent = result.title || "";
      if (msgEl) msgEl.textContent = result.message || "";
      if (snippetEl) {
        snippetEl.textContent = result.extra || synth.buildGodotAudioSnippet(readConfig());
      }
    }

    function playPreview(cfg) {
      const Ctx = globalScope.AudioContext || globalScope.webkitAudioContext;
      if (!Ctx) return false;
      const ctx = new Ctx();
      const wavBytes = synth.generateWavBytes(cfg);
      const copy = wavBytes.buffer.slice(0);
      ctx.decodeAudioData(copy, function (audioBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = audioBuffer;
        src.connect(ctx.destination);
        src.start();
      });
      return true;
    }

    presetEl.addEventListener("change", function () {
      applyPreset(presetEl.value);
      renderResult(synth.evaluateAudioSynthConfig(readConfig(), "eval"));
    });

    const playBtn = document.getElementById("synth-play");
    if (playBtn) {
      playBtn.addEventListener("click", function () {
        const cfg = readConfig();
        const res = synth.evaluateAudioSynthConfig(cfg, "eval");
        renderResult(res);
        if (res.status === "valido") {
          playPreview(cfg);
        }
      });
    }

    const downloadBtn = document.getElementById("synth-download");
    if (downloadBtn) {
      downloadBtn.addEventListener("click", function () {
        const cfg = readConfig();
        const res = synth.evaluateAudioSynthConfig(cfg, "eval");
        renderResult(res);
        if (res.status !== "valido") return;
        const bytes = synth.generateWavBytes(cfg);
        const blob = new Blob([bytes], { type: "audio/wav" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = String(cfg.filename).trim();
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      });
    }

    const badBtn = document.getElementById("synth-bad");
    if (badBtn) {
      badBtn.addEventListener("click", function () {
        fileEl.value = "Mi Sonido!.mp3";
        durEl.value = "9.5";
        renderResult(synth.evaluateAudioSynthConfig(readConfig(), "eval"));
      });
    }

    const emptyBtn = document.getElementById("synth-empty");
    if (emptyBtn) {
      emptyBtn.addEventListener("click", function () {
        fileEl.value = "";
        startEl.value = "";
        renderResult(synth.evaluateAudioSynthConfig(readConfig(), "eval"));
      });
    }

    const resetBtn = document.getElementById("synth-reset");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        presetEl.value = "cristal";
        applyPreset("cristal");
        renderResult(synth.evaluateAudioSynthConfig({}, "reset"));
      });
    }

    applyPreset(presetEl.value || "cristal");
    renderResult(synth.evaluateAudioSynthConfig({}, "reset"));
  }

  document.addEventListener("DOMContentLoaded", initAudioSynthLab);
})(typeof window !== "undefined" ? window : globalThis);
