# RFC-0007: Política de actualización de dependencias
- Estado: Aceptado (01/12/2026, aprobado en PR #22)
- Autor: Ramón E. (Persona A)
- Fecha: 2026-12-01
- Revisores: Dubenny (Persona B), Jonh (Persona C)

## Resumen
Dependabot solo propone actualizaciones **de parche y menores**. Las versiones **mayores** se tratan como un cambio de diseño y necesitan su propio RFC. Los PR automáticos de Dependabot citan este RFC en el título (`[RFC-0007] build(deps): …`) para cumplir la regla de trazabilidad (RFC-0005).

## Motivación
Al activar Dependabot (RFC-0004, PR #13) se abrieron 8 PR de golpe (#14 a #21). Dos problemas:
- **Ninguno citaba un RFC**, así que `rfc-check` los bloqueaba: no se podían fusionar aunque fueran correctos.
- **La mayoría eran saltos mayores** (Express 4→5, ESLint 8→10, Node 20→25, Jest 29→30, Actions v4→v7). Cambian APIs y pueden romper el backend o el CI a días de una entrega.

El RFC-0004 aprobó "Dependabot semanal", pero no decidió qué actualizaciones aceptar ni cómo se trazan. Esa decisión es este RFC.

## Propuesta

### 1. Qué propone Dependabot
| Tipo de actualización | Ejemplo | Política |
|---|---|---|
| Parche (`x.y.Z`) | 4.22.3 → 4.22.4 | PR automático, se revisa y se fusiona si el CI pasa |
| Menor (`x.Y.z`) | 4.22 → 4.23 | PR automático, se revisa y se fusiona si el CI pasa |
| Mayor (`X.y.z`) | 4 → 5 | **Ignorada** por Dependabot. Si se quiere, se propone un RFC propio con el plan de migración |

Se aplica a los cuatro ecosistemas ya configurados: npm (`/backend`), Docker (`/backend`, `/frontend`) y GitHub Actions.

### 2. Trazabilidad
- `dependabot.yml` añade el prefijo `[RFC-0007]` al mensaje de commit, que Dependabot usa también como título del PR: `[RFC-0007] build(deps): bump …`.
- `rfc-check` lo reconoce como implementación de este RFC (Aceptado) y pasa.
- Los workflows de PR de Dependabot reciben un token de **solo lectura**: el paso que comenta el enlace al RFC no puede escribir. Ese paso pasa a ser tolerante (`continue-on-error`) para que el check en sí no falle; el enlace sigue en el resumen del check.

### 3. Revisión
Los PR de Dependabot siguen las mismas reglas que el resto: CI en verde y 1 aprobación en `develop`. No se fusionan automáticamente.

## Alternativas
- **Un RFC por cada PR de Dependabot**: imposible de sostener (llegan varios por semana) y no hay decisión de diseño detrás de un parche.
- **Excluir a Dependabot de `rfc-check`**: rompe la regla de que todo PR nace de un RFC.
- **Aceptar también versiones mayores**: riesgo alto de romper el proyecto antes de la entrega.

## Impacto
- `.github/dependabot.yml`: prefijo de commit e `ignore` de versiones mayores.
- `.github/workflows/rfc.yml`: el paso del comentario no hace fallar el check.
- Los 8 PR de Dependabot abiertos se cerraron el 01/12; Dependabot volverá a proponer solo los que cumplan esta política.

## Riesgos
Quedarse atrás en versiones mayores durante mucho tiempo. Mitigación: tras la entrega final se revisan las mayores pendientes con un RFC de migración.

## Plan de implementación
1. PR de propuesta con este RFC.
2. Tras aprobarlo: PR `[RFC-0007] ci: dependabot sin versiones mayores y con referencia al RFC`.

## Preguntas abiertas
Ninguna.
