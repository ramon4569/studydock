# RFC-0002: Proveedor de IA con Ollama y mock
- Estado: Aceptado (01/12/2026, aprobado en PR #10)
- Autor: Dubenny (Persona B · Backend/IA)
- Fecha: 2026-12-01
- Revisores: Ramón E. (Persona A), Jonh (Persona C)

## Resumen
El backend genera resúmenes y quizzes a través de una **interfaz de proveedor de IA** intercambiable. Hay dos implementaciones: `ollama` (modelo local en contenedor, usado en la demo) y `mock` (respuestas fijas, usado en tests y CI). Se elige con la variable `AI_PROVIDER`.

## Motivación
- La IA local necesita ~8 GB de RAM y descargar un modelo: el CI y los tests no pueden depender de ella.
- El frontend (C) necesita un backend que responda ya, sin esperar a Ollama.
- Aislar el proveedor evita que las rutas conozcan los detalles de Ollama y permite cambiarlo sin tocarlas.

## Propuesta

### Interfaz
Todo proveedor exporta dos funciones asíncronas:

| Función | Entrada | Salida |
|---|---|---|
| `summarize(text)` | texto de los apuntes | `string` con el resumen |
| `generateQuiz(text, count)` | texto y nº de preguntas | `[{ question, options[], answer }]` (`answer` es el índice correcto; mismo formato que `quizzes.questions` en `db/init.sql`) |

### Selección
`backend/src/ai/provider.js` expone `getProvider()` y lee `AI_PROVIDER`:
- `mock` (valor por defecto en `.env.example`): `mockProvider.js`, determinista y sin red.
- `ollama`: `ollamaProvider.js`, llama a `OLLAMA_HOST` con el modelo `OLLAMA_MODEL`.
- Cualquier otro valor: el backend falla al arrancar con un error claro.

### Proveedor Ollama (semana 2)
- Petición a `POST {OLLAMA_HOST}/api/generate` con `format: "json"` para el quiz.
- Timeout `AI_TIMEOUT_MS` (120 s por defecto). Si Ollama aún carga el modelo, la API responde **503** «modelo cargando».
- La salida se valida con `validateJson.js` y se reintenta **una vez** si no es JSON válido o no cumple el formato del quiz.
- Los prompts viven en `prompts.js`.

### Variables de entorno (ya en `.env.example`)
`AI_PROVIDER`, `OLLAMA_HOST`, `OLLAMA_MODEL`, `AI_TIMEOUT_MS`.

## Alternativas
- **API de pago (OpenAI, etc.):** requiere claves y red, y el proyecto exige IA local y reproducible.
- **Llamar a Ollama directamente desde las rutas:** impide probar sin el modelo y acopla las rutas al proveedor.
- **Solo mock:** no cumple el objetivo de la demo (resumen y quiz reales).

## Impacto
- Backend: carpeta `backend/src/ai/`.
- Infra (A): servicios `ollama` y `ollama-init` en la semana 2. El CI usa `AI_PROVIDER=mock` y no cambia.
- Frontend (C): puede desarrollar contra el mock; el contrato JSON es el mismo con ambos proveedores.

## Riesgos
- Un modelo pequeño devuelve JSON inválido o preguntas de baja calidad. Se mitiga con `format: "json"`, validación y un reintento.
- La IA tarda 10-60 s. El frontend muestra indicador de carga y el timeout es de 120 s.
- Poca RAM en el equipo de la demo. Se puede bajar a un modelo menor cambiando `OLLAMA_MODEL`, sin tocar código.

## Plan de implementación
- **S1:** interfaz `provider.js`, `mockProvider.js` y tests con el mock (también `/health`, `db.js` y Dockerfile del backend).
- **S2:** `ollamaProvider.js`, `prompts.js`, `validateJson.js` y rutas de resumen y quiz.

## Preguntas abiertas
- ¿Modelo final de la demo: `llama3.2:3b` o `llama3.2:1b`? Depende del ensayo de A en el equipo final.
