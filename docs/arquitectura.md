# Arquitectura

Responsable: John (Persona C). Basado en el [RFC-0001](rfcs/0001-arquitectura-docker-compose.md) (contenedores), el [RFC-0002](rfcs/0002-proveedor-ia-ollama.md) (IA) y el [RFC-0006](rfcs/0006-contrato-api-rest.md) (API).

## Vista general

StudyDock son 5 contenedores dentro de la red `studynet`. El navegador solo habla con el frontend en el puerto 8080; todo lo demás queda dentro de Docker.

```mermaid
flowchart LR
    U(["Navegador"]) -->|":8080"| F["frontend<br/>nginx"]
    F -->|"/api/*"| B["backend<br/>Node + Express :3000"]
    B -->|"SQL"| D[("db<br/>PostgreSQL")]
    B -->|"resumen y quiz"| O["ollama<br/>IA local"]
    I["ollama-init"] -.->|"descarga el modelo"| O
```

| Capa | Contenedor | Qué hace |
|---|---|---|
| Presentación | `frontend` | nginx sirve HTML, CSS y JS y reenvía `/api` al backend |
| Lógica | `backend` | API REST: documentos, resumen, quiz, intentos y progreso |
| Datos | `db` | Guarda apuntes, resúmenes, quizzes e intentos |
| IA | `ollama` + `ollama-init` | Modelo local que genera el resumen y las preguntas |

## Cómo viaja una petición

Ejemplo: el usuario pulsa **Generar resumen**.

1. `summary.js` llama a `requestSummary(id)` de `api.js`, que hace `POST /api/documents/3/summary`.
2. nginx quita el `/api` y lo manda a `http://backend:3000/documents/3/summary`.
3. El backend busca los apuntes en PostgreSQL y se los pasa al proveedor de IA (`AI_PROVIDER`).
4. Ollama devuelve el resumen en JSON. Si viene mal, el backend lo reintenta una vez.
5. El backend guarda el resumen en la tabla `summaries` y responde `201`.
6. El frontend quita el indicador de carga y muestra el resumen.

Mientras tanto el frontend muestra el loader con los segundos que lleva esperando, porque la IA tarda entre 10 y 60 s. nginx tiene `proxy_read_timeout 130s` para no cortar la petición antes que el backend (120 s).

Si algo falla, el backend responde con los códigos del RFC-0006 y el frontend enseña un mensaje:

| Código | Mensaje en pantalla |
|---|---|
| 503 | La IA todavía está cargando el modelo |
| 504 | La IA tardó demasiado en responder |
| 502 | La IA devolvió una respuesta que no se pudo leer |
| 400 / 404 | El mensaje que manda el backend en `error` |

## Frontend

Es HTML, CSS y JavaScript sin frameworks, con módulos ES. No necesita compilarse: nginx sirve los archivos tal cual.

```
frontend/
├── Dockerfile        nginx:alpine, puerto 8080, usuario nginx (no root)
├── nginx.conf        sirve public/ y hace proxy de /api al backend
└── public/
    ├── index.html    menú, contenedor de vistas y loader
    ├── css/styles.css
    └── js/
        ├── app.js        arranque y navegación por hash (#/apuntes, #/documento/3, #/progreso)
        ├── api.js        una función por cada ruta del RFC-0006
        ├── loader.js     indicador de carga con contador de segundos
        ├── documents.js  pegar apuntes, lista y detalle
        ├── summary.js    ver y generar el resumen
        ├── quiz.js       generar quiz, responder y corregir
        └── progress.js   estadísticas e historial de intentos
```

Decisiones:

- **Navegación con el hash** (`#/documento/3`): no hace falta configurar rutas en nginx y el botón de atrás del navegador funciona.
- **Todo pasa por `api.js`**: si cambia una ruta solo se toca un archivo.
- **El quiz se corrige en el backend**: el backend no manda `answer` hasta que se envía el intento, así nadie ve las respuestas en las herramientas de red (RFC-0006).
- **Texto del usuario con `textContent`**: los apuntes y títulos nunca se meten como HTML, para evitar inyección de código.

## Datos

Tablas de `db/init.sql`:

| Tabla | Guarda |
|---|---|
| `documents` | título y contenido de los apuntes |
| `summaries` | resúmenes generados (un documento puede tener varios) |
| `quizzes` | preguntas en JSONB: `[{ question, options[], answer }]` |
| `quiz_attempts` | respuestas elegidas, nota y total de cada intento |

Al borrar un documento se borran también sus resúmenes, quizzes e intentos.

## Configuración

Todo sale de `.env` (en Git solo está `.env.example`):

| Variable | Para qué |
|---|---|
| `DATABASE_URL` | conexión del backend a PostgreSQL |
| `AI_PROVIDER` | `ollama` para la IA real o `mock` para pruebas y CI |
| `OLLAMA_MODEL` | modelo que se descarga (`llama3.2:3b`, o `llama3.2:1b` si hay poca RAM) |
| `AI_TIMEOUT_MS` | tiempo máximo de espera a la IA (120000) |

Con `AI_PROVIDER=mock` la app funciona sin Ollama: el resumen y el quiz son simulados. Así corre el CI y así se puede probar el frontend en cualquier máquina.
