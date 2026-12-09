# Guion de la demo

Duración aproximada: 8 minutos. Antes de empezar, la app tiene que estar levantada y con el modelo ya descargado (la primera descarga tarda).

## Antes de la presentación

```bash
cp .env.example .env
# en .env: AI_PROVIDER=ollama
docker compose up --build -d
docker compose ps        # todos "healthy"; ollama-init "exited (0)"
```

Abrir http://localhost:8080 y comprobar que arriba a la derecha sale **● Servidor en línea**.

Hacer un resumen de prueba antes de entrar, para que el modelo ya esté cargado en memoria y no tarde de más en vivo.

## Orden

| Paso | Quién | Qué se muestra |
|---|---|---|
| 1 | Ramón | El repositorio: ramas, reglas de `develop` y `main`, un PR con su RFC y el check `rfc-check` |
| 2 | Ramón | `docker compose ps`: los 5 contenedores y sus healthchecks |
| 3 | John | Pegar los apuntes de ejemplo de abajo y guardarlos |
| 4 | John | Generar el resumen. Explicar el loader mientras espera |
| 5 | John | Generar un quiz de 5 preguntas, responder y corregir. Mostrar verdes y rojos |
| 6 | John | Pestaña Progreso: el intento recién hecho y el promedio |
| 7 | Dubenny | Cómo el backend arma el prompt, valida el JSON y reintenta |
| 8 | Dubenny | `GET /health` y los tests con el proveedor mock |
| 9 | Ramón | El tag de la versión y las imágenes publicadas en GitHub Packages |

## Apuntes de ejemplo para pegar

Título: `Docker - conceptos básicos`

```
Docker es una plataforma que permite empaquetar una aplicación junto con todo lo que necesita para ejecutarse en una unidad llamada contenedor.

Una imagen es una plantilla de solo lectura que contiene el sistema de archivos y la configuración de la aplicación. Un contenedor es una instancia en ejecución de una imagen. De una misma imagen se pueden crear muchos contenedores.

El Dockerfile es el archivo de texto con las instrucciones para construir una imagen. Instrucciones comunes: FROM indica la imagen base, COPY copia archivos, RUN ejecuta comandos durante la construcción, EXPOSE documenta el puerto y CMD define el comando que se ejecuta al arrancar el contenedor.

Docker Compose permite definir y levantar varios contenedores a la vez con un archivo docker-compose.yml. Con el comando docker compose up se crean la red, los volúmenes y los servicios.

Los volúmenes guardan datos fuera del contenedor, así no se pierden cuando el contenedor se borra. Las redes permiten que los contenedores se comuniquen por el nombre del servicio.

Un healthcheck es un comando que Docker ejecuta cada cierto tiempo para saber si el servicio está sano.
```

## Quiz de respaldo

Si la IA falla o tarda demasiado en vivo, se cambia `AI_PROVIDER=mock` en `.env`, se reinicia el backend (`docker compose up -d backend`) y se sigue la demo con el mock. Para no quedarse sin preguntas reales, estas son sobre los apuntes de ejemplo (la correcta en negrita):

1. ¿Qué es un contenedor?
   - a) Un archivo con instrucciones
   - **b) Una instancia en ejecución de una imagen**
   - c) Un disco virtual
   - d) Una red de Docker
2. ¿Qué instrucción del Dockerfile indica la imagen base?
   - a) RUN
   - b) COPY
   - **c) FROM**
   - d) CMD
3. ¿Para qué sirven los volúmenes?
   - a) Para exponer puertos
   - **b) Para guardar datos fuera del contenedor**
   - c) Para construir imágenes
   - d) Para comprobar la salud del servicio
4. ¿Qué hace `docker compose up`?
   - **a) Crea la red, los volúmenes y levanta los servicios del docker-compose.yml**
   - b) Borra todos los contenedores
   - c) Publica la imagen en Docker Hub
   - d) Solo construye el Dockerfile
5. ¿Qué es un healthcheck?
   - a) Un test unitario del backend
   - b) Un tipo de volumen
   - **c) Un comando que Docker ejecuta cada cierto tiempo para saber si el servicio está sano**
   - d) Una variable del archivo .env

## Si algo sale mal

| Problema | Qué hacer |
|---|---|
| Sale "Backend no disponible" | `docker compose ps` y `docker compose logs backend` |
| "La IA todavía está cargando el modelo" | Esperar unos segundos y volver a darle |
| La IA tarda más de un minuto | Cambiar a `AI_PROVIDER=mock` y seguir con el quiz de respaldo |
| Poca RAM en la máquina | Usar `OLLAMA_MODEL=llama3.2:1b` en `.env` |
