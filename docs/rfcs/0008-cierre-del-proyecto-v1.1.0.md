# RFC-0008: Cierre del proyecto: interfaz final, documentación de entrega y LB-3 (v1.1.0)
- Estado: Implementado (aceptado el 09/12/2026 en el PR #27, con la aprobación de Dubenny y Jonh)
- Autor: Ramón E. (Persona A)
- Fecha: 2026-12-07
- Revisores: Dubenny (Persona B), Jonh (Persona C)

## Resumen
Cierra StudyDock para la Semana 4. Se mejora la presentación visual del frontend sin tocar la API, se completa la documentación de entrega (instalación, historial de versiones, evidencias de pruebas e informe final de gestión de configuración) y se publica la línea base final **LB-3 con el tag `v1.1.0`**.

## Motivación
La evaluación final revisa la parte visual y las fases de cierre. Hoy:
- La interfaz funciona, pero es básica: sin identidad visual, sin estados vacíos claros y con poca jerarquía entre apuntes, resumen y quiz.
- Faltan documentos que pide la entrega: guía de instalación separada, historial de versiones (CHANGELOG), evidencias de pruebas e informe final de gestión de configuración.
- `v1.0.0` (LB-2) ya está publicada y congelada. Rehacer ese tag rompería la trazabilidad de una línea base, así que el cierre necesita una versión nueva.

## Propuesta

### 1. Interfaz (frontend/, sin cambios de API)
- Estilo formal e institucional: fondo neutro, azul marino como único color de marca, paneles con bordes finos y sin sombras, degradados ni decoraciones.
- Cabecera blanca con logotipo, navegación por pestañas e indicador de estado del servidor.
- Página de apuntes con encabezado, formulario y lista en dos columnas, y contador de caracteres.
- Página de documento con apuntes, resumen y cuestionario como paneles separados; la corrección indica «Correcta» y «Su respuesta» además del color.
- Progreso con tres indicadores (cuestionarios realizados, nota promedio y mejor nota) y una barra de resultado por intento.
- Textos de la interfaz revisados con un registro formal y uniforme.
- Diseño adaptable a móvil.
- Se mantiene el contrato del [RFC-0006](0006-contrato-api-rest.md): mismas rutas, mismos JSON, sin dependencias nuevas.

### 2. Documentación de entrega
| Documento | Contenido |
|---|---|
| `docs/instalacion.md` | Requisitos, instalación, ejecución, modo mock, comandos útiles y solución de problemas |
| `CHANGELOG.md` | Historial de versiones (`v0.1.0`, `v1.0.0`, `v1.1.0`) en formato Keep a Changelog |
| `docs/pruebas/evidencias.md` | Pruebas unitarias, lint, CI, prueba de humo y prueba de punta a punta, con resultados |
| `docs/configuracion/informe-final.md` | Informe final de gestión de configuración: elementos de configuración, líneas base, control de cambios, auditoría y lecciones aprendidas |
| `README.md` y `docs/configuracion/lineas-base.md` | Actualizados con LB-3 |

### 3. Línea base final
- **LB-3 = `v1.1.0`**: versión menor porque añade mejoras compatibles hacia atrás sobre `v1.0.0`.
- `v1.0.0` se mantiene como el release mayor etiquetado (LB-2) y no se modifica.
- Proceso: PR `develop → main` con 2 aprobaciones, tag anotado `v1.1.0` y release en GitHub. `release.yml` publica las imágenes en GHCR.

## Alternativas
- **Borrar y recrear `v1.0.0`**: reescribe una línea base publicada y deja releases e imágenes de GHCR apuntando a otro código. Rechazada.
- **Usar un framework de UI (React, Tailwind)**: añade compilación y dependencias a días de la entrega. Rechazada: CSS propio basta.
- **Dejar la documentación solo en el README**: el README se vuelve inmanejable. Se separa por documento.

## Impacto
- Código: `frontend/public/` (CSS, HTML y ajustes de marcado en JS). Backend, base de datos, Docker y CI sin cambios.
- Documentación: archivos nuevos en la raíz y en `docs/`.
- Versión: tag `v1.1.0` e imágenes `ghcr.io/ramon4569/studydock/{backend,frontend}:v1.1.0`.

## Riesgos
- Romper una vista del frontend: los cambios de JS solo tocan marcado y clases; se prueba el recorrido completo antes de fusionar.
- Poco tiempo para revisión: los PR se mantienen pequeños y separados (propuesta, implementación, release).

## Plan de implementación
1. PR de propuesta `docs(rfc): RFC-0008 …` con este documento.
2. Tras aprobarlo: PR `[RFC-0008] feat(frontend): interfaz final y documentación de entrega` hacia `develop`.
3. PR `develop → main` (2 aprobaciones), tag `v1.1.0` y release con notas.
4. RFC-0008 pasa a `Implementado` y se registra LB-3.

## Preguntas abiertas
Ninguna.
