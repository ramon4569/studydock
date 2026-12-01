// POST y GET /documents/:id/summary
const express = require('express');
const { HttpError, asyncHandler, parseId } = require('../http');
const { findDocument } = require('./documents');

function summariesRouter({ query, provider }) {
  const router = express.Router();

  router.post(
    '/documents/:id/summary',
    asyncHandler(async (req, res) => {
      const doc = await findDocument(query, parseId(req.params.id));
      const content = await provider.summarize(doc.content);
      const { rows } = await query(
        `INSERT INTO summaries (document_id, content, model)
         VALUES ($1, $2, $3)
         RETURNING id, document_id, content, model, created_at`,
        [doc.id, content, provider.model]
      );
      res.status(201).json(rows[0]);
    })
  );

  router.get(
    '/documents/:id/summary',
    asyncHandler(async (req, res) => {
      const id = parseId(req.params.id);
      const { rows } = await query(
        `SELECT id, document_id, content, model, created_at
         FROM summaries WHERE document_id = $1
         ORDER BY created_at DESC, id DESC LIMIT 1`,
        [id]
      );
      if (rows.length === 0) throw new HttpError(404, 'Este documento aún no tiene resumen');
      res.json(rows[0]);
    })
  );

  return router;
}

module.exports = { summariesRouter };
