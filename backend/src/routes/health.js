// GET /health
// Devuelve 200 si el backend y la base de datos responden, 503 si la base falla.

function healthRoute({ query }) {
  return async (req, res) => {
    try {
      await query('SELECT 1');
      res.json({ status: 'ok', db: 'up', ai: process.env.AI_PROVIDER || 'mock' });
    } catch {
      res.status(503).json({ status: 'error', db: 'down' });
    }
  };
}

module.exports = { healthRoute };
