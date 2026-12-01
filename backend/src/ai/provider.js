// Elige proveedor según AI_PROVIDER (ollama | mock)
// Interfaz: summarize(text) y generateQuiz(text, count). Ver RFC-0002.

function getProvider() {
  const name = process.env.AI_PROVIDER || 'mock';
  switch (name) {
    case 'mock':
      return require('./mockProvider');
    case 'ollama':
      return require('./ollamaProvider');
    default:
      throw new Error(`AI_PROVIDER no válido: "${name}" (usa "ollama" o "mock")`);
  }
}

module.exports = { getProvider };
