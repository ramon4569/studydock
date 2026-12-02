// Proveedor simulado para tests y CI: determinista y sin red

async function summarize(text) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  const excerpt = words.slice(0, 20).join(' ');
  return `Resumen simulado (${words.length} palabras): ${excerpt}`;
}

async function generateQuiz(text, count = 3) {
  const total = Math.max(1, Math.min(Number(count) || 3, 10));
  return Array.from({ length: total }, (_, i) => ({
    question: `Pregunta simulada ${i + 1}`,
    options: ['Opción A', 'Opción B', 'Opción C', 'Opción D'],
    answer: i % 4,
  }));
}

module.exports = { summarize, generateQuiz, model: 'mock' };
