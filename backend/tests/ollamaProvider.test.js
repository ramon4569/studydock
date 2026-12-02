const ollama = require('../src/ai/ollamaProvider');

const quiz = { questions: [{ question: 'P', options: ['a', 'b'], answer: 0 }] };

function reply(response) {
  return { ok: true, status: 200, json: async () => ({ response: JSON.stringify(response) }) };
}

describe('ollamaProvider', () => {
  beforeEach(() => {
    process.env.OLLAMA_HOST = 'http://ollama:11434';
    process.env.OLLAMA_MODEL = 'modelo-test';
    jest.spyOn(global, 'fetch');
  });
  afterEach(() => jest.restoreAllMocks());

  test('summarize pide format json al modelo configurado', async () => {
    global.fetch.mockResolvedValue(reply({ summary: 'Hola' }));
    await expect(ollama.summarize('texto')).resolves.toBe('Hola');
    const [url, options] = global.fetch.mock.calls[0];
    expect(url).toBe('http://ollama:11434/api/generate');
    const body = JSON.parse(options.body);
    expect(body).toMatchObject({ model: 'modelo-test', format: 'json', stream: false });
    expect(ollama.model).toBe('modelo-test');
  });

  test('reintenta una vez si el JSON es inválido', async () => {
    global.fetch
      .mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ response: 'basura' }) })
      .mockResolvedValueOnce(reply(quiz));
    await expect(ollama.generateQuiz('texto', 1)).resolves.toEqual(quiz.questions);
    expect(global.fetch).toHaveBeenCalledTimes(2);
  });

  test('responde 502 si el JSON sigue inválido tras el reintento', async () => {
    global.fetch.mockResolvedValue({ ok: true, status: 200, json: async () => ({ response: 'x' }) });
    await expect(ollama.generateQuiz('texto', 1)).rejects.toMatchObject({ status: 502 });
    expect(global.fetch).toHaveBeenCalledTimes(2);
  });

  test('responde 503 «modelo cargando» si Ollama no conecta', async () => {
    global.fetch.mockRejectedValue(new TypeError('fetch failed'));
    await expect(ollama.summarize('texto')).rejects.toMatchObject({ status: 503 });
  });

  test('responde 503 si el modelo aún no se ha descargado (404)', async () => {
    global.fetch.mockResolvedValue({ ok: false, status: 404 });
    await expect(ollama.summarize('texto')).rejects.toMatchObject({ status: 503 });
  });

  test('responde 504 si se agota el tiempo', async () => {
    const err = new Error('timeout');
    err.name = 'TimeoutError';
    global.fetch.mockRejectedValue(err);
    await expect(ollama.summarize('texto')).rejects.toMatchObject({ status: 504 });
  });

  test('isModelReady comprueba /api/tags', async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ models: [{ name: 'modelo-test:latest' }] }),
    });
    await expect(ollama.isModelReady()).resolves.toBe(true);
    global.fetch.mockRejectedValue(new TypeError('fetch failed'));
    await expect(ollama.isModelReady()).resolves.toBe(false);
  });

  test('reintenta si llegan menos preguntas de las pedidas', async () => {
    const una = { questions: [quiz.questions[0]] };
    const dos = { questions: [quiz.questions[0], quiz.questions[0]] };
    global.fetch.mockResolvedValueOnce(reply(una)).mockResolvedValueOnce(reply(dos));
    await expect(ollama.generateQuiz('texto', 2)).resolves.toHaveLength(2);
    expect(global.fetch).toHaveBeenCalledTimes(2);
  });

  test('devuelve las preguntas que haya si tras el reintento siguen faltando', async () => {
    global.fetch.mockResolvedValue(reply({ questions: [quiz.questions[0]] }));
    await expect(ollama.generateQuiz('texto', 5)).resolves.toHaveLength(1);
    expect(global.fetch).toHaveBeenCalledTimes(2);
  });

  test('el prompt pide exactamente el número de preguntas', async () => {
    global.fetch.mockResolvedValue(reply({ questions: [quiz.questions[0], quiz.questions[0], quiz.questions[0]] }));
    await ollama.generateQuiz('texto', 3);
    const body = JSON.parse(global.fetch.mock.calls[0][1].body);
    expect(body.prompt).toContain('EXACTAMENTE 3 preguntas');
  });
});
