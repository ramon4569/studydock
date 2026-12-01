// Quiz de un documento e intentos: /documents/:id/quiz y /quizzes/:id/attempts
const express = require('express');
const { HttpError, asyncHandler, parseId } = require('../http');
const { findDocument } = require('./documents');

const DEFAULT_COUNT = 5;
const MAX_COUNT = 10;

// El cliente no recibe la respuesta correcta hasta enviar un intento
function publicQuiz(row) {
  return {
    ...row,
    questions: row.questions.map(({ question, options }) => ({ question, options })),
  };
}

function quizzesRouter({ query, provider }) {
  const router = express.Router();

  router.post(
    '/documents/:id/quiz',
    asyncHandler(async (req, res) => {
      const doc = await findDocument(query, parseId(req.params.id));
      const count = req.body?.count ?? DEFAULT_COUNT;
      if (!Number.isInteger(count) || count < 1 || count > MAX_COUNT) {
        throw new HttpError(400, `count debe ser un entero entre 1 y ${MAX_COUNT}`);
      }
      const questions = await provider.generateQuiz(doc.content, count);
      const { rows } = await query(
        `INSERT INTO quizzes (document_id, questions, model)
         VALUES ($1, $2, $3)
         RETURNING id, document_id, questions, model, created_at`,
        [doc.id, JSON.stringify(questions), provider.model]
      );
      res.status(201).json(publicQuiz(rows[0]));
    })
  );

  router.get(
    '/documents/:id/quiz',
    asyncHandler(async (req, res) => {
      const id = parseId(req.params.id);
      const { rows } = await query(
        `SELECT id, document_id, questions, model, created_at
         FROM quizzes WHERE document_id = $1
         ORDER BY created_at DESC, id DESC LIMIT 1`,
        [id]
      );
      if (rows.length === 0) throw new HttpError(404, 'Este documento aún no tiene quiz');
      res.json(publicQuiz(rows[0]));
    })
  );

  router.post(
    '/quizzes/:id/attempts',
    asyncHandler(async (req, res) => {
      const id = parseId(req.params.id);
      const { rows } = await query('SELECT id, questions FROM quizzes WHERE id = $1', [id]);
      if (rows.length === 0) throw new HttpError(404, 'Quiz no encontrado');

      const { questions } = rows[0];
      const answers = req.body?.answers;
      const valid =
        Array.isArray(answers) &&
        answers.length === questions.length &&
        answers.every(
          (a, i) => Number.isInteger(a) && a >= 0 && a < questions[i].options.length
        );
      if (!valid) {
        throw new HttpError(400, 'answers debe tener un índice válido por cada pregunta');
      }

      const results = questions.map((q, i) => ({
        chosen: answers[i],
        answer: q.answer,
        correct: answers[i] === q.answer,
      }));
      const score = results.filter((r) => r.correct).length;
      const total = questions.length;

      const saved = await query(
        `INSERT INTO quiz_attempts (quiz_id, answers, score, total)
         VALUES ($1, $2, $3, $4)
         RETURNING id, created_at`,
        [id, JSON.stringify(answers), score, total]
      );
      res.status(201).json({
        id: saved.rows[0].id,
        quiz_id: id,
        score,
        total,
        results,
        created_at: saved.rows[0].created_at,
      });
    })
  );

  return router;
}

module.exports = { quizzesRouter };
