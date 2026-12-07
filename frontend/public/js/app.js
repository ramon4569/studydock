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
    estado.textContent = 'Backend en línea';
  } catch (error) {
    estado.className = 'estado error';
    estado.textContent = 'Backend no disponible';
  }
}

function crearRejilla(clase) {
  const rejilla = document.createElement('div');
  rejilla.className = clase;
  app.appendChild(rejilla);
  return rejilla;
}

// Bienvenida de la pagina de apuntes con los tres pasos de la app
function renderPortada() {
  const portada = document.createElement('section');
  portada.className = 'portada';
  portada.innerHTML = `
    <h1>Estudia mejor con tus propios apuntes</h1>
    <p>Pega tus apuntes y una IA que corre en tu equipo te prepara un resumen y un quiz para repasar. Sin internet y sin enviar tus datos fuera.</p>
    <ol class="pasos">
      <li><b>1</b>Pega tus apuntes</li>
      <li><b>2</b>Genera el resumen</li>
      <li><b>3</b>Practica con el quiz</li>
      <li><b>4</b>Mira tu progreso</li>
    </ol>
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
