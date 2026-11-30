(function (globalScope, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    globalScope.QuizEngine = api;
  }
})(typeof window !== "undefined" ? window : globalThis, function () {
  function evaluateQuizChoice(correctIndex, selectedIndex, explanations) {
    const expList = Array.isArray(explanations) ? explanations : [];
    const sel = Number(selectedIndex);
    const corr = Number(correctIndex);
    if (!Number.isInteger(sel) || sel < 0) {
      return {
        status: "vacio",
        isCorrect: false,
        title: "Elige una opción",
        message: "Selecciona una de las respuestas para comprobar tu comprensión."
      };
    }
    const isCorrect = sel === corr;
    const customMsg = expList[sel] || (isCorrect
      ? "Respuesta correcta: comprendiste la regla principal."
      : "No es la opción adecuada; revisa el recuadro «En palabras simples» arriba.");
    return {
      status: isCorrect ? "valido" : "invalido",
      isCorrect,
      title: isCorrect ? "Correcto" : "Revisa este concepto",
      message: customMsg
    };
  }

  function summarizeQuiz(results, totalQuestions) {
    const total = Math.max(1, Number(totalQuestions) || 3);
    const list = Array.isArray(results) ? results : [];
    const answered = list.filter((r) => r && (r.status === "valido" || r.status === "invalido")).length;
    const correct = list.filter((r) => r && r.isCorrect).length;
    if (answered === 0) {
      return {
        status: "reset",
        answered: 0,
        correct: 0,
        total,
        message: `Responde las ${total} preguntas para comprobar lo aprendido.`
      };
    }
    if (answered < total) {
      return {
        status: "vacio",
        answered,
        correct,
        total,
        message: `Llevas ${answered} de ${total} respondidas (${correct} correctas).`
      };
    }
    return {
      status: correct === total ? "valido" : "invalido",
      answered,
      correct,
      total,
      message: correct === total
        ? `Excelente: ${correct} de ${total} respuestas correctas. Ya puedes pasar a la práctica.`
        : `Resultado: ${correct} de ${total} correctas. Lee la explicación de las que fallaron.`
    };
  }

  return {
    evaluateQuizChoice,
    summarizeQuiz
  };
});
