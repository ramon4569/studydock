// Llama a Ollama con format json, timeout (AI_TIMEOUT_MS) y 503 si el modelo carga
const { HttpError } = require('../http');
const { summaryPrompt, quizPrompt } = require('./prompts');
const { InvalidAiOutput, validateSummary, validateQuiz } = require('./validateJson');

const host = () => (process.env.OLLAMA_HOST || 'http://ollama:11434').replace(/\/$/, '');
const modelName = () => process.env.OLLAMA_MODEL || 'llama3.2:3b';
const timeoutMs = () => Number(process.env.AI_TIMEOUT_MS) || 120000;

const LOADING = 'Modelo cargando, intenta de nuevo en unos segundos';

async function callOllama(path, options) {
  let res;
  try {
    res = await fetch(`${host()}${path}`, {
      ...options,
      signal: AbortSignal.timeout(timeoutMs()),
    });
  } catch (err) {
    if (err.name === 'TimeoutError' || err.name === 'AbortError') {
      throw new HttpError(504, 'La IA tardó demasiado en responder');
    }
    // Ollama aún no acepta conexiones
    throw new HttpError(503, LOADING);
  }
  // 404: el modelo todavía se está descargando (ollama-init)
  if (res.status === 404 || res.status === 503) throw new HttpError(503, LOADING);
  if (!res.ok) throw new HttpError(502, `Ollama respondió con el código ${res.status}`);
  return res.json();
}

async function generate(prompt) {
  const data = await callOllama('/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: modelName(), prompt, stream: false, format: 'json' }),
  });
  return data.response;
}

// Pide la respuesta y la valida; si el JSON es inválido, reintenta 1 vez
async function generateValidated(prompt, validate) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      return validate(await generate(prompt));
    } catch (err) {
      if (!(err instanceof InvalidAiOutput)) throw err;
    }
  }
  throw new HttpError(502, 'La IA devolvió una respuesta inválida');
}

function summarize(text) {
  return generateValidated(summaryPrompt(text), validateSummary);
}

// Exige el número de preguntas pedido y reintenta una vez (RFC-0002).
// Si tras el reintento siguen faltando preguntas válidas, devuelve las que haya:
// es mejor un quiz más corto que un error.
async function generateQuiz(text, count = 5) {
  const prompt = quizPrompt(text, count);
  let partial = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    const raw = await generate(prompt);
    try {
      return validateQuiz(raw, count);
    } catch (err) {
      if (!(err instanceof InvalidAiOutput)) throw err;
      try {
        partial = validateQuiz(raw);
      } catch {
        // JSON inválido: se descarta este intento
      }
    }
  }
  if (partial) return partial;
  throw new HttpError(502, 'La IA devolvió una respuesta inválida');
}

async function isModelReady() {
  try {
    const data = await callOllama('/api/tags', { method: 'GET' });
    const wanted = modelName();
    return (data.models || []).some(
      (m) => m.name === wanted || m.name === `${wanted}:latest`
    );
  } catch {
    return false;
  }
}

module.exports = {
  summarize,
  generateQuiz,
  isModelReady,
  get model() {
    return modelName();
  },
};
