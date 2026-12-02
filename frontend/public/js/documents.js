// Pegar apuntes y listar documentos - Persona C
import { listDocuments, createDocument, getDocument, deleteDocument } from './api.js';
import { showLoader, hideLoader } from './loader.js';

export function formatearFecha(fecha) {
  return new Date(fecha).toLocaleString('es-DO', { dateStyle: 'medium', timeStyle: 'short' });
}

function crearTarjeta(titulo) {
  const tarjeta = document.createElement('section');
  tarjeta.className = 'tarjeta';
  const h2 = document.createElement('h2');
  h2.textContent = titulo;
  tarjeta.appendChild(h2);
  return tarjeta;
}

export function renderDocumentForm(contenedor) {
  const tarjeta = crearTarjeta('Nuevos apuntes');
  const form = document.createElement('form');
  form.className = 'formulario';
  form.innerHTML = `
    <input name="titulo" type="text" maxlength="200" placeholder="Título (ej. Redes - Tema 3)" required>
    <textarea name="contenido" rows="8" maxlength="50000" placeholder="Pega aquí tus apuntes" required></textarea>
    <button type="submit">Guardar apuntes</button>
    <p class="mensaje"></p>
  `;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const titulo = form.titulo.value.trim();
    const contenido = form.contenido.value;
    const mensaje = form.querySelector('.mensaje');

    if (!titulo || !contenido.trim()) {
      mensaje.textContent = 'Ponle un título y pega tus apuntes.';
      return;
    }

    showLoader('Guardando...');
    try {
      const doc = await createDocument(titulo, contenido);
      location.hash = '#/documento/' + doc.id;
    } catch (error) {
      mensaje.textContent = error.message;
    } finally {
      hideLoader();
    }
  });

  tarjeta.appendChild(form);
  contenedor.appendChild(tarjeta);
}

export async function renderDocumentList(contenedor) {
  const tarjeta = crearTarjeta('Mis apuntes');
  const estado = document.createElement('p');
  estado.textContent = 'Cargando...';
  tarjeta.appendChild(estado);
  contenedor.appendChild(tarjeta);

  try {
    const documentos = await listDocuments();
    if (documentos.length === 0) {
      estado.textContent = 'Todavía no has guardado apuntes.';
      return;
    }

    const lista = document.createElement('ul');
    lista.className = 'lista';
    documentos.forEach((doc) => {
      const item = document.createElement('li');
      const enlace = document.createElement('a');
      enlace.href = '#/documento/' + doc.id;
      enlace.textContent = doc.title;
      const fecha = document.createElement('span');
      fecha.className = 'fecha';
      fecha.textContent = formatearFecha(doc.created_at);
      item.append(enlace, fecha);
      lista.appendChild(item);
    });
    estado.replaceWith(lista);
  } catch (error) {
    estado.textContent = 'No se pudieron cargar los apuntes: ' + error.message;
  }
}

// Muestra un documento. Devuelve el documento o null si no se pudo cargar
export async function renderDocument(contenedor, id) {
  const tarjeta = crearTarjeta('Apuntes');
  contenedor.appendChild(tarjeta);

  let doc;
  try {
    doc = await getDocument(id);
  } catch (error) {
    const mensaje = document.createElement('p');
    mensaje.className = 'mensaje';
    mensaje.textContent = error.message;
    tarjeta.appendChild(mensaje);
    return null;
  }

  tarjeta.querySelector('h2').textContent = doc.title;

  const fecha = document.createElement('p');
  fecha.className = 'detalle';
  fecha.textContent = 'Guardado el ' + formatearFecha(doc.created_at);

  const texto = document.createElement('div');
  texto.className = 'apuntes';
  texto.textContent = doc.content;

  const acciones = document.createElement('div');
  acciones.className = 'acciones';
  const volver = document.createElement('a');
  volver.href = '#/apuntes';
  volver.textContent = '← Volver';
  const borrar = document.createElement('button');
  borrar.type = 'button';
  borrar.className = 'secundario';
  borrar.textContent = 'Borrar apuntes';
  borrar.addEventListener('click', async () => {
    if (!confirm('¿Borrar estos apuntes con su resumen y sus quizzes?')) {
      return;
    }
    try {
      await deleteDocument(doc.id);
      location.hash = '#/apuntes';
    } catch (error) {
      alert(error.message);
    }
  });
  acciones.append(volver, borrar);

  tarjeta.append(fecha, texto, acciones);
  return doc;
}
