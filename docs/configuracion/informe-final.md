# Informe final de gestión de configuración

| | |
|---|---|
| Proyecto | StudyDock: asistente de estudio con resúmenes y quizzes generados por IA local |
| Asignatura | Gestión de Configuración y DevOps · Opción 1 |
| Equipo | Ramón E. (infraestructura, DevOps y CI/CD), Dubenny (backend e IA), Jonh (frontend y documentación) |
| Repositorio | https://github.com/ramon4569/studydock |
| Periodo | 25/11/2026 – 09/12/2026 (4 semanas de entregas) |
| Versión final | `v1.1.0` (LB-3) |

## 1. Objetivo y alcance

El objetivo fue construir y entregar StudyDock aplicando gestión de configuración de software (GCS) en todo el ciclo: identificar qué se controla, versionarlo, aprobar cada cambio antes de implementarlo, congelar versiones como líneas base y automatizar su verificación y publicación.

El alcance cubre el código (frontend, backend, base de datos), la infraestructura como código (Dockerfiles, Docker Compose), los pipelines de GitHub Actions y toda la documentación técnica y de proceso.

## 2. Elementos de configuración (EC)

| Id | Elemento | Ubicación | Responsable | Cambia mediante |
|---|---|---|---|---|
| EC-01 | Interfaz web | `frontend/public/` | Jonh | RFC-0006, RFC-0008 |
| EC-02 | Servidor web y proxy | `frontend/nginx.conf`, `frontend/Dockerfile` | Jonh | RFC-0001 |
| EC-03 | API REST | `backend/src/routes/`, `app.js` | Dubenny | RFC-0006 |
| EC-04 | Capa de IA | `backend/src/ai/` | Dubenny | RFC-0002 |
| EC-05 | Pruebas automáticas | `backend/tests/` | Dubenny | RFC-0002, RFC-0006 |
| EC-06 | Dependencias | `backend/package.json`, `package-lock.json` | Dubenny | RFC-0007 |
| EC-07 | Esquema de BD | `db/init.sql` | Ramón E. | RFC-0001 |
| EC-08 | Orquestación | `docker-compose.yml`, `docker-compose.override.yml` | Ramón E. | RFC-0001 |
| EC-09 | Configuración | `.env.example` (el `.env` real nunca se versiona) | Ramón E. | RFC-0001 |
| EC-10 | Pipelines | `.github/workflows/ci.yml`, `release.yml`, `rfc.yml` | Ramón E. | RFC-0004, RFC-0005 |
| EC-11 | Política de dependencias | `.github/dependabot.yml` | Ramón E. | RFC-0007 |
| EC-12 | Plantillas y reglas | `.github/pull_request_template.md`, `CODEOWNERS`, `ISSUE_TEMPLATE/` | Ramón E. | RFC-0003, RFC-0005 |
| EC-13 | Decisiones técnicas | `docs/rfcs/` | Autor de cada RFC | Proceso RFC |
| EC-14 | Documentación | `README.md`, `CHANGELOG.md`, `docs/` | Jonh / Ramón E. | RFC-0008 |
| EC-15 | Imágenes publicadas | `ghcr.io/ramon4569/studydock/{backend,frontend}` | Release manager | Tag `v*.*.*` |
| EC-16 | Modelo de IA | `OLLAMA_MODEL` (`llama3.2:3b`) en el volumen `ollama` | Dubenny | RFC-0002 |

## 3. Control de versiones

- **Herramienta:** Git y GitHub.
- **Estrategia de ramas** (RFC-0003): `main` estable con un tag por entrega; `develop` de integración; una rama permanente por módulo (`feature/infra`, `feature/backend`, `feature/frontend`); `hotfix/*` para urgencias. Se cambió el GitFlow por tarea de la propuesta original por ramas de módulo, porque con 3 personas y un responsable por carpeta los conflictos eran mínimos y 23 ramas cortas solo añadían gestión.
- **Protección:** push directo bloqueado en `main` y `develop`; PR obligatorio; 1 aprobación en `develop` y 2 en `main`; checks `lint-test`, `docker-smoke` y `rfc-check` obligatorios.
- **Commits:** Conventional Commits (`feat`, `fix`, `docs`, `ci`, `build`, `refactor`, `test`, `chore`) con el RFC entre paréntesis al final del mensaje.
- **Versionado semántico:** `v0.x.y` en desarrollo, `v1.0.0` en la primera versión completa y `v1.1.0` para las mejoras compatibles del cierre.

## 4. Control de cambios: proceso RFC

Ningún cambio entra al repositorio sin un RFC aceptado (RFC-0005):

1. El autor redacta `docs/rfcs/NNNN-titulo.md` (estado *En revisión*) y abre un **PR de propuesta** `docs(rfc): RFC-NNNN …`.
2. El equipo lo revisa; con 2 aprobaciones pasa a *Aceptado* y se fusiona.
3. Los **PR de implementación** llevan `[RFC-NNNN]` en el título e `Implementa: RFC-NNNN` en la descripción.
4. El workflow `rfc-check` comprueba en cada PR que el RFC exista y esté aceptado, y comenta el enlace al RFC. Si no se cumple, el PR no se puede fusionar.

### RFC del proyecto

| RFC | Decisión | Estado | PR |
|---|---|---|---|
| 0001 | Arquitectura en contenedores (5 servicios, red `studynet`, volúmenes) | Implementado | #1, #2, #12 |
| 0002 | Ollama como proveedor de IA local, con mock para tests | Implementado | #10, #11, #25 |
| 0003 | Ramas por módulo y Conventional Commits | Implementado | #1 |
| 0004 | Pipeline CI/CD con GitHub Actions y GHCR | Implementado | #1, #13 |
| 0005 | Trazabilidad PR ↔ RFC y líneas base | Implementado | #3, #4, #7, #26 |
| 0006 | Contrato de la API REST y vistas del frontend | Implementado | #10, #24 |
| 0007 | Política de actualización de dependencias | Implementado | #22, #23 |
| 0008 | Cierre: interfaz final, documentación y LB-3 | Implementado | #27 (propuesta), #28 (implementación), #29 (release) |

### Pull requests

| Indicador | Valor a 07/12/2026 (antes del cierre) |
|---|---|
| PR abiertos en total | 26 |
| PR fusionados | 15 |
| PR cerrados sin fusionar | 11: 8 de Dependabot con saltos mayores (cerrados por el RFC-0007), 1 de prueba del `rfc-check` (#5) y 2 del backend rehechos para cumplir el proceso (#8, #9) |
| PR fusionados que citan un RFC | 15 de 15 desde la activación del `rfc-check` |

Los cambios aprobados, con su RFC, PR, autor, fecha y la línea base en que entran, están en el [registro de líneas base](lineas-base.md).

## 5. Líneas base

| Línea base | Versión | Contenido | Fecha |
|---|---|---|---|
| LB-0 | commit `4b4fead` | Estructura inicial del repositorio | 25/11/2026 |
| LB-1 | `v0.1.0` | Reglas, Docker Compose de 3 servicios, CI, trazabilidad RFC | 28/11/2026 |
| LB-2 | `v1.0.0` | Aplicación completa con IA local, release a GHCR, Dependabot | 02/12/2026 |
| LB-3 | `v1.1.0` | Interfaz final y documentación de entrega | 09/12/2026 |

Cada línea base se crea con un PR `develop → main` con 2 aprobaciones, un tag anotado y un release en GitHub. El tag dispara `release.yml`, que publica las imágenes `backend` y `frontend` con la versión y `latest`. Las líneas base publicadas no se modifican: por eso el cierre se publicó como `v1.1.0` en lugar de rehacer `v1.0.0`.

## 6. Integración y entrega continuas

| Workflow | Disparador | Pasos |
|---|---|---|
| `ci.yml` | PR a `develop`/`main` y push a `develop` | `npm ci` → lint → 60 tests con IA simulada → build de imágenes → `docker compose up --wait` → `curl /health` |
| `rfc.yml` | Abrir o editar un PR | Verifica el RFC citado y comenta su enlace |
| `release.yml` | Tag `v*.*.*` | Build y push a `ghcr.io` (matriz backend/frontend) |
| `dependabot.yml` | Semanal | PR de parches y menores con `[RFC-0007]` |

Ejecuciones registradas: CI 35 correctas y 1 fallida; RFC 30 correctas y 8 bloqueos intencionados. El detalle está en las [evidencias de pruebas](../pruebas/evidencias.md).

## 7. Contabilidad del estado

El estado de la configuración se puede consultar en todo momento:

| Pregunta | Dónde se responde |
|---|---|
| ¿Qué versión está vigente y qué contiene? | `README.md` (tabla de versiones), `CHANGELOG.md`, Releases de GitHub |
| ¿Qué cambios entraron en cada versión y quién los aprobó? | `docs/configuracion/lineas-base.md` |
| ¿Por qué se tomó una decisión? | `docs/rfcs/` |
| ¿Pasan las pruebas en la versión actual? | Pestaña Actions y checks de cada PR |
| ¿Qué imagen corresponde a una versión? | Packages del repositorio (`ghcr.io/…:vX.Y.Z`) |

## 8. Auditorías de configuración

### Auditoría funcional (¿hace lo que debe?)
| Requisito de la propuesta | Evidencia | Cumple |
|---|---|---|
| Pegar apuntes y guardarlos | `POST /documents`, vista Apuntes | ✅ |
| Resumen con IA local | `POST /documents/:id/summary` con Ollama | ✅ |
| Quiz con corrección | `POST /documents/:id/quiz` y `/attempts` | ✅ |
| Historial y progreso | `GET /progress`, vista Progreso | ✅ |
| Funciona sin internet tras la primera descarga | Modelo en el volumen `ollama` | ✅ |
| Arranca con un comando | `docker compose up --build` | ✅ |

### Auditoría física (¿está todo lo que debe y nada más?)
| Comprobación | Resultado |
|---|---|
| Un Dockerfile por servicio propio, multi-etapa, alpine, usuario no root | ✅ backend y frontend |
| Healthchecks en db, backend y ollama | ✅ |
| Solo 8080 y 3000 publicados | ✅ db y ollama solo en `studynet` |
| `.env` fuera de Git, `.env.example` versionado | ✅ |
| Sin credenciales en el código | ✅ `.env` en `.gitignore`; revisión en cada PR |
| Cada RFC citado existe y está aceptado | ✅ comprobado por `rfc-check` |
| Cada tag tiene su release e imágenes en GHCR | ✅ `v1.0.0` y `v1.1.0` |

## 9. Incidencias y cómo se resolvieron

| Incidencia | Impacto | Resolución |
|---|---|---|
| PR de código abiertos sin RFC aprobado (#8, #9) | Rompían la regla del docente | Se creó el `rfc-check` (RFC-0005); los PR se rehicieron en #10 y #11 |
| Dependabot abrió 8 PR con versiones mayores | Riesgo de romper el proyecto antes de la entrega | RFC-0007: solo parches y menores; los 8 PR se cerraron |
| El token de Dependabot es de solo lectura | El comentario del `rfc-check` fallaba | Paso tolerante (`continue-on-error`) |
| El modelo devolvía menos preguntas de las pedidas | Quiz incompleto | Validación del número y reintento (PR #25) |
| Ejecuciones en rojo de `release.yml` en commits antiguos | Ruido en Actions | Sin efecto en versiones; documentado |
| Archivos de Visual Studio (`.vs/`) y finales de línea CRLF | Ruido en Git y scripts rotos en Linux | `.gitignore` y `.gitattributes` con LF |

## 10. Lecciones aprendidas

- **Aprobar antes de programar ahorra retrabajo.** El RFC-0006 fijó el contrato de la API y el frontend avanzó en paralelo con el mock sin choques.
- **Lo que no se automatiza se olvida.** La regla «todo PR nace de un RFC» solo se cumplió al convertirla en un check obligatorio.
- **Las líneas base son inmutables.** Rehacer un tag publicado rompe la trazabilidad con releases e imágenes; una versión nueva es más barata.
- **El mock hace el CI rápido.** Las pruebas no dependen de descargar 2 GB ni de una GPU.
- **Mejora pendiente:** `CODEOWNERS` conserva los alias de plantilla (`@usuarioA`…); conviene cambiarlos por los usuarios reales con un RFC para que GitHub pida la revisión automáticamente.

## 11. Conclusión

StudyDock cierra en `v1.1.0` con la funcionalidad de la propuesta completa, 8 decisiones técnicas documentadas y aprobadas, 4 líneas base trazables, 60 pruebas automáticas y un pipeline que impide integrar código sin pruebas en verde ni RFC aceptado. Cualquier persona puede reproducir la versión final con `git clone`, `git checkout v1.1.0` y `docker compose up --build`.
