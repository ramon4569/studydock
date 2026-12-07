// Historial y progreso - Persona C
import { getProgress } from './api.js';
import { formatearFecha } from './documents.js';

export async function renderProgress(contenedor) {
  const tarjeta = document.createElement('section');
  tarjeta.className = 'tarjeta';
  tarjeta.innerHTML = '<span class="etiqueta">Paso 4 · Seguimiento</span><h2>Mi progreso</h2><p>Cargando...</p>';
  contenedor.appendChild(tarjeta);
  const estado = tarjeta.querySelector('p');

  let progreso;
  try {
    progreso = await getProgress();
  } catch (error) {
    estado.className = 'mensaje';
    estado.textContent = 'No se pudo cargar el progreso: ' + error.message;
    return;
  }

  const { stats, attempts } = progreso;
  const mejor = attempts.reduce((max, a) => Math.max(max, Math.round((a.score / a.total) * 100)), 0);
  const resumen = document.createElement('div');
  resumen.className = 'stats';
  resumen.innerHTML = `
    <div class="stat"><strong>${Number(stats.attempts)}</strong><span>quizzes hechos</span></div>
    <div class="stat"><strong>${Number(stats.average_percent)}%</strong><span>nota promedio</span></div>
    <div class="stat"><strong>${attempts.length ? mejor + '%' : '—'}</strong><span>mejor nota</span></div>
  `;
  estado.replaceWith(resumen);

  if (attempts.length === 0) {
    const vacio = document.createElement('p');
    vacio.className = 'vacio';
    vacio.textContent = 'Todavía no has hecho ningún quiz. Abre unos apuntes y practica con el quiz.';
    tarjeta.appendChild(vacio);
    return;
  }

  const tabla = document.createElement('table');
  tabla.innerHTML = '<thead><tr><th>Fecha</th><th>Apuntes</th><th>Nota</th></tr></thead>';
  const cuerpo = document.createElement('tbody');
  attempts.forEach((intento) => {
    const fila = document.createElement('tr');

    const fecha = document.createElement('td');
    fecha.textContent = formatearFecha(intento.created_at);

    const apuntes = document.createElement('td');
    const enlace = document.createElement('a');
    enlace.href = '#/documento/' + intento.document_id;
    enlace.textContent = intento.document_title;
    apuntes.appendChild(enlace);

    const nota = document.createElement('td');
    const porcentaje = Math.round((intento.score / intento.total) * 100);
    nota.className = porcentaje >= 70 ? 'ok' : 'error';
    const barra = document.createElement('div');
    barra.className = 'barra';
    const fondo = document.createElement('div');
    fondo.className = 'barra-fondo';
    const relleno = document.createElement('div');
    relleno.className = 'barra-relleno';
    relleno.style.width = porcentaje + '%';
    fondo.appendChild(relleno);
    const cifra = document.createElement('span');
    cifra.textContent = intento.score + '/' + intento.total + ' (' + porcentaje + '%)';
    barra.append(fondo, cifra);
    nota.appendChild(barra);

    fila.append(fecha, apuntes, nota);
    cuerpo.appendChild(fila);
  });
  tabla.appendChild(cuerpo);
  tarjeta.appendChild(tabla);
}
