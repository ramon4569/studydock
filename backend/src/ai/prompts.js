// Plantillas de prompt. El texto se recorta para no pasarse del contexto del modelo.
const MAX_CHARS = 12000;

function clip(text) {
  return String(text || '').slice(0, MAX_CHARS);
}

function summaryPrompt(text) {
  return `Eres un asistente de estudio. Resume en español los siguientes apuntes de forma clara y breve, destacando las ideas principales.
Responde SOLO con un JSON con este formato exacto: {"summary": "texto del resumen"}

APUNTES:
${clip(text)}`;
}

function quizPrompt(text, count = 5) {
  return `Eres un asistente de estudio. Crea ${count} preguntas de opción múltiple en español basadas SOLO en los siguientes apuntes.
Cada pregunta tiene exactamente 4 opciones y una sola correcta. "answer" es el índice (0 a 3) de la opción correcta.
Responde SOLO con un JSON con este formato exacto:
{"questions": [{"question": "texto", "options": ["a", "b", "c", "d"], "answer": 0}]}

APUNTES:
${clip(text)}`;
}

module.exports = { summaryPrompt, quizPrompt };
