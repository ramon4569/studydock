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
    estado.textContent = '● Backend en línea';
  } catch (error) {
    estado.className = 'estado error';
    estado.textContent = '● Backend no disponible';
  }
}

export async function navigate() {
  const [, vista, id] = location.hash.split('/');
  app.innerHTML = '';

  document.querySelectorAll('nav a').forEach((enlace) => {
    enlace.classList.toggle('activo', enlace.getAttribute('href') === '#/' + vista);
  });

  if (vista === 'documento' && id) {
    const doc = await renderDocument(app, id);
    if (doc) {
      await renderSummary(app, doc.id);
      await renderQuiz(app, doc.id);
    }
  } else if (vista === 'progreso') {
    await renderProgress(app);
  } else {
    renderDocumentForm(app);
    await renderDocumentList(app);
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
