// Arranca el servidor en el puerto 3000
const { createApp } = require('./app');
const db = require('./db');

function start() {
  const port = Number(process.env.PORT) || 3000;
  const server = createApp().listen(port, () => {
    console.log(`StudyDock backend escuchando en el puerto ${port}`);
  });

  const stop = () => {
    server.close(() => db.close().finally(() => process.exit(0)));
  };
  process.on('SIGTERM', stop);
  process.on('SIGINT', stop);

  return server;
}

if (require.main === module) {
  start();
}

module.exports = { start };
