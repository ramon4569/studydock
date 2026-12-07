# Historial de versiones

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y [versionado semántico](https://semver.org/lang/es/). Cada versión es una línea base (LB) registrada en [`docs/configuracion/lineas-base.md`](docs/configuracion/lineas-base.md) y aprobada por RFC.

## [1.1.0] - 2026-12-07 · LB-3 (Entrega final)
Cambio aprobado: [RFC-0008](docs/rfcs/0008-cierre-del-proyecto-v1.1.0.md).

### Añadido
- Encabezado en la página de apuntes con la descripción del sistema.
- Contador de caracteres en el formulario de apuntes (límite de 50 000 del RFC-0006).
- Indicador **mejor nota** y barras de nota por intento en Progreso.
- Favicon, logotipo y pie con la versión.
- Documentación de entrega: [instalación](docs/instalacion.md), este historial, [evidencias de pruebas](docs/pruebas/evidencias.md) e [informe final de gestión de configuración](docs/configuracion/informe-final.md).

### Cambiado
- Rediseño visual completo del frontend con un estilo formal: azul marino institucional, paneles con bordes finos, navegación por pestañas, dos columnas y diseño adaptable a móvil.
- La corrección del cuestionario indica «Correcta» y «Su respuesta» además del color; el resultado se muestra en un recuadro con la nota en %.
- Textos de la interfaz revisados con un registro formal (quiz → cuestionario, «Servidor en línea»).

### Sin cambios
- API (contrato del RFC-0006), base de datos, Docker Compose y pipeline de CI/CD.

## [1.0.0] - 2026-12-02 · LB-2 (Entrega 2)
### Añadido
- Servicios `ollama` y `ollama-init`: IA local con `llama3.2:3b` (RFC-0001, PR #12).
- Backend completo: documentos, resumen, quiz, intentos y progreso; proveedor Ollama con salida JSON, validación y un reintento (RFC-0002, RFC-0006, PR #10 y #11).
- Frontend: vistas de documentos, resumen, quiz con corrección y progreso; loader con segundos transcurridos (RFC-0006, PR #24).
- Release automático de imágenes a GitHub Container Registry y Dependabot (RFC-0004, PR #13).
- Política de dependencias: solo parches y menores, PR con `[RFC-0007]` (RFC-0007, PR #22 y #23).
- Enlace automático al RFC en cada PR (RFC-0005, PR #7).

### Corregido
- El quiz respeta el número de preguntas pedido y reintenta si faltan (RFC-0002, PR #25).

## [0.1.0] - 2026-11-28 · LB-1 (Entrega 1)
### Añadido
- Repositorio con `main` y `develop` protegidas, ramas por módulo, plantillas de PR, issue y RFC (RFC-0003, PR #1).
- Docker Compose con `db`, `backend` y `frontend`, healthchecks, red `studynet` y volumen `pgdata` (RFC-0001, PR #1).
- Esquema de base de datos `db/init.sql`.
- CI con `lint-test` y `docker-smoke` (RFC-0004, PR #1).
- Frontend inicial con nginx y proxy `/api` (PR #2).
- Trazabilidad PR ↔ RFC con el check `rfc-check` y registro de líneas base (RFC-0005, PR #3 y #4).

## LB-0 - 2026-11-25
- Estructura inicial del proyecto (commit `4b4fead`).

[1.1.0]: https://github.com/ramon4569/studydock/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/ramon4569/studydock/compare/v0.1.0...v1.0.0
[0.1.0]: https://github.com/ramon4569/studydock/releases/tag/v0.1.0
