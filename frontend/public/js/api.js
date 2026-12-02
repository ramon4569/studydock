// Llamadas al backend - Persona C
// Rutas y formatos segun el contrato de la API (docs/rfcs/0006-contrato-api-rest.md)

async function pedir(ruta, opciones = {}) {
  const res = await fetch('/api' + ruta, {
    ...opciones,
    headers: { 'Content-Type': 'application/json' },
  });

  if (res.status === 204) {
    return null;
  }

  const datos = await res.json().catch(() => null);
  if (!res.ok) {
    const error = new Error(mensajeDeError(res.status, datos));
    error.status = res.status;
    throw error;
  }
  return datos;
}

// Mensajes para los errores de la IA (503, 504 y 502 en el RFC-0006)
function mensajeDeError(status, datos) {
  if (status === 503) {
    return 'La IA todavía está cargando el modelo. Espera un momento y vuelve a intentarlo.';
  }
  if (status === 504) {
    return 'La IA tardó demasiado en responder. Vuelve a intentarlo.';
  }
  if (status === 502) {
    return 'La IA devolvió una respuesta que no se pudo leer. Vuelve a intentarlo.';
  }
  return (datos && datos.error) || 'Error ' + status;
}

// Si no existe (404) devuelve null en vez de error
async function pedirSiExiste(ruta) {
  try {
    return await pedir(ruta);
  } catch (error) {
    if (error.status === 404) {
      return null;
    }
    throw error;
  }
}

export async function getHealth() {
  const res = await fetch('/api/health');
  if (!res.ok) {
    throw new Error('Error ' + res.status);
  }
  return res.json();
}

export function listDocuments() {
  return pedir('/documents');
}

export function createDocument(title, content) {
  return pedir('/documents', {
    method: 'POST',
    body: JSON.stringify({ title, content }),
  });
}

export function getDocument(id) {
  return pedir('/documents/' + id);
}

export function deleteDocument(id) {
  return pedir('/documents/' + id, { method: 'DELETE' });
}

export function getSummary(documentId) {
  return pedirSiExiste('/documents/' + documentId + '/summary');
}

export function requestSummary(documentId) {
  return pedir('/documents/' + documentId + '/summary', { method: 'POST' });
}

export function getQuiz(documentId) {
  return pedirSiExiste('/documents/' + documentId + '/quiz');
}

export function requestQuiz(documentId, count = 5) {
  return pedir('/documents/' + documentId + '/quiz', {
    method: 'POST',
    body: JSON.stringify({ count }),
  });
}

export function sendAttempt(quizId, answers) {
  return pedir('/quizzes/' + quizId + '/attempts', {
    method: 'POST',
    body: JSON.stringify({ answers }),
  });
}

export function getProgress() {
  return pedir('/progress');
}
