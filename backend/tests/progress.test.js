const request = require('supertest');
const { createApp } = require('../src/app');
const mock = require('../src/ai/mockProvider');

describe('GET /progress', () => {
  test('devuelve el historial y la media', async () => {
    const rows = [
      { id: 2, quiz_id: 1, document_id: 1, document_title: 'A', score: 3, total: 4, created_at: 'x' },
      { id: 1, quiz_id: 1, document_id: 1, document_title: 'A', score: 1, total: 4, created_at: 'x' },
    ];
    const query = jest.fn().mockResolvedValue({ rows });
    const res = await request(createApp({ query, provider: mock })).get('/progress');
    expect(res.status).toBe(200);
    expect(res.body.stats).toEqual({ attempts: 2, average_percent: 50 });
    expect(res.body.attempts).toHaveLength(2);
  });

  test('sin intentos devuelve ceros', async () => {
    const query = jest.fn().mockResolvedValue({ rows: [] });
    const res = await request(createApp({ query, provider: mock })).get('/progress');
    expect(res.body).toEqual({ stats: { attempts: 0, average_percent: 0 }, attempts: [] });
  });
});
