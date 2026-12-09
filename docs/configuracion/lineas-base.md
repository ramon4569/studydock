# Líneas base y registro de cambios aprobados

Definido en [RFC-0005](../rfcs/0005-trazabilidad-pr-rfc-y-lineas-base.md). Una línea base es una versión aprobada y congelada en `main`; solo cambia mediante un RFC aceptado. Lo actualiza el responsable de versión al crear cada línea base.

## Líneas base

| Línea base | Versión | Referencia en Git | Fecha | Estado | Responsable de versión |
|---|---|---|---|---|---|
| LB-0 | — | commit `4b4fead` en `main` | 25/11/2026 | Superada por LB-1 | Ramón E. |
| LB-1 | `v0.1.0` | tag [`v0.1.0`](https://github.com/ramon4569/studydock/releases/tag/v0.1.0) → commit `104ceda` (fusión del PR #4) | 28/11/2026 | Superada por LB-2 | Ramón E. |
| LB-2 | `v1.0.0` | tag [`v1.0.0`](https://github.com/ramon4569/studydock/releases/tag/v1.0.0) → commit `1a24b28` en `main` (fusión del PR #6) | 02/12/2026 | Superada por LB-3 | Ramón E. |
| LB-3 | `v1.1.0` | tag [`v1.1.0`](https://github.com/ramon4569/studydock/releases/tag/v1.1.0) → fusión del PR [#29](https://github.com/ramon4569/studydock/pull/29) en `main` | 09/12/2026 | **Vigente** | Ramón E. |

> El tag `v0.1.0` se creó el 02/12/2026 sobre el commit de cierre de la Entrega 1 (`104ceda`, 28/11/2026), que es la fecha de la línea base.

## Cambios aprobados

| RFC | Cambio | Estado del RFC | PR | Autor | Fecha | Entra en |
|---|---|---|---|---|---|---|
| RFC-0001 | Arquitectura en contenedores con Docker Compose (db, backend, frontend) | Aceptado | #1 (infra), #2 (frontend) | Ramón E. / Jonh | 26/11 y 28/11/2026 | LB-1 |
| RFC-0003 | Ramas por módulo y Conventional Commits | Aceptado | #1 | Ramón E. | 26/11/2026 | LB-1 |
| RFC-0004 | Pipeline CI/CD con GitHub Actions (lint-test, docker-smoke) | Aceptado | #1 | Ramón E. | 26/11/2026 | LB-1 |
| RFC-0005 | Trazabilidad PR ↔ RFC y líneas base | Aceptado | #3 (propuesta), #4 (implementación) | Ramón E. | 28/11/2026 | LB-1 |
| RFC-0005 | Enlace directo al RFC en cada PR (comentario del bot) | Aceptado | #7 | Ramón E. | 01/12/2026 | LB-2 |
| RFC-0002 | Ollama como proveedor de IA (con mock) | Aceptado | #10 (propuesta), #11 (implementación), #25 (arreglo del nº de preguntas del quiz) | Dubenny | 01/12 y 02/12/2026 | LB-2 |
| RFC-0006 | Contrato de la API y vistas del frontend | Aceptado | #10 (propuesta), #24 (implementación) | Dubenny / Jonh | 01/12 y 02/12/2026 | LB-2 |
| RFC-0001 | Contenedor de Ollama (5 servicios) y diagrama | Aceptado | #12 | Ramón E. | 01/12/2026 | LB-2 |
| RFC-0004 | Release de imágenes a GitHub Packages (GHCR) | Aceptado | #13 | Ramón E. | 01/12/2026 | LB-2 |
| RFC-0007 | Política de actualización de dependencias (Dependabot) | Aceptado | #22 (propuesta), #23 (implementación) | Ramón E. | 01/12/2026 | LB-2 |
| RFC-0005 | Registro de LB-1 y LB-2 y estado en el README | Aceptado | #26 | Ramón E. | 02/12/2026 | LB-3 |
| RFC-0008 | Interfaz final, documentación de entrega y LB-3 | Implementado | [#27](https://github.com/ramon4569/studydock/pull/27) (propuesta), [#28](https://github.com/ramon4569/studydock/pull/28) (implementación), [#29](https://github.com/ramon4569/studydock/pull/29) (release) | Ramón E. | 09/12/2026 | LB-3 |

## Cómo crear una línea base

```bash
# 1. PR develop -> main con 2 aprobaciones y todos los checks en verde
# 2. Tras fusionar, crear el tag en main (o un Release en GitHub con ese tag):
git switch main
git pull
git tag -a v1.1.0 -m "LB-3: Entrega final"
git push origin v1.1.0
# 3. Actualizar las tablas de este documento (estado, PR y fecha) con un PR [RFC-0005]
```
