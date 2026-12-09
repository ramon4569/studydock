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
    <input name="titulo" type="text" maxlength="200" placeholder="Título (por ejemplo, Redes - Tema 3)" required>
    <textarea name="contenido" rows="10" maxlength="50000" placeholder="Contenido de los apuntes" required></textarea>
    <div class="pie-form">
      <span class="contador">0 / 50.000 caracteres</span>
      <button type="submit">Guardar apuntes</button>
    </div>
    <p class="mensaje"></p>
  `;

  const contador = form.querySelector('.contador');
  form.contenido.addEventListener('input', () => {
    const n = form.contenido.value.length;
    contador.textContent = n.toLocaleString('es') + ' / 50.000 caracteres';
  });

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
  const tarjeta = crearTarjeta('Apuntes guardados');
  const estado = document.createElement('p');
  estado.textContent = 'Cargando...';
  tarjeta.appendChild(estado);
  contenedor.appendChild(tarjeta);

  try {
    const documentos = await listDocuments();
    if (documentos.length === 0) {
      estado.className = 'vacio';
      estado.textContent = 'Todavía no hay apuntes guardados.';
      return;
    }
    tarjeta.querySelector('h2').textContent = 'Apuntes guardados (' + documentos.length + ')';

    const lista = document.createElement('ul');
    lista.className = 'lista';
    documentos.forEach((doc) => {
      const item = document.createElement('li');
      const enlace = document.createElement('a');
      enlace.href = '#/documento/' + doc.id;
      const texto = document.createElement('span');
      texto.className = 'lista-texto';
      const titulo = document.createElement('strong');
      titulo.textContent = doc.title;
      const fecha = document.createElement('span');
      fecha.className = 'fecha';
      fecha.textContent = formatearFecha(doc.created_at);
      texto.append(titulo, fecha);
      const flecha = document.createElement('span');
      flecha.className = 'flecha';
      flecha.textContent = '›';
      enlace.append(texto, flecha);
      item.appendChild(enlace);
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
  volver.className = 'volver';
  volver.textContent = '‹ Volver a la lista';
  const borrar = document.createElement('button');
  borrar.type = 'button';
  borrar.className = 'secundario peligro';
  borrar.textContent = 'Eliminar apuntes';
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
  acciones.append(fecha, borrar);

  tarjeta.querySelector('h2').after(volver);
  tarjeta.append(texto, acciones);
  return doc;
}
