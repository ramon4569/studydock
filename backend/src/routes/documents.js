// CRUD /documents
const express = require('express');
const { HttpError, asyncHandler, parseId } = require('../http');

const MAX_TITLE = 200;
const MAX_CONTENT = 50000;

async function findDocument(query, id) {
  const { rows } = await query(
    'SELECT id, title, content, created_at FROM documents WHERE id = $1',
    [id]
  );
  if (rows.length === 0) throw new HttpError(404, 'Documento no encontrado');
  return rows[0];
}

function documentsRouter({ query }) {
  const router = express.Router();

  router.get(
    '/documents',
    asyncHandler(async (req, res) => {
      const { rows } = await query(
        'SELECT id, title, created_at FROM documents ORDER BY created_at DESC, id DESC'
      );
      res.json(rows);
    })
  );

  router.post(
    '/documents',
    asyncHandler(async (req, res) => {
      const { title, content } = req.body || {};
      if (typeof title !== 'string' || !title.trim() || title.trim().length > MAX_TITLE) {
        throw new HttpError(400, `title es obligatorio (máximo ${MAX_TITLE} caracteres)`);
      }
      if (typeof content !== 'string' || !content.trim() || content.length > MAX_CONTENT) {
        throw new HttpError(400, `content es obligatorio (máximo ${MAX_CONTENT} caracteres)`);
      }
      const { rows } = await query(
        'INSERT INTO documents (title, content) VALUES ($1, $2) RETURNING id, title, content, created_at',
        [title.trim(), content]
      );
      res.status(201).json(rows[0]);
    })
  );

  router.get(
    '/documents/:id',
    asyncHandler(async (req, res) => {
      res.json(await findDocument(query, parseId(req.params.id)));
    })
  );

  router.delete(
    '/documents/:id',
    asyncHandler(async (req, res) => {
      const { rowCount } = await query('DELETE FROM documents WHERE id = $1', [
        parseId(req.params.id),
      ]);
      if (rowCount === 0) throw new HttpError(404, 'Documento no encontrado');
      res.status(204).end();
    })
  );

  return router;
}

module.exports = { documentsRouter, findDocument };
