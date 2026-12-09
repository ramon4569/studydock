// Pagina principal y navegacion - Persona C
// Las vistas se cambian con el hash de la URL: #/apuntes, #/documento/3, #/progreso
import { getHealth } from './api.js';
import { renderDocumentForm, renderDocumentList, renderDocument } from './documents.js';
import { renderSummary } from './summary.js';
import { renderQuiz } from './quiz.js';
import { renderProgress } from './progress.js';

const app = document.getElementById('app');
const estado = document.getElementById('health-status');

async function revisarBackend() {
  try {
    await getHealth();
    estado.className = 'estado ok';
    estado.textContent = 'Servidor en línea';
  } catch (error) {
    estado.className = 'estado error';
    estado.textContent = 'Servidor no disponible';
  }
}

function crearRejilla(clase) {
  const rejilla = document.createElement('div');
  rejilla.className = clase;
  app.appendChild(rejilla);
  return rejilla;
}

// Encabezado de la pagina de apuntes
function renderPortada() {
  const portada = document.createElement('section');
  portada.className = 'encabezado';
  portada.innerHTML = `
    <h1>Mis apuntes</h1>
    <p>Registre sus apuntes para generar resúmenes y cuestionarios con el modelo de lenguaje local.</p>
  `;
  app.appendChild(portada);
}

export async function navigate() {
  const [, vista, id] = location.hash.split('/');
  app.innerHTML = '';

  document.querySelectorAll('nav a').forEach((enlace) => {
    enlace.classList.toggle('activo', enlace.getAttribute('href') === '#/' + vista);
  });

  if (vista === 'documento' && id) {
    const rejilla = crearRejilla('rejilla-doc');
    const doc = await renderDocument(rejilla, id);
    if (doc) {
      await renderSummary(rejilla, doc.id);
      await renderQuiz(rejilla, doc.id);
    }
  } else if (vista === 'progreso') {
    await renderProgress(app);
  } else {
    renderPortada();
    const rejilla = crearRejilla('rejilla');
    renderDocumentForm(rejilla);
    await renderDocumentList(rejilla);
  }
}

export function init() {
  if (!location.hash) {
    location.hash = '#/apuntes';
  }
  window.addEventListener('hashchange', navigate);
  revisarBackend();
  navigate();
}

init();
