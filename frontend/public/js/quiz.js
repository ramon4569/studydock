// Vista de quiz - Persona C
// El backend no manda la respuesta correcta hasta que se envia el intento (RFC-0006)
import { getQuiz, requestQuiz, sendAttempt } from './api.js';
import { showLoader, hideLoader } from './loader.js';

export async function renderQuiz(contenedor, documentId) {
  const tarjeta = document.createElement('section');
  tarjeta.className = 'tarjeta';
  tarjeta.innerHTML = `
    <span class="etiqueta">Paso 3 · Practica</span>
    <h2>Quiz</h2>
    <div class="quiz">Cargando...</div>
    <div class="acciones">
      <label>Preguntas:
        <select>
          <option value="3">3</option>
          <option value="5" selected>5</option>
          <option value="10">10</option>
        </select>
      </label>
      <button type="button">Generar quiz</button>
    </div>
    <p class="mensaje"></p>
  `;
  contenedor.appendChild(tarjeta);

  const zona = tarjeta.querySelector('.quiz');
  const cantidad = tarjeta.querySelector('select');
  const boton = tarjeta.querySelector('.acciones button');
  const mensaje = tarjeta.querySelector('.mensaje');

  boton.addEventListener('click', async () => {
    mensaje.textContent = '';
    boton.disabled = true;
    showLoader('Generando el quiz...');
    try {
      const quiz = await requestQuiz(documentId, Number(cantidad.value));
      mostrarQuiz(zona, quiz, mensaje);
      boton.textContent = 'Generar otro quiz';
    } catch (error) {
      mensaje.textContent = error.message;
    } finally {
      hideLoader();
      boton.disabled = false;
    }
  });

  try {
    const quiz = await getQuiz(documentId);
    if (quiz) {
      mostrarQuiz(zona, quiz, mensaje);
      boton.textContent = 'Generar otro quiz';
    } else {
      zona.textContent = 'Estos apuntes todavía no tienen quiz. Elige cuántas preguntas quieres y pulsa «Generar quiz».';
    }
  } catch (error) {
    zona.textContent = '';
    mensaje.textContent = error.message;
  }
}

function mostrarQuiz(zona, quiz, mensaje) {
  zona.innerHTML = '';
  const form = document.createElement('form');

  quiz.questions.forEach((pregunta, i) => {
    const grupo = document.createElement('fieldset');
    grupo.className = 'pregunta';
    const titulo = document.createElement('legend');
    titulo.textContent = i + 1 + '. ' + pregunta.question;
    grupo.appendChild(titulo);

    pregunta.options.forEach((opcion, j) => {
      const label = document.createElement('label');
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'p' + i;
      radio.value = j;
      radio.required = true;
      const texto = document.createElement('span');
      texto.textContent = opcion;
      label.append(radio, texto);
      grupo.appendChild(label);
    });
    form.appendChild(grupo);
  });

  const corregir = document.createElement('button');
  corregir.type = 'submit';
  corregir.textContent = 'Corregir';
  form.appendChild(corregir);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    mensaje.textContent = '';
    const respuestas = quiz.questions.map((_, i) => {
      const marcada = form.querySelector('input[name="p' + i + '"]:checked');
      return marcada ? Number(marcada.value) : null;
    });
    if (respuestas.includes(null)) {
      mensaje.textContent = 'Responde todas las preguntas antes de corregir.';
      return;
    }

    corregir.disabled = true;
    try {
      const intento = await sendAttempt(quiz.id, respuestas);
      gradeQuiz(form, intento, () => mostrarQuiz(zona, quiz, mensaje));
    } catch (error) {
      mensaje.textContent = error.message;
      corregir.disabled = false;
    }
  });

  zona.appendChild(form);
}

// Marca en verde la respuesta correcta y en rojo la elegida si estaba mal
export function gradeQuiz(form, intento, repetir) {
  intento.results.forEach((resultado, i) => {
    form.querySelectorAll('input[name="p' + i + '"]').forEach((radio, j) => {
      radio.disabled = true;
      if (j === resultado.answer) {
        radio.parentElement.classList.add('correcta');
      } else if (j === resultado.chosen) {
        radio.parentElement.classList.add('incorrecta');
      }
    });
  });

  const porcentaje = Math.round((intento.score / intento.total) * 100);
  const nota = document.createElement('p');
  nota.className = 'nota ' + (porcentaje >= 70 ? 'alta' : porcentaje < 50 ? 'baja' : '');
  const cifra = document.createElement('strong');
  cifra.textContent = porcentaje + '%';
  const frase = document.createElement('span');
  frase.textContent = 'Sacaste ' + intento.score + ' de ' + intento.total + (porcentaje >= 70 ? '. ¡Buen trabajo!' : '. Repasa el resumen y vuelve a intentarlo.');
  nota.append(cifra, frase);

  const otraVez = document.createElement('button');
  otraVez.type = 'button';
  otraVez.className = 'secundario';
  otraVez.textContent = 'Intentar otra vez';
  otraVez.addEventListener('click', repetir);

  form.querySelector('button[type="submit"]').remove();
  form.append(nota, otraVez);
}
