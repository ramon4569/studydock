const request = require('supertest');
const { createApp } = require('../src/app');

describe('GET /health', () => {
  test('responde 200 cuando la base de datos responde', async () => {
    const app = createApp({ query: async () => ({ rows: [{ '?column?': 1 }] }) });
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ status: 'ok', db: 'up' });
  });

  test('responde 503 cuando la base de datos falla', async () => {
    const app = createApp({
      query: async () => {
        throw new Error('sin conexión');
      },
    });
    const res = await request(app).get('/health');
    expect(res.status).toBe(503);
    expect(res.body).toMatchObject({ status: 'error', db: 'down' });
  });

  test('ruta inexistente responde 404', async () => {
    const app = createApp({ query: async () => ({}) });
    const res = await request(app).get('/nada');
    expect(res.status).toBe(404);
  });
});
