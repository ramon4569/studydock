// Crea la app Express y registra rutas
const express = require('express');
const db = require('./db');
const { healthRoute } = require('./routes/health');

function createApp({ query = db.query } = {}) {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/health', healthRoute({ query }));

  app.use((req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada' });
  });

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: 'Error interno' });
  });

  return app;
}

module.exports = { createApp };
