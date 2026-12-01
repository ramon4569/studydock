const request = require('supertest');
const { createApp } = require('../src/app');
const mock = require('../src/ai/mockProvider');

const doc = { id: 1, title: 'Apuntes', content: 'texto', created_at: 'x' };
const questions = [
  { question: 'P1', options: ['a', 'b', 'c', 'd'], answer: 1 },
  { question: 'P2', options: ['a', 'b', 'c', 'd'], answer: 2 },
];

function appWith(query) {
  return createApp({ query, provider: mock });
}

describe('quiz', () => {
  test('POST /documents/:id/quiz genera el quiz sin revelar las respuestas', async () => {
    const query = jest
      .fn()
      .mockResolvedValueOnce({ rows: [doc] })
      .mockImplementationOnce(async (sql, params) => ({
        rows: [{ id: 3, document_id: 1, questions: JSON.parse(params[1]), model: 'mock' }],
      }));
    const res = await request(appWith(query)).post('/documents/1/quiz').send({ count: 3 });
    expect(res.status).toBe(201);
    expect(res.body.questions).toHaveLength(3);
    expect(res.body.questions[0]).toEqual({
      question: expect.any(String),
      options: expect.any(Array),
    });
    expect(res.body.questions[0]).not.toHaveProperty('answer');
  });

  test('count fuera de rango responde 400', async () => {
    const query = jest.fn().mockResolvedValue({ rows: [doc] });
    const res = await request(appWith(query)).post('/documents/1/quiz').send({ count: 50 });
    expect(res.status).toBe(400);
  });

  test('GET /documents/:id/quiz sin quiz responde 404', async () => {
    const query = jest.fn().mockResolvedValue({ rows: [] });
    const res = await request(appWith(query)).get('/documents/1/quiz');
    expect(res.status).toBe(404);
  });

  test('GET /documents/:id/quiz oculta las respuestas', async () => {
    const query = jest.fn().mockResolvedValue({ rows: [{ id: 3, document_id: 1, questions }] });
    const res = await request(appWith(query)).get('/documents/1/quiz');
    expect(res.status).toBe(200);
    expect(res.body.questions[0]).not.toHaveProperty('answer');
  });
});

describe('intentos', () => {
  test('POST /quizzes/:id/attempts corrige y guarda el intento', async () => {
    const query = jest
      .fn()
      .mockResolvedValueOnce({ rows: [{ id: 3, questions }] })
      .mockResolvedValueOnce({ rows: [{ id: 9, created_at: 'x' }] });
    const res = await request(appWith(query))
      .post('/quizzes/3/attempts')
      .send({ answers: [1, 0] });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ id: 9, quiz_id: 3, score: 1, total: 2 });
    expect(res.body.results).toEqual([
      { chosen: 1, answer: 1, correct: true },
      { chosen: 0, answer: 2, correct: false },
    ]);
  });

  test.each([[{}], [{ answers: [1] }], [{ answers: [1, 9] }], [{ answers: ['a', 'b'] }]])(
    'respuestas inválidas responden 400',
    async (body) => {
      const query = jest.fn().mockResolvedValue({ rows: [{ id: 3, questions }] });
      const res = await request(appWith(query)).post('/quizzes/3/attempts').send(body);
      expect(res.status).toBe(400);
    }
  );

  test('quiz inexistente responde 404', async () => {
    const query = jest.fn().mockResolvedValue({ rows: [] });
    const res = await request(appWith(query)).post('/quizzes/3/attempts').send({ answers: [] });
    expect(res.status).toBe(404);
  });
});
