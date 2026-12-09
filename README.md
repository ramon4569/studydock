# StudyDock

App web donde pegas tus apuntes y una IA local (Ollama) te hace un resumen y un quiz. Todo corre con Docker Compose.

**Versión final: [`v1.1.0`](https://github.com/ramon4569/studydock/releases/tag/v1.1.0) (LB-3).** Historial en [CHANGELOG.md](CHANGELOG.md).

![StudyDock v1.1.0](docs/img/ui-apuntes.png)

## Documentación

| Documento | Contenido |
|---|---|
| [Instalación y ejecución](docs/instalacion.md) | Requisitos, instalación, comandos y solución de problemas |
| [Historial de versiones](CHANGELOG.md) | Cambios de `v0.1.0`, `v1.0.0` y `v1.1.0` |
| [Arquitectura](docs/arquitectura.md) | Contenedores, red, volúmenes y frontend |
| [Evidencias de pruebas](docs/pruebas/evidencias.md) | 60 tests, lint, CI, prueba de humo, punta a punta e interfaz |
| [Informe final de gestión de configuración](docs/configuracion/informe-final.md) | EC, control de cambios, líneas base, auditorías y lecciones |
| [Líneas base y cambios aprobados](docs/configuracion/lineas-base.md) | RFC → PR → versión |
| [RFC](docs/rfcs/) | Las 8 decisiones técnicas del proyecto |
| [Guion de la demo](docs/demo.md) | Orden de la presentación y quiz de respaldo |

## Cómo correrlo

Hace falta tener Docker y Git. La guía completa está en [docs/instalacion.md](docs/instalacion.md).

```bash
git clone https://github.com/ramon4569/studydock.git
cd studydock
git checkout v1.1.0
cp .env.example .env
docker compose up --build
```

- Frontend: http://localhost:8080
- Backend: http://localhost:3000/health

Para apagarlo: `docker compose down`

## Arquitectura

Cinco contenedores en una red interna (`studynet`). Solo el frontend y el backend publican puertos.

```mermaid
flowchart LR
    U(["Navegador"]) -->|":8080"| F

    subgraph studynet["Red Docker: studynet"]
        F["frontend<br/>nginx:alpine<br/>:8080"]
        B["backend<br/>node:20-alpine<br/>:3000"]
        D[("db<br/>postgres:16")]
        O["ollama<br/>IA local<br/>:11434"]
        I["ollama-init<br/>descarga el modelo"]
    end

    F -->|"/api"| B
    B -->|"SQL"| D
    B -->|"resumen y quiz"| O
    I -.->|"ollama pull"| O

    D --- V1[("volumen pgdata")]
    O --- V2[("volumen ollama")]
```

## Servicios

| Contenedor | Imagen | Puerto | Para qué | Healthcheck |
|---|---|---|---|---|
| **frontend** | nginx:alpine | 8080 (publicado) | Sirve la web y reenvía `/api` al backend | — |
| **backend** | node:20-alpine | 3000 (publicado) | API REST: documentos, resumen, quiz, progreso | `GET /health` |
| **db** | postgres:16 | interno | Apuntes, resúmenes, quizzes e intentos | `pg_isready` |
| **ollama** | ollama/ollama | interno (11434) | Modelo de IA local, sin internet ni coste | `ollama list` |
| **ollama-init** | ollama/ollama | — | Descarga el modelo (`OLLAMA_MODEL`) la primera vez y termina | — |

Para ver el estado de todos los contenedores:

```bash
docker compose ps
```

La primera vez, `ollama-init` descarga el modelo (unos 2 GB con `llama3.2:3b`); después queda guardado en el volumen `ollama`. Ollama necesita unos 8 GB de RAM; con menos, usa `OLLAMA_MODEL=llama3.2:1b` en `.env`.

## Cómo se usa

1. En **Apuntes**, escribe un título, pega tus apuntes y dale a **Guardar apuntes**.
2. Se abre la página de esos apuntes. Ahí puedes:
   - **Generar resumen**: la IA resume los apuntes. Mientras trabaja sale un indicador con los segundos que lleva.
   - **Generar cuestionario**: eliges 3, 5 o 10 preguntas, las respondes y le das a **Corregir**. Cada opción se marca como «Correcta» o «Su respuesta» y se muestra el resultado en %.
3. En **Progreso** ves cuántos cuestionarios has hecho, tu nota promedio, tu mejor nota y el historial de intentos.

Para probar sin Ollama, pon `AI_PROVIDER=mock` en `.env`: el resumen y el quiz salen simulados al momento.

## Frontend

HTML, CSS y JavaScript con módulos, sin frameworks ni compilación. nginx sirve `frontend/public/` y reenvía `/api` al backend.

| Archivo | Qué hace |
|---|---|
| `js/app.js` | Arranque y navegación (`#/apuntes`, `#/documento/3`, `#/progreso`) |
| `js/api.js` | Una función por cada ruta del [RFC-0006](docs/rfcs/0006-contrato-api-rest.md) |
| `js/documents.js` | Pegar apuntes, lista y detalle |
| `js/summary.js` | Ver y generar el resumen |
| `js/quiz.js` | Generar, responder y corregir el quiz |
| `js/progress.js` | Estadísticas e historial |
| `js/loader.js` | Indicador de carga mientras responde la IA |

Más detalle en [docs/arquitectura.md](docs/arquitectura.md). El guion de la presentación está en [docs/demo.md](docs/demo.md).

## Ramas

Cada uno trabaja en su rama (`feature/infra`, `feature/backend`, `feature/frontend`) y los cambios entran a `develop` por pull request. `develop` es la rama de integración y `main` solo recibe líneas base (hoy `v1.0.0`). Los commits van con el formato `tipo(ámbito): descripción`.

## Cambios: todo PR nace de un RFC

Ningún código entra sin un RFC aprobado ([RFC-0005](docs/rfcs/0005-trazabilidad-pr-rfc-y-lineas-base.md)):

1. Se propone el cambio en `docs/rfcs/NNNN-titulo.md` con un PR titulado `docs(rfc): RFC-NNNN …`.
2. Con 2 aprobaciones el RFC pasa a `Aceptado` y se fusiona.
3. Los PR de implementación llevan `[RFC-NNNN]` en el título e `Implementa: RFC-NNNN` en la descripción.
4. El check `rfc-check` bloquea cualquier PR que no cite un RFC existente y aceptado.

Los RFC están en [`docs/rfcs/`](docs/rfcs/).

## Versiones y líneas base

Una línea base es una versión aprobada y congelada en `main`. Solo cambia mediante un RFC aceptado, y cada una se marca con un tag.

| Línea base | Versión | Contenido | Fecha | Estado |
|---|---|---|---|---|
| LB-0 | — (commit `4b4fead`) | Estructura inicial del proyecto | 25/11/2026 | Superada |
| LB-1 | [`v0.1.0`](https://github.com/ramon4569/studydock/releases/tag/v0.1.0) | Entrega 1: repositorio y reglas, Docker Compose (db, backend, frontend), CI, página de estado. RFC 0001, 0003, 0004 y 0005 (PR #1–#4) | 28/11/2026 | Superada |
| LB-2 | [`v1.0.0`](https://github.com/ramon4569/studydock/releases/tag/v1.0.0) | Entrega 2: Ollama como 5.º contenedor, resumen y quiz con IA, historial y progreso, imágenes en GitHub Container Registry, Dependabot. RFC 0001 a 0007 (PR #6–#25) | Creada el 02/12/2026 · entregada el 05/12/2026 | Superada |
| LB-3 | [`v1.1.0`](https://github.com/ramon4569/studydock/releases/tag/v1.1.0) | Entrega final: interfaz rediseñada, guía de instalación, historial de versiones, evidencias de pruebas e informe final de GC. RFC-0008 | 09/12/2026 | **Vigente** |

Versionado semántico: `v0.x.y` durante el desarrollo, `v1.0.0` en la primera versión completa y `v1.1.0` para las mejoras compatibles del cierre. Las líneas base publicadas no se rehacen.

Para crear una línea base: PR `develop → main` con 2 aprobaciones y el CI en verde, y después:

```bash
git switch main
git pull
git tag -a v1.1.0 -m "LB-3: Entrega final"
git push origin v1.1.0
```

El detalle de cada línea base y de los cambios aprobados (RFC → PR → versión) está en [`docs/configuracion/lineas-base.md`](docs/configuracion/lineas-base.md).

## Equipo

- Ramón E.: infraestructura, DevOps y CI/CD
- Dubenny: backend e IA
- Jonh: frontend y documentación
