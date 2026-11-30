(function (globalScope) {
  function initQuizUi() {
    const engine = globalScope.QuizEngine;
    if (!engine) return;

    document.querySelectorAll("[data-quiz-block]").forEach((block) => {
      const questions = Array.from(block.querySelectorAll("[data-quiz-question]"));
      const summaryEl = block.querySelector("[data-quiz-summary]");
      const resetBtn = block.querySelector("[data-quiz-reset]");
      const results = new Array(questions.length).fill(null);

      function refreshSummary() {
        if (!summaryEl) return;
        const summary = engine.summarizeQuiz(results, questions.length);
        summaryEl.setAttribute("data-state", summary.status);
        const textEl = summaryEl.querySelector("p") || summaryEl;
        textEl.textContent = summary.message;
      }

      questions.forEach((qEl, qIdx) => {
        const correctIdx = Number(qEl.getAttribute("data-correct") || 0);
        const feedbackEl = qEl.querySelector("[data-quiz-feedback]");
        const buttons = Array.from(qEl.querySelectorAll("[data-quiz-option]"));
        const explanations = buttons.map((b) => b.getAttribute("data-why") || "");

        buttons.forEach((btn, optIdx) => {
          btn.addEventListener("click", () => {
            const evalRes = engine.evaluateQuizChoice(correctIdx, optIdx, explanations);
            results[qIdx] = evalRes;
            buttons.forEach((other, idx) => {
              other.classList.toggle("btn-primary", idx === optIdx);
              other.setAttribute("aria-pressed", String(idx === optIdx));
            });
            if (feedbackEl) {
              feedbackEl.hidden = false;
              feedbackEl.setAttribute("data-state", evalRes.status);
              feedbackEl.textContent = `${evalRes.title}: ${evalRes.message}`;
            }
            refreshSummary();
          });
        });
      });

      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          results.fill(null);
          questions.forEach((qEl) => {
            const feedbackEl = qEl.querySelector("[data-quiz-feedback]");
            qEl.querySelectorAll("[data-quiz-option]").forEach((btn) => {
              btn.classList.remove("btn-primary");
              btn.setAttribute("aria-pressed", "false");
            });
            if (feedbackEl) {
              feedbackEl.hidden = true;
              feedbackEl.textContent = "";
              feedbackEl.setAttribute("data-state", "reset");
            }
          });
          refreshSummary();
        });
      }

      refreshSummary();
    });
  }

  document.addEventListener("DOMContentLoaded", initQuizUi);
})(typeof globalThis !== "undefined" ? globalThis : window);
