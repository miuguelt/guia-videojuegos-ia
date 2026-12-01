(function (globalScope) {
  function copyTextFallback(text) {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "absolute";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    document.body.removeChild(area);
    return ok;
  }

  function downloadTextFile(filename, content) {
    const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  function initPortalUi() {
    const store = globalScope.GuideStore;
    const catalog = globalScope.GuideCatalog;
    if (!store || !catalog) return;

    const storage = window.localStorage;
    let state = store.loadState(storage);
    const currentModuleId = Number(document.body.dataset.moduleId || 0);

    function applyTheme(theme) {
      document.documentElement.setAttribute("data-theme", theme);
      document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
        btn.textContent = theme === "claro" ? "Tema: Salvia Clara" : "Tema: Bosque Suave";
        btn.setAttribute("aria-pressed", String(theme === "oscuro"));
      });
    }

    function renderPortfolioPreview() {
      const box = document.querySelector("[data-portfolio-preview]");
      if (!box) return;
      box.textContent = store.buildPortfolioMarkdown(state, catalog.MODULES);
    }

    function renderProgress() {
      const metrics = store.computeMetrics(state);
      document.querySelectorAll("[data-progress-percent]").forEach((el) => {
        el.textContent = `${metrics.progressPercent} %`;
      });
      document.querySelectorAll("[data-progress-completed]").forEach((el) => {
        el.textContent = `${metrics.completedCount} / ${metrics.totalModules}`;
      });
      document.querySelectorAll("[data-progress-labs]").forEach((el) => {
        el.textContent = `${metrics.verifiedLabsCount} / ${metrics.totalModules}`;
      });
      document.querySelectorAll("[data-progress-notes]").forEach((el) => {
        el.textContent = `${metrics.notesCount} / ${metrics.totalModules}`;
      });
      document.querySelectorAll("[data-progress-bar]").forEach((el) => {
        el.style.inlineSize = `${metrics.progressPercent}%`;
      });

      document.querySelectorAll("[data-nav-module]").forEach((link) => {
        const modId = Number(link.getAttribute("data-nav-module"));
        const done = state.completedModules.includes(modId);
        const badge = link.querySelector("[data-nav-status]");
        if (badge) {
          badge.textContent = done ? "Listo" : "Pend.";
          badge.className = done ? "badge badge-ok" : "badge";
        }
      });

      if (currentModuleId >= 1) {
        const isDone = state.completedModules.includes(currentModuleId);
        document.querySelectorAll("[data-toggle-complete]").forEach((btn) => {
          btn.textContent = isDone
            ? "Módulo completado (clic para desmarcar)"
            : "Marcar módulo como completado";
          btn.className = isDone ? "btn btn-primary" : "btn";
        });
      }
      renderPortfolioPreview();
    }

    function bindPhaseTabs() {
      const containers = Array.from(document.querySelectorAll("[data-phase-container]"));
      const activateInContainer = (container, targetId) => {
        const tabs = Array.from(container.querySelectorAll("[role='tab']"));
        const panels = Array.from(container.querySelectorAll("[role='tabpanel']"));
        const matchingTab = tabs.find((t) => t.getAttribute("aria-controls") === targetId);
        if (!matchingTab) return false;
        tabs.forEach((t) => {
          t.setAttribute("aria-selected", String(t === matchingTab));
          t.tabIndex = t === matchingTab ? 0 : -1;
        });
        panels.forEach((p) => {
          p.hidden = p.id !== targetId;
        });
        return true;
      };

      containers.forEach((container) => {
        const tabs = Array.from(container.querySelectorAll("[role='tab']"));
        tabs.forEach((tab, idx) => {
          tab.addEventListener("click", () => activateInContainer(container, tab.getAttribute("aria-controls")));
          tab.addEventListener("keydown", (ev) => {
            let nextIdx = -1;
            if (ev.key === "ArrowRight") nextIdx = (idx + 1) % tabs.length;
            else if (ev.key === "ArrowLeft") nextIdx = (idx - 1 + tabs.length) % tabs.length;
            else if (ev.key === "Home") nextIdx = 0;
            else if (ev.key === "End") nextIdx = tabs.length - 1;
            if (nextIdx >= 0) {
              ev.preventDefault();
              activateInContainer(container, tabs[nextIdx].getAttribute("aria-controls"));
              tabs[nextIdx].focus();
            }
          });
        });
      });

      document.querySelectorAll("[data-jump-phase]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const targetTabId = btn.getAttribute("data-jump-phase");
          const container = btn.closest("[data-phase-container]") || document.querySelector("[data-phase-container]");
          if (container && targetTabId) {
            activateInContainer(container, targetTabId);
            const panel = document.getElementById(targetTabId);
            const focusTarget = (panel && (panel.querySelector(".lab-card, .mini-game-card") || panel)) || container;
            if (focusTarget && typeof focusTarget.scrollIntoView === "function") {
              focusTarget.scrollIntoView({ behavior: "smooth", block: "start" });
            }
          }
        });
      });

      const hashId = globalScope.location && globalScope.location.hash ? globalScope.location.hash.slice(1) : "";
      if (hashId) {
        const targetEl = document.getElementById(hashId);
        const panel = targetEl ? targetEl.closest("[role='tabpanel']") : null;
        if (panel && panel.id) {
          const container = panel.closest("[data-phase-container]");
          if (container) activateInContainer(container, panel.id);
        }
      }
    }

    function bindGameLaunchers() {
      const statusEl = document.querySelector("[data-launcher-status]");
      const downloadStatusEl = document.querySelector("[data-download-status]");

      function triggerLocalOpen(action) {
        if (!globalScope.location || !globalScope.location.protocol.startsWith("http")) {
          if (statusEl) {
            statusEl.textContent = "Abriste la guía como archivo local (file://). Descarga el .zip o ejecuta .\\abrir-en-godot.ps1 en PowerShell.";
          }
          return;
        }
        if (statusEl) {
          statusEl.textContent = action === "godot" ? "Abriendo Centinela del Faro en Godot 4..." : "Abriendo carpeta del proyecto...";
        }
        fetch("/api/teaching/guides/open-local", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ guidePath: "guia-videojuegos-ia", action })
        })
          .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
          .then(({ ok, data }) => {
            if (!statusEl) return;
            statusEl.textContent = ok
              ? (data && data.message) || "Listo: ventana abierta en tu equipo."
              : (data && data.error) || "No se pudo lanzar localmente. Usa la descarga .zip o .\\abrir-en-godot.ps1.";
          })
          .catch(() => {
            if (statusEl) {
              statusEl.textContent = "El servidor local no respondió. Usa la descarga .zip o ejecuta .\\abrir-en-godot.ps1.";
            }
          });
      }

      document.querySelectorAll("[data-launch-godot]").forEach((btn) => {
        btn.addEventListener("click", () => triggerLocalOpen("godot"));
      });
      document.querySelectorAll("[data-open-guide-folder]").forEach((btn) => {
        btn.addEventListener("click", () => triggerLocalOpen("folder"));
      });

      function bindBundleDownload(attribute, globalName, folderName, fallbackFilename) {
        document.querySelectorAll(`[${attribute}]`).forEach((btn) => {
          const scopedStatusEl = btn.closest("article, section");
          const statusTarget = (scopedStatusEl && scopedStatusEl.querySelector("[data-download-status]")) || downloadStatusEl;
          btn.addEventListener("click", () => {
            const bundle = globalScope[globalName];
            const packer = globalScope.ZipBundle;
            if (!bundle || !packer || !Array.isArray(bundle.files)) {
              if (statusTarget) {
                statusTarget.textContent = `No se encontró el paquete integrado; abre la carpeta ${folderName} directamente.`;
              }
              return;
            }
            const zipBytes = packer.buildZipBytes(bundle.files);
            const blob = new Blob([zipBytes], { type: "application/zip" });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = bundle.filename || fallbackFilename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
            if (statusTarget) {
              statusTarget.textContent = `Descarga iniciada (${bundle.files.length} archivos). Descomprime e importa project.godot en Godot 4.`;
            }
          });
        });
      }

      bindBundleDownload("data-download-centinela", "CentinelaBundle", "centinela-del-faro/", "centinela-del-faro.zip");
      bindBundleDownload("data-download-plantilla", "PlantillaBundle", "plantilla-juego-propio/", "plantilla-juego-propio.zip");
    }

    function bindCopyButtons() {
      const buttons = Array.from(document.querySelectorAll("[data-copy-target]"));
      buttons.forEach((btn) => {
        btn.dataset.originalLabel = btn.textContent;
        btn.addEventListener("click", () => {
          buttons.forEach((other) => {
            if (other !== btn && other.dataset.originalLabel) {
              other.textContent = other.dataset.originalLabel;
            }
          });
          const sel = btn.getAttribute("data-copy-target");
          const target = sel ? document.querySelector(sel) : null;
          if (!target) return;
          const text = target.textContent || "";
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(
              () => {
                btn.textContent = "Copiado";
              },
              () => {
                btn.textContent = copyTextFallback(text) ? "Copiado" : "Selecciona y copia";
              }
            );
          } else {
            btn.textContent = copyTextFallback(text) ? "Copiado" : "Selecciona y copia";
          }
        });
      });
    }

    function bindEvidenceControls() {
      document.querySelectorAll("[data-vera-check]").forEach((checkbox) => {
        const checkId = checkbox.getAttribute("data-vera-check");
        if (!checkId) return;
        checkbox.checked = Boolean(state.veraChecks[checkId]);
        checkbox.addEventListener("change", () => {
          store.setVeraCheck(state, checkId, checkbox.checked, storage);
        });
      });

      function appendList(parent, titulo, items) {
        if (!Array.isArray(items) || items.length === 0) return;
        const rotulo = document.createElement("p");
        const fuerte = document.createElement("strong");
        fuerte.textContent = titulo;
        rotulo.appendChild(fuerte);
        parent.appendChild(rotulo);
        const lista = document.createElement("ul");
        lista.className = "steps-list";
        items.forEach((texto) => {
          if (!texto) return;
          const item = document.createElement("li");
          item.textContent = texto;
          lista.appendChild(item);
        });
        parent.appendChild(lista);
      }

      function renderRegistryContract(station, evidenceId) {
        if (!station || station.hasAttribute("data-registry-rendered")) return;
        const registry = globalScope.DevBrainRegistroEntregables;
        if (!registry || !Array.isArray(registry.artifacts)) return;
        const artifact = registry.artifacts.find((item) => item && item.id === evidenceId);
        if (!artifact) return;

        const bloque = document.createElement("details");
        bloque.className = "accordion-card";
        const titulo = document.createElement("summary");
        titulo.textContent = "Criterio de aceptación y qué debe contener este registro";
        bloque.appendChild(titulo);

        if (artifact.criterion) {
          const criterio = document.createElement("p");
          const etiqueta = document.createElement("strong");
          etiqueta.textContent = "Se acepta cuando: ";
          criterio.appendChild(etiqueta);
          criterio.appendChild(document.createTextNode(artifact.criterion));
          bloque.appendChild(criterio);
        }

        const etiquetasCampos = Array.isArray(artifact.fields)
          ? artifact.fields.map((campo) => (campo && campo.label) || "").filter(Boolean)
          : [];
        appendList(bloque, "Tu registro debe incluir:", etiquetasCampos);

        if (!station.querySelector(".checklist-stack")) {
          appendList(bloque, "Lista de chequeo:", artifact.checklist);
        }

        if (artifact.instrument) {
          const instrumento = document.createElement("p");
          const etiqueta = document.createElement("strong");
          etiqueta.textContent = "Con qué se comprueba: ";
          instrumento.appendChild(etiqueta);
          instrumento.appendChild(document.createTextNode(artifact.instrument));
          bloque.appendChild(instrumento);
        }

        const referencia = station.querySelector(".lab-field");
        if (referencia) {
          station.insertBefore(bloque, referencia);
        } else {
          station.appendChild(bloque);
        }
        station.setAttribute("data-registry-rendered", "true");
      }

      document.querySelectorAll("[data-evidence-station]").forEach((station) => {
        const evidenceId = station.getAttribute("data-evidence-station");
        renderRegistryContract(station, evidenceId);
        const input = station.querySelector("[data-evidence-note]");
        const saveBtn = station.querySelector("[data-evidence-save]");
        const statusEl = station.querySelector("[data-evidence-status]");
        if (!evidenceId || !input) return;
        input.value = state.evidenceNotes[evidenceId] || "";
        if (statusEl && input.value) statusEl.textContent = "Evidencia guardada en navegador.";

        if (saveBtn) {
          saveBtn.addEventListener("click", () => {
            const saved = store.saveEvidenceNote(state, evidenceId, input.value, storage);
            if (statusEl) {
              statusEl.textContent = saved
                ? "Evidencia guardada en tu Portafolio local."
                : "Campo vacío; escribe tu nota para guardarla.";
            }
            renderProgress();
          });
        }
      });

      document.querySelectorAll("[data-portfolio-download]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const md = store.buildPortfolioMarkdown(state, catalog.MODULES);
          downloadTextFile("portafolio-evidencias-videojuegos-ia.md", md);
        });
      });
    }

    function bindGlossary() {
      const search = document.querySelector("[data-glossary-search]");
      const category = document.querySelector("[data-glossary-category]");
      const reset = document.querySelector("[data-glossary-reset]");
      const list = document.querySelector("[data-glossary-list]");
      const status = document.querySelector("[data-glossary-status]");
      if (!list) return;

      function render() {
        const query = search ? search.value : "";
        const cat = category ? category.value : "todas";
        const items = catalog.filterGlossary(query, cat);
        list.innerHTML = "";
        if (status) {
          status.textContent = items.length
            ? `Mostrando ${items.length} término(s) de ${catalog.GLOSSARY_TERMS.length}.`
            : "No se encontraron términos con ese filtro. Prueba otra palabra o reinicia.";
        }
        items.forEach((item) => {
          const card = document.createElement("article");
          card.className = "card-subtle";
          const badge = document.createElement("span");
          badge.className = "badge";
          badge.textContent = item.category;
          const title = document.createElement("h3");
          title.textContent = item.term;
          const web = document.createElement("p");
          web.innerHTML = "<strong>Desde Web/CRUD:</strong> ";
          web.appendChild(document.createTextNode(item.webAnalogy));
          const desc = document.createElement("p");
          desc.textContent = item.meaning;
          const ex = document.createElement("p");
          ex.innerHTML = "<strong>En Centinela del Faro:</strong> ";
          ex.appendChild(document.createTextNode(item.gameExample));
          card.append(badge, title, web, desc, ex);
          list.appendChild(card);
        });
      }

      render();
      if (search) search.addEventListener("input", render);
      if (category) category.addEventListener("change", render);
      if (reset) {
        reset.addEventListener("click", () => {
          if (search) search.value = "";
          if (category) category.value = "todas";
          render();
        });
      }
    }

    function bindEngineFilter() {
      const licSel = document.querySelector("[data-engine-license]");
      const dimSel = document.querySelector("[data-engine-dimension]");
      const resetBtn = document.querySelector("[data-engine-reset]");
      const list = document.querySelector("[data-engine-list]");
      const status = document.querySelector("[data-engine-status]");
      if (!list) return;

      function render() {
        const items = catalog.filterEngines(
          licSel ? licSel.value : "todos",
          dimSel ? dimSel.value : "todas"
        );
        list.innerHTML = "";
        if (status) {
          status.textContent = items.length
            ? `Mostrando ${items.length} de ${catalog.ENGINES.length} motores comparados.`
            : "Ningún motor coincide con la combinación elegida. Reinicia los filtros.";
        }
        items.forEach((eng) => {
          const card = document.createElement("article");
          card.className = "card-subtle";
          const badge = document.createElement("span");
          badge.className = eng.licenseType === "libre" ? "badge badge-ok" : "badge badge-warn";
          badge.textContent = `${eng.licenseType.toUpperCase()} · IA ${eng.aiCompatibility}/5`;
          const title = document.createElement("h3");
          title.textContent = eng.name;
          const meta = document.createElement("p");
          meta.innerHTML = `<strong>Lenguaje:</strong> ${eng.languages} · <strong>Equipo:</strong> ${eng.pcRequirements}`;
          const ai = document.createElement("p");
          ai.innerHTML = `<strong>Con IA:</strong> ${eng.aiReason}`;
          const pros = document.createElement("p");
          pros.innerHTML = `<strong>Ventajas:</strong> ${eng.strengths}`;
          const cons = document.createElement("p");
          cons.innerHTML = `<strong>Debilidades:</strong> ${eng.weaknesses}`;
          card.append(badge, title, meta, ai, pros, cons);
          list.appendChild(card);
        });
      }

      render();
      if (licSel) licSel.addEventListener("change", render);
      if (dimSel) dimSel.addEventListener("change", render);
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          if (licSel) licSel.value = "todos";
          if (dimSel) dimSel.value = "todas";
          render();
        });
      }
    }

    function enhanceHandsOnCodeBlocks() {
      let seq = 0;
      document.querySelectorAll("[data-godot-hands-on] pre > code").forEach((codeEl) => {
        const preEl = codeEl.parentElement;
        if (!preEl || preEl.closest(".prompt-box") || preEl.closest("#audio-synth-lab")) return;
        if (preEl.parentElement && preEl.parentElement.classList.contains("code-block-wrap")) return;
        seq += 1;
        if (!codeEl.id) {
          codeEl.id = `hands-on-code-${seq}`;
        }
        const wrap = document.createElement("div");
        wrap.className = "code-block-wrap";
        const bar = document.createElement("div");
        bar.className = "code-copy-bar";
        const label = document.createElement("span");
        label.textContent = "Código GDScript 4 / Referencia";
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn btn-compact";
        btn.setAttribute("data-copy-target", `#${codeEl.id}`);
        btn.textContent = "Copiar código";
        bar.appendChild(label);
        bar.appendChild(btn);
        preEl.parentNode.insertBefore(wrap, preEl);
        wrap.appendChild(bar);
        wrap.appendChild(preEl);
      });
    }

    applyTheme(state.theme);
    renderProgress();
    bindPhaseTabs();
    bindGameLaunchers();
    enhanceHandsOnCodeBlocks();
    bindCopyButtons();
    bindEvidenceControls();
    bindGlossary();
    bindEngineFilter();

    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = state.theme === "claro" ? "oscuro" : "claro";
        store.setTheme(state, next, storage);
        applyTheme(state.theme);
      });
    });

    const menuBtn = document.querySelector("[data-menu-toggle]");
    const sidebar = document.querySelector("[data-sidebar]");
    if (menuBtn && sidebar) {
      menuBtn.addEventListener("click", () => {
        const open = sidebar.classList.toggle("is-open");
        menuBtn.setAttribute("aria-expanded", String(open));
      });
    }

    document.querySelectorAll("[data-toggle-complete]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (currentModuleId >= 1) {
          store.toggleModuleCompleted(state, currentModuleId, storage);
          renderProgress();
        }
      });
    });

    document.querySelectorAll("[data-reset-progress]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state = store.resetAllState(storage);
        applyTheme(state.theme);
        document.querySelectorAll("[data-vera-check]").forEach((chk) => {
          chk.checked = false;
        });
        document.querySelectorAll("[data-evidence-note]").forEach((inp) => {
          inp.value = "";
        });
        document.querySelectorAll("[data-lab-reset]").forEach((r) => r.click());
        renderProgress();
      });
    });

    globalScope.__guidePortalRefresh = () => {
      state = store.loadState(storage);
      renderProgress();
    };
  }

  document.addEventListener("DOMContentLoaded", initPortalUi);
})(typeof globalThis !== "undefined" ? globalThis : window);
