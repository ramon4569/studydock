# RFC-0006: Contrato de la API REST del backend
- Estado: Aceptado (01/12/2026, aprobado en PR #10)
- Autor: Dubenny (Persona B · Backend/IA)
- Fecha: 2026-12-01
- Revisores: Ramón E. (Persona A), Jonh (Persona C)

## Resumen
Define las rutas y los JSON del backend para documentos, resúmenes, quizzes, intentos y progreso. Es el contrato que el frontend (C) consume y que el backend (B) implementa en la semana 2.

## Motivación
El frontend necesita conocer rutas y formatos antes de que el backend termine, para trabajar con el mock en paralelo. Fijarlo en un RFC evita cambios sorpresa entre módulos.

## Propuesta

### Convenciones
- El backend sirve las rutas **sin prefijo** (`/documents`). nginx del frontend reenvía `/api/*` al backend, así que el navegador usa `/api/documents`.
- Cuerpos y respuestas en JSON. Fechas en ISO 8601 (`created_at`).
- Errores: `{ "error": "mensaje" }` con el código HTTP que corresponda.
- `:id` debe ser un entero positivo; si no, `400`.

### Salud
| Método y ruta | Respuesta |
|---|---|
| `GET /health` | `200 { status, db, ai }` · `503 { status: "error", db: "down" }` |

### Documentos
| Método y ruta | Cuerpo | Respuesta |
|---|---|---|
| `GET /documents` | - | `200 [{ id, title, created_at }]` (más recientes primero) |
| `POST /documents` | `{ title, content }` | `201 { id, title, content, created_at }` |
| `GET /documents/:id` | - | `200 { id, title, content, created_at }` · `404` |
| `DELETE /documents/:id` | - | `204` · `404` (borra también sus resúmenes y quizzes) |

Validación: `title` obligatorio, máx. 200 caracteres; `content` obligatorio, máx. 50 000 caracteres. Si no cumple, `400`.

### Resumen
| Método y ruta | Respuesta |
|---|---|
| `POST /documents/:id/summary` | `201 { id, document_id, content, model, created_at }` (genera uno nuevo con la IA) |
| `GET /documents/:id/summary` | `200` con el último resumen · `404` si no hay |

### Quiz
| Método y ruta | Cuerpo | Respuesta |
|---|---|---|
| `POST /documents/:id/quiz` | `{ count? }` (1-10, por defecto 5) | `201 { id, document_id, questions, model, created_at }` |
| `GET /documents/:id/quiz` | - | `200` con el último quiz · `404` si no hay |

`questions` es `[{ question, options[], answer }]` como en `db/init.sql`, **pero las respuestas del quiz no incluyen `answer`**: `[{ question, options[] }]`. La respuesta correcta solo se revela al enviar un intento.

### Intentos
| Método y ruta | Cuerpo | Respuesta |
|---|---|---|
| `POST /quizzes/:id/attempts` | `{ answers: [0, 2, 1] }` (índice elegido por pregunta) | `201 { id, quiz_id, score, total, results, created_at }` |

`results` es `[{ chosen, answer, correct }]`, una entrada por pregunta. Si `answers` no es una lista con un entero válido por pregunta, `400`. Si el quiz no existe, `404`.

### Progreso
| Método y ruta | Respuesta |
|---|---|
| `GET /progress` | `200 { stats, attempts }` |

- `stats`: `{ attempts, average_percent }` (media redondeada de `score/total`).
- `attempts`: hasta 100, más recientes primero, `[{ id, quiz_id, document_id, document_title, score, total, created_at }]`.

### Errores de la IA
| Código | Cuándo |
|---|---|
| `503` | Ollama no responde o el modelo aún está cargando: `{ "error": "Modelo cargando..." }`. El frontend puede reintentar. |
| `504` | La IA superó `AI_TIMEOUT_MS` (120 s). |
| `502` | La IA devolvió una respuesta inválida incluso tras un reintento. |

### Código de B (RFC-0002)
- `ollamaProvider.js`: `format: "json"`, timeout, detección de «modelo cargando».
- `prompts.js` y `validateJson.js`: prompts y validación con **1 reintento**.

## Alternativas
- Enviar `answer` con el quiz y corregir en el navegador: más simple, pero cualquiera ve las respuestas en las herramientas de red.
- Prefijo `/api` también en el backend: obligaría a cambiar `nginx.conf` y el healthcheck del compose, ya fijados.

## Impacto
- Frontend (C): `api.js` y las vistas usan este contrato; puede trabajar con `AI_PROVIDER=mock`.
- Infra (A): sin cambios.
- Cualquier cambio posterior al contrato requiere un RFC nuevo.

## Riesgos
- Si cambia el formato, rompe al frontend. Se mitiga con este RFC y tests de rutas en el backend.
- Las peticiones de IA tardan hasta 120 s; nginx ya tiene `proxy_read_timeout 130s`.

## Plan de implementación
Semana 2, en este orden: rutas de documentos → `ollamaProvider`, `prompts`, `validateJson` → resumen y quiz → intentos y progreso, con tests usando el mock.

## Preguntas abiertas
Ninguna.
