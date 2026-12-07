# Instalación y ejecución

Guía para levantar StudyDock desde cero en cualquier equipo. Todo corre en contenedores: no hace falta instalar Node, PostgreSQL ni nginx.

## 1. Requisitos

| Requisito | Versión mínima | Para qué |
|---|---|---|
| Docker Desktop (Windows/macOS) o Docker Engine + Compose v2 (Linux) | Docker 24, Compose 2.20 | Construir y ejecutar los 5 contenedores |
| Git | 2.40 | Clonar el repositorio |
| RAM libre | 8 GB con `llama3.2:3b` (4 GB con `llama3.2:1b`) | Modelo de IA local |
| Disco | ~5 GB | Imágenes + modelo (~2 GB) |
| Internet | Solo la primera vez | Descargar imágenes y el modelo. Después funciona sin conexión |

Puertos que deben estar libres: **8080** (web) y **3000** (API).

## 2. Instalación

```bash
git clone https://github.com/ramon4569/studydock.git
cd studydock
git checkout v1.1.0          # versión final (LB-3). Omitir para usar la última de main
cp .env.example .env         # en PowerShell: Copy-Item .env.example .env
```

Edita `.env` y elige el proveedor de IA:

| Variable | Valor | Efecto |
|---|---|---|
| `AI_PROVIDER` | `ollama` | IA real con Ollama (recomendado para la demo) |
| `AI_PROVIDER` | `mock` | Respuestas simuladas al instante, sin descargar el modelo |
| `OLLAMA_MODEL` | `llama3.2:3b` | Modelo por defecto (~2 GB). Con poca RAM: `llama3.2:1b` |
| `AI_TIMEOUT_MS` | `120000` | Tiempo máximo de espera de la IA |
| `POSTGRES_PASSWORD` y `DATABASE_URL` | tu contraseña | Cámbiala en ambas líneas. `.env` nunca se sube a Git |

## 3. Ejecución

```bash
docker compose up --build -d
docker compose ps
```

La primera vez tarda varios minutos: se construyen las imágenes y `ollama-init` descarga el modelo. Está listo cuando `docker compose ps` muestra:

| Servicio | Estado esperado |
|---|---|
| `db` | `running (healthy)` |
| `backend` | `running (healthy)` |
| `frontend` | `running` |
| `ollama` | `running (healthy)` |
| `ollama-init` | `exited (0)`: el modelo ya está descargado |

Abre **http://localhost:8080**. Arriba a la derecha debe aparecer **Servidor en línea** en verde.

### Uso de la aplicación
1. **Apuntes**: escribe un título, pega los apuntes y pulsa **Guardar apuntes**.
2. En la página de los apuntes pulsa **Generar resumen** (10 a 60 s sin GPU).
3. Elige 3, 5 o 10 preguntas y pulsa **Generar cuestionario**. Responde y pulsa **Corregir**.
4. **Progreso** muestra los quizzes hechos, la nota promedio, la mejor nota y el historial.

### Usar las imágenes publicadas (sin compilar)
Cada release publica las imágenes en GitHub Container Registry:

```bash
docker pull ghcr.io/ramon4569/studydock/backend:v1.1.0
docker pull ghcr.io/ramon4569/studydock/frontend:v1.1.0
```

## 4. Comandos útiles

| Acción | Comando |
|---|---|
| Ver estado y healthchecks | `docker compose ps` |
| Ver logs del backend | `docker compose logs -f backend` |
| Comprobar la API | `curl http://localhost:3000/health` → `{"status":"ok","db":"up","ai":"ollama"}` |
| Ver el modelo descargado | `docker compose exec ollama ollama list` |
| Ver las tablas | `docker compose exec db sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "\dt"'` |
| Parar (conserva datos y modelo) | `docker compose down` |
| Parar y **borrar** datos y modelo | `docker compose down -v` |
| Ejecutar tests y lint | `docker run --rm -v "$PWD/backend:/app" -w /app node:20-alpine sh -c "npm ci && npm test && npm run lint"` |

> En PowerShell usa `${PWD}\backend` en lugar de `$PWD/backend`.

### Modo desarrollo
`docker-compose.override.yml` se aplica solo en local: monta `backend/src` dentro del contenedor y reinicia el backend al guardar (`node --watch`). El CI lo ignora porque usa `-f docker-compose.yml`.

## 5. Solución de problemas

| Síntoma | Causa | Solución |
|---|---|---|
| «La IA todavía está cargando el modelo» (503) | `ollama-init` no ha terminado la descarga | Esperar; ver `docker compose logs -f ollama-init` |
| «La IA tardó demasiado» (504) | Equipo lento o sin GPU | Repetir; o usar `OLLAMA_MODEL=llama3.2:1b` |
| «Servidor no disponible» en la cabecera | El backend no está `healthy` | `docker compose logs backend`; revisar `DATABASE_URL` |
| `port is already allocated` | 8080 o 3000 ocupados | Cerrar el programa que los usa o cambiar el puerto publicado en `docker-compose.yml` |
| El backend reinicia en bucle | Contraseña distinta en `POSTGRES_PASSWORD` y `DATABASE_URL` | Igualarlas y ejecutar `docker compose down -v && docker compose up --build -d` (borra los datos) |
| Ollama se cierra solo | Falta RAM | Cerrar programas o bajar a `llama3.2:1b` |
| Sin Ollama en la demo | Docker o red fallan | `AI_PROVIDER=mock` en `.env` y `docker compose up -d backend` |
