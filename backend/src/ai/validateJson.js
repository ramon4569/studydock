// Valida el JSON que devuelve la IA. Si no cumple, lanza InvalidAiOutput
// y el proveedor reintenta una vez (RFC-0002).

class InvalidAiOutput extends Error {}

function parseJson(raw) {
  if (raw && typeof raw === 'object') return raw;
  const text = String(raw ?? '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '');
  try {
    return JSON.parse(text);
  } catch {
    throw new InvalidAiOutput('La IA no devolvió JSON válido');
  }
}

// Acepta { "summary": "..." } o un texto JSON simple. Devuelve el texto del resumen.
function validateSummary(raw) {
  const data = parseJson(raw);
  const summary = typeof data === 'string' ? data : data?.summary;
  if (typeof summary !== 'string' || !summary.trim()) {
    throw new InvalidAiOutput('Falta el campo "summary"');
  }
  return summary.trim();
}

// Acepta { "questions": [...] } o directamente la lista.
// Devuelve [{ question, options[], answer }] normalizado.
// Si se indica `expected`, exige al menos esa cantidad y recorta lo que sobre.
function validateQuiz(raw, expected) {
  const data = parseJson(raw);
  const list = Array.isArray(data) ? data : data?.questions;
  if (!Array.isArray(list) || list.length === 0) {
    throw new InvalidAiOutput('Falta la lista "questions"');
  }
  if (expected && list.length < expected) {
    throw new InvalidAiOutput(`Se pidieron ${expected} preguntas y llegaron ${list.length}`);
  }
  const wanted = expected ? list.slice(0, expected) : list;
  return wanted.map((q, i) => {
    const n = i + 1;
    if (typeof q?.question !== 'string' || !q.question.trim()) {
      throw new InvalidAiOutput(`Pregunta ${n}: falta el texto`);
    }
    const okOptions =
      Array.isArray(q.options) &&
      q.options.length >= 2 &&
      q.options.every((o) => typeof o === 'string' && o.trim());
    if (!okOptions) {
      throw new InvalidAiOutput(`Pregunta ${n}: "options" debe tener al menos 2 textos`);
    }
    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) {
      throw new InvalidAiOutput(`Pregunta ${n}: "answer" no es un índice válido`);
    }
    return {
      question: q.question.trim(),
      options: q.options.map((o) => o.trim()),
      answer: q.answer,
    };
  });
}

module.exports = { InvalidAiOutput, validateSummary, validateQuiz };
