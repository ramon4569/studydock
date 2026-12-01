const { getProvider } = require('../src/ai/provider');
const mock = require('../src/ai/mockProvider');

describe('proveedor de IA', () => {
  const original = process.env.AI_PROVIDER;
  afterEach(() => {
    if (original === undefined) delete process.env.AI_PROVIDER;
    else process.env.AI_PROVIDER = original;
  });

  test('AI_PROVIDER=mock devuelve el mockProvider', () => {
    process.env.AI_PROVIDER = 'mock';
    expect(getProvider()).toBe(mock);
  });

  test('sin AI_PROVIDER usa el mock', () => {
    delete process.env.AI_PROVIDER;
    expect(getProvider()).toBe(mock);
  });

  test('un valor desconocido lanza error', () => {
    process.env.AI_PROVIDER = 'otro';
    expect(() => getProvider()).toThrow(/AI_PROVIDER no válido/);
  });
});

describe('mockProvider', () => {
  test('summarize devuelve un texto', async () => {
    const out = await mock.summarize('uno dos tres');
    expect(typeof out).toBe('string');
    expect(out).toContain('3 palabras');
  });

  test('generateQuiz devuelve preguntas con el formato de quizzes.questions', async () => {
    const quiz = await mock.generateQuiz('texto', 4);
    expect(quiz).toHaveLength(4);
    for (const q of quiz) {
      expect(typeof q.question).toBe('string');
      expect(q.options).toHaveLength(4);
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.answer).toBeLessThan(q.options.length);
    }
  });
});
