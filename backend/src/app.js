// Crea la app Express y registra rutas
const express = require('express');
const db = require('./db');
const { getProvider } = require('./ai/provider');
const { healthRoute } = require('./routes/health');
const { documentsRouter } = require('./routes/documents');
const { summariesRouter } = require('./routes/summaries');
const { quizzesRouter } = require('./routes/quizzes');
const { progressRouter } = require('./routes/progress');

function createApp({ query = db.query, provider = getProvider() } = {}) {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/health', healthRoute({ query }));
  app.use(documentsRouter({ query }));
  app.use(summariesRouter({ query, provider }));
  app.use(quizzesRouter({ query, provider }));
  app.use(progressRouter({ query }));

  app.use((req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada' });
  });

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err.expose && err.status) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error(err);
    res.status(500).json({ error: 'Error interno' });
  });

  return app;
}

module.exports = { createApp };
