// Indicador de carga - Persona C
// La IA tarda entre 10 y 60 segundos, por eso se muestra el tiempo que lleva esperando

let intervalo = null;

export function showLoader(texto = 'Cargando...') {
  const loader = document.getElementById('loader');
  const tiempo = loader.querySelector('.loader-tiempo');
  const inicio = Date.now();

  loader.querySelector('.loader-texto').textContent = texto;
  tiempo.textContent = '0 s';
  loader.hidden = false;

  clearInterval(intervalo);
  intervalo = setInterval(() => {
    tiempo.textContent = Math.round((Date.now() - inicio) / 1000) + ' s';
  }, 1000);
}

export function hideLoader() {
  clearInterval(intervalo);
  document.getElementById('loader').hidden = true;
}
