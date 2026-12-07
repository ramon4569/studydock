// Vista de resumen - Persona C
import { getSummary, requestSummary } from './api.js';
import { showLoader, hideLoader } from './loader.js';
import { formatearFecha } from './documents.js';

export async function renderSummary(contenedor, documentId) {
  const tarjeta = document.createElement('section');
  tarjeta.className = 'tarjeta';
  tarjeta.innerHTML = `
    <span class="etiqueta">Paso 2 · IA local</span>
    <h2>Resumen</h2>
    <div class="resumen">Cargando...</div>
    <p class="detalle"></p>
    <button type="button">Generar resumen</button>
    <p class="mensaje"></p>
  `;
  contenedor.appendChild(tarjeta);

  const texto = tarjeta.querySelector('.resumen');
  const detalle = tarjeta.querySelector('.detalle');
  const boton = tarjeta.querySelector('button');
  const mensaje = tarjeta.querySelector('.mensaje');

  function pintar(resumen) {
    if (!resumen) {
      texto.textContent = 'Estos apuntes todavía no tienen resumen. Pulsa «Generar resumen» y la IA lo preparará en menos de un minuto.';
      detalle.textContent = '';
      boton.textContent = 'Generar resumen';
      return;
    }
    texto.textContent = resumen.content;
    detalle.textContent = 'Modelo: ' + resumen.model + ' · ' + formatearFecha(resumen.created_at);
    boton.textContent = 'Generar otro resumen';
  }

  boton.addEventListener('click', async () => {
    mensaje.textContent = '';
    boton.disabled = true;
    showLoader('Generando el resumen...');
    try {
      pintar(await requestSummary(documentId));
    } catch (error) {
      mensaje.textContent = error.message;
    } finally {
      hideLoader();
      boton.disabled = false;
    }
  });

  try {
    pintar(await getSummary(documentId));
  } catch (error) {
    texto.textContent = '';
    mensaje.textContent = error.message;
  }
}
