const request = require('supertest');
const { createApp } = require('../src/app');
const mock = require('../src/ai/mockProvider');
const { HttpError } = require('../src/http');

const doc = { id: 1, title: 'Apuntes', content: 'uno dos tres', created_at: 'x' };
const summary = { id: 7, document_id: 1, content: 'Resumen', model: 'mock', created_at: 'x' };

describe('resúmenes', () => {
  test('POST /documents/:id/summary genera y guarda el resumen', async () => {
    const query = jest
      .fn()
      .mockResolvedValueOnce({ rows: [doc] })
      .mockResolvedValueOnce({ rows: [summary] });
    const res = await request(createApp({ query, provider: mock })).post('/documents/1/summary');
    expect(res.status).toBe(201);
    expect(res.body).toEqual(summary);
    const [, params] = query.mock.calls[1];
    expect(params[0]).toBe(1);
    expect(params[1]).toContain('3 palabras');
    expect(params[2]).toBe('mock');
  });

  test('documento inexistente responde 404', async () => {
    const query = jest.fn().mockResolvedValue({ rows: [] });
    const res = await request(createApp({ query, provider: mock })).post('/documents/1/summary');
    expect(res.status).toBe(404);
  });

  test('si la IA está cargando responde 503', async () => {
    const query = jest.fn().mockResolvedValue({ rows: [doc] });
    const provider = {
      model: 'x',
      summarize: async () => {
        throw new HttpError(503, 'Modelo cargando');
      },
    };
    const res = await request(createApp({ query, provider })).post('/documents/1/summary');
    expect(res.status).toBe(503);
    expect(res.body.error).toMatch(/cargando/i);
  });

  test('GET /documents/:id/summary devuelve el último resumen', async () => {
    const query = jest.fn().mockResolvedValue({ rows: [summary] });
    const res = await request(createApp({ query, provider: mock })).get('/documents/1/summary');
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(7);
  });

  test('GET sin resumen responde 404', async () => {
    const query = jest.fn().mockResolvedValue({ rows: [] });
    const res = await request(createApp({ query, provider: mock })).get('/documents/1/summary');
    expect(res.status).toBe(404);
  });
});
