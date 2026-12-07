# Evidencias de pruebas

Versión probada: **v1.1.0 (LB-3)**. Fecha: 07/12/2026. Las pruebas automáticas usan el proveedor de IA simulado (`AI_PROVIDER=mock`), igual que el CI, para que sean rápidas y repetibles sin descargar el modelo.

## 1. Resumen

| Nivel | Herramienta | Dónde corre | Resultado |
|---|---|---|---|
| Unitarias y de API | Jest 29 + Supertest | Local y CI (`lint-test`) | **60 de 60 pasan** en 8 suites |
| Análisis estático | ESLint 8 | Local y CI (`lint-test`) | **0 errores, 0 avisos** |
| Integración en contenedores | Docker Compose + `curl /health` | CI (`docker-smoke`) | Verde en cada PR desde el PR #1 |
| Trazabilidad | `rfc-check` | CI en cada PR | Bloquea PR sin RFC aceptado (8 bloqueos registrados) |
| Punta a punta con IA real | API + Ollama `llama3.2:3b` | Equipo de la demo | Guardar → resumen → quiz → corrección → progreso |
| Interfaz | Navegador (escritorio 1280 px y móvil 390 px) | Local | Recorrido completo sin errores en consola |

## 2. Pruebas unitarias y de API

Comando (el mismo que ejecuta el CI):

```bash
docker run --rm -v "$PWD/backend:/app" -w /app node:20-alpine sh -c "npm ci && npm test"
```

| Suite | Pruebas | Qué cubre |
|---|---|---|
| `documents.test.js` | 12 | CRUD de apuntes, validación (título ≤ 200, contenido ≤ 50 000), id no numérico, JSON mal formado |
| `quizzes.test.js` | 10 | Generar quiz sin revelar respuestas, `count` fuera de rango, corrección de intentos, respuestas inválidas |
| `ollamaProvider.test.js` | 10 | `format: json`, reintento ante JSON inválido, 502/503/504, modelo no descargado, nº de preguntas |
| `validateJson.test.js` | 13 | Validación de resumen y quiz, bloques ```json, opciones y `answer` fuera de rango |
| `summaries.test.js` | 5 | Generar y leer resumen, 404, IA cargando (503) |
| `ai.test.js` | 5 | Selección del proveedor por `AI_PROVIDER`, formato del mock |
| `health.test.js` | 3 | 200 con BD arriba, 503 con BD caída, 404 |
| `progress.test.js` | 2 | Historial y media; ceros sin intentos |
| **Total** | **60** | |

Resultado: `Test Suites: 8 passed, 8 total · Tests: 60 passed, 60 total · Time: 1.2 s`. La salida completa está en [`salida-jest.txt`](salida-jest.txt).

## 3. Lint

```bash
docker run --rm -v "$PWD/backend:/app" -w /app node:20-alpine sh -c "npm ci && npm run lint"
```

Resultado: sin salida y código de salida 0 (ningún problema en `src/` ni `tests/`).

## 4. Integración continua (GitHub Actions)

Workflows definidos en el [RFC-0004](../rfcs/0004-pipeline-cicd.md) y el [RFC-0005](../rfcs/0005-trazabilidad-pr-rfc-y-lineas-base.md). Datos de la API de GitHub Actions a 07/12/2026, antes de los PR de cierre:

| Workflow | Job | Ejecuciones correctas | Fallidas | Interpretación |
|---|---|---|---|---|
| CI | `lint-test` → `docker-smoke` | 35 | 1 | El fallo se corrigió en la misma rama antes de fusionar |
| RFC | `rfc-check` | 30 | 8 | Los 8 fallos son **bloqueos intencionados**: PR sin RFC o con RFC sin aceptar (p. ej. PR #5 de prueba, PR #8 y #9) |
| Release | `publish` (backend, frontend) | 1 | 7* | *Ejecuciones de un `release.yml` sin sección `on:` en commits antiguos; no afectan a ninguna versión |
| Dependabot | actualizaciones semanales | 12 | 0 | Tras el RFC-0007 solo propone parches y menores |

Enlaces: [Actions](https://github.com/ramon4569/studydock/actions) · [PR fusionados](https://github.com/ramon4569/studydock/pulls?q=is%3Apr+is%3Amerged).

### Prueba de humo en contenedores (`docker-smoke`)
1. `cp .env.example .env` con `AI_PROVIDER=mock`.
2. `docker compose -f docker-compose.yml up -d --build --wait db backend frontend`.
3. `curl --fail --retry 10 http://localhost:3000/health` debe responder `{"status":"ok","db":"up","ai":"mock"}`.
4. Si falla, se publican los logs; siempre se ejecuta `docker compose down -v`.

## 5. Prueba de punta a punta con la IA real

Con la app levantada y `AI_PROVIDER=ollama` (PowerShell):

```powershell
$api = "http://localhost:3000"
Invoke-RestMethod "$api/health"
$doc = Invoke-RestMethod "$api/documents" -Method Post -ContentType "application/json" -Body '{"title":"Prueba","content":"Docker empaqueta aplicaciones en contenedores. Una imagen es una plantilla de solo lectura y un contenedor es una instancia en ejecucion."}'
Invoke-RestMethod "$api/documents/$($doc.id)/summary" -Method Post
$quiz = Invoke-RestMethod "$api/documents/$($doc.id)/quiz" -Method Post -ContentType "application/json" -Body '{"count":5}'
$quiz.questions.Count
Invoke-RestMethod "$api/quizzes/$($quiz.id)/attempts" -Method Post -ContentType "application/json" -Body '{"answers":[0,0,0,0,0]}'
Invoke-RestMethod "$api/progress"
```

| Paso | Resultado esperado |
|---|---|
| `GET /health` | `status: ok`, `db: up`, `ai: ollama` |
| `POST /documents` | `201` con `id` |
| `POST …/summary` | `201` con el resumen y `model: llama3.2:3b` (10–60 s sin GPU) |
| `POST …/quiz` con `count: 5` | `questions.Count` = **5**, sin el campo `answer` |
| `POST /quizzes/:id/attempts` | `201` con `score`, `total` y `results` por pregunta |
| `GET /progress` | El intento aparece en `attempts` y la media se actualiza |

## 6. Pruebas de la interfaz (v1.1.0)

Recorrido manual en escritorio (1280 px) y móvil (390 px): guardar apuntes, abrir el documento, ver el resumen, responder y corregir el quiz, revisar el progreso y borrar apuntes. Sin errores en la consola del navegador.

| Caso | Comprobación | Resultado |
|---|---|---|
| Lista vacía | Mensaje «Todavía no hay apuntes guardados» | ✅ |
| Contador de caracteres | Se actualiza al escribir | ✅ |
| Quiz sin responder todo | «Responde todas las preguntas antes de corregir» | ✅ |
| Corrección | «Correcta» en verde, «Su respuesta» en rojo, resultado en % | ✅ |
| Loader | Muestra los segundos mientras la IA responde | ✅ |
| Progreso | Total, promedio, mejor nota y barra por intento | ✅ |
| Móvil | Una columna, navegación visible | ✅ |
| Backend caído | Cabecera muestra «Servidor no disponible» en rojo | ✅ |

Capturas:

| Apuntes | Documento con quiz corregido |
|---|---|
| ![Apuntes](../img/ui-apuntes.png) | ![Quiz](../img/ui-documento-quiz.png) |

| Progreso | Loader | Móvil |
|---|---|---|
| ![Progreso](../img/ui-progreso.png) | ![Loader](../img/ui-loader.png) | ![Móvil](../img/ui-movil.png) |

> Las capturas usan datos de ejemplo para que se vean todos los estados. El recorrido en vivo con Ollama está en el [guion de la demo](../demo.md).
