const request = require('supertest');
const { createApp } = require('../src/app');
const mock = require('../src/ai/mockProvider');

const doc = { id: 1, title: 'Apuntes', content: 'texto', created_at: '2026-12-01T10:00:00Z' };

function appWith(query) {
  return createApp({ query, provider: mock });
}

describe('documentos', () => {
  test('GET /documents lista los documentos', async () => {
    const query = jest.fn().mockResolvedValue({ rows: [{ id: 1, title: 'Apuntes' }] });
    const res = await request(appWith(query)).get('/documents');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([{ id: 1, title: 'Apuntes' }]);
  });

  test('POST /documents crea un documento', async () => {
    const query = jest.fn().mockResolvedValue({ rows: [doc] });
    const res = await request(appWith(query))
      .post('/documents')
      .send({ title: '  Apuntes  ', content: 'texto' });
    expect(res.status).toBe(201);
    expect(res.body).toEqual(doc);
    expect(query.mock.calls[0][1]).toEqual(['Apuntes', 'texto']);
  });

  test.each([
    [{}],
    [{ title: '', content: 'x' }],
    [{ title: 'x', content: '   ' }],
    [{ title: 'a'.repeat(201), content: 'x' }],
  ])('POST /documents con datos inválidos responde 400', async (body) => {
    const query = jest.fn();
    const res = await request(appWith(query)).post('/documents').send(body);
    expect(res.status).toBe(400);
    expect(query).not.toHaveBeenCalled();
  });

  test('GET /documents/:id devuelve el documento', async () => {
    const query = jest.fn().mockResolvedValue({ rows: [doc] });
    const res = await request(appWith(query)).get('/documents/1');
    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Apuntes');
  });

  test('GET /documents/:id inexistente responde 404', async () => {
    const query = jest.fn().mockResolvedValue({ rows: [] });
    const res = await request(appWith(query)).get('/documents/99');
    expect(res.status).toBe(404);
  });

  test('un id no numérico responde 400', async () => {
    const res = await request(appWith(jest.fn())).get('/documents/abc');
    expect(res.status).toBe(400);
  });

  test('DELETE /documents/:id responde 204', async () => {
    const query = jest.fn().mockResolvedValue({ rowCount: 1 });
    const res = await request(appWith(query)).delete('/documents/1');
    expect(res.status).toBe(204);
  });

  test('DELETE /documents/:id inexistente responde 404', async () => {
    const query = jest.fn().mockResolvedValue({ rowCount: 0 });
    const res = await request(appWith(query)).delete('/documents/1');
    expect(res.status).toBe(404);
  });

  test('un JSON mal formado responde 400', async () => {
    const res = await request(appWith(jest.fn()))
      .post('/documents')
      .set('Content-Type', 'application/json')
      .send('{malo');
    expect(res.status).toBe(400);
  });
});
