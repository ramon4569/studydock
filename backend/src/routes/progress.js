// GET /progress (historial de intentos)
const express = require('express');
const { asyncHandler } = require('../http');

function progressRouter({ query }) {
  const router = express.Router();

  router.get(
    '/progress',
    asyncHandler(async (req, res) => {
      const { rows } = await query(
        `SELECT qa.id, qa.quiz_id, q.document_id, d.title AS document_title,
                qa.score, qa.total, qa.created_at
         FROM quiz_attempts qa
         JOIN quizzes q ON q.id = qa.quiz_id
         JOIN documents d ON d.id = q.document_id
         ORDER BY qa.created_at DESC, qa.id DESC
         LIMIT 100`
      );
      const percents = rows.map((r) => (r.score / r.total) * 100);
      const average = percents.length
        ? Math.round(percents.reduce((a, b) => a + b, 0) / percents.length)
        : 0;
      res.json({
        stats: { attempts: rows.length, average_percent: average },
        attempts: rows,
      });
    })
  );

  return router;
}

module.exports = { progressRouter };
