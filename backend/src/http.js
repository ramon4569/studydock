// Utilidades HTTP compartidas por las rutas

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
    this.expose = true;
  }
}

// Express 4 no captura los errores de funciones async: los pasamos a next()
function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

function parseId(value) {
  const n = Number(value);
  if (!Number.isInteger(n) || n <= 0) {
    throw new HttpError(400, 'El id debe ser un entero positivo');
  }
  return n;
}

module.exports = { HttpError, asyncHandler, parseId };
