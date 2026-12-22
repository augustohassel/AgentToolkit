---
name: revisar-directrices
description: 'Releva, audita y refina directrices de desarrollo modulares por stack en .github/instructions/*.instructions.md (con frontmatter description y applyTo) en 6 dimensiones, operando en modo exhaustivo o incremental mediante rondas de preguntas y dry-run obligatorio.'
argument-hint: 'Opcional: "exhaustivo" para forzar revisión completa de las 6 dimensiones'
---

# Revisar y Mejorar Directrices de Desarrollo

Esta skill releva, audita y mantiene directrices de desarrollo modulares en `.github/instructions/*.instructions.md` para que tanto el subagente `supervisor` en local (incluyendo sus `Criterios de simplificación` en modo `profundo`) como las revisiones automáticas en GitHub apliquen las mismas convenciones por stack.

Opera en dos modos según el estado del repositorio:

- **Modo exhaustivo (primera corrida, sin directrices previas o con argumento `exhaustivo`)**: releva stack, código representativo, `AGENTS.md`, `docs/glosario.md` y PRs recientes, y recorre las **6 dimensiones** de desarrollo para proponer directrices modulares completas.
- **Modo incremental (corridas posteriores)**: contrasta el código y los PRs recientes contra las directrices vigentes en `.github/instructions/*.instructions.md` para detectar desvíos, patrones nuevos o reglas obsoletas.

Referencias locales de esta skill:

- [directrices-y-dimensiones.md](references/directrices-y-dimensiones.md): estructura estándar, frontmatter obligatorio (`description` y `applyTo`), catálogo de 6 dimensiones y plantillas base agnósticas por stack.
- [rondas-de-preguntas.md](references/rondas-de-preguntas.md): formato de rondas numeradas con respuesta recomendada.

---

## Reglas Obligatorias

1. **Sin edición a ciegas**: Ningún archivo en `.github/instructions/` se crea ni se edita sin completar las rondas de preguntas, presentar el **dry-run completo** y recibir confirmación explícita del usuario.
2. **Prevalencia de fuentes y conflictos explícitos (Caso de falla / borde)**: Si una práctica observada en el código o propuesta en una directriz contradice `AGENTS.md` o `docs/glosario.md`, **queda prohibido decidir en silencio**. Debe exponerse el conflicto explícitamente en la Ronda de Preguntas para que el usuario defina cuál prevalece.
3. **Frontmatter YAML obligatorio**: Todo archivo `.github/instructions/<tema>.instructions.md` generado o actualizado debe incluir frontmatter YAML válido y parseable con `description` y `applyTo` presentes y no vacíos.
4. **Hechos antes que preguntas**: Relevar el stack, dependencias, ejemplos de código, `AGENTS.md`, `docs/glosario.md` y PRs recientes (vía GitHub MCP, `gh` CLI o historial Git local si no hay acceso remoto) de forma autónoma antes de formular preguntas.

---

## Flujo de Ejecución

### 1. Relevamiento del Entorno y Detección de Modo

1. Identificar el repositorio actual (`git remote get-url origin`) y leer `AGENTS.md` y `docs/glosario.md` (si existen).
2. Listar archivos existentes en `.github/instructions/*.instructions.md`.
3. Determinar el modo de operación:
   - Si no existen directrices de código en `.github/instructions/` o el usuario pasó `"exhaustivo"`: ejecutar **Modo exhaustivo** (Paso 2.1).
   - Si ya existen directrices consolidadas: ejecutar **Modo incremental** (Paso 2.2).
4. Relevar el proyecto:
   - Inspeccionar árbol de carpetas, manifiestos (`package.json`, `pyproject.toml`, `requirements.txt`, `Makefile`, scripts, etc.) y ejemplos representativos de código.
   - Si hay acceso a GitHub (MCP `list_pull_requests` / `search_issues` o `gh pr list --state merged --limit 10`), revisar los últimos PRs mergeados para detectar patrones recurrentes o observaciones repetidas en revisiones; si no hay acceso remoto, usar `git log -n 15 --stat` como respaldo.

### 2. Auditoría y Rondas de Preguntas

#### 2.1. Modo Exhaustivo (6 Dimensiones)

Recorrer las 6 dimensiones definidas en [references/directrices-y-dimensiones.md](references/directrices-y-dimensiones.md):

1. **Arquitectura y diseño**: separación de capas, modularidad y responsabilidades.
2. **Estilo y tipado**: nomenclatura, tipado, formato, linters y comentarios que solo explican el porqué.
3. **Manejo de errores y casos borde**: validaciones tempranas, excepciones y mensajes claros.
4. **Datos, consultas y librerías compartidas**: parametrización, manejo seguro de credenciales y reuso de utilidades del proyecto.
5. **Pruebas y validación local**: ubicación de tests, casos borde y comandos reales de verificación.
6. **Criterios de simplificación**: pautas concretas para `supervisor` en modo `profundo` (qué simplificar activamente y qué abstracciones innecesarias evitar).

Formular las rondas siguiendo [references/rondas-de-preguntas.md](references/rondas-de-preguntas.md), exponiendo en cada pregunta la práctica observada en el código y una **respuesta recomendada** accionable.

#### 2.2. Modo Incremental

1. Contrastar el código reciente y los últimos PRs contra las directrices vigentes en `.github/instructions/*.instructions.md`.
2. Detectar desvíos recurrentes, patrones nuevos no documentados o reglas obsoletas que ya no aportan valor.
3. Preguntar únicamente sobre los desvíos o mejoras detectadas, sin repetir lo que ya está acordado y vigente.

#### 2.3. Manejo Explícito de Contradicciones

Si una práctica detectada contradice `AGENTS.md` o `docs/glosario.md`, incluir obligatoriamente una pregunta numerada en la ronda:

- *"La práctica X observada en el código contradice `AGENTS.md` / `docs/glosario.md` en Y. ¿Cuál debe prevalecer?"* junto con la respuesta recomendada justificada.

### 3. Dry-Run Completo y Confirmación

Una vez cerradas las rondas de preguntas, presentar antes de escribir:

1. **Tabla de cambios (`antes -> después`)**: archivo (`.github/instructions/<tema>.instructions.md`), `applyTo` y acción (`creación` o `modificación`).
2. **Texto completo e íntegro** de cada archivo `.instructions.md` propuesto, incluyendo su frontmatter YAML (`description` y `applyTo`) y su sección `## Criterios de simplificación`.
3. **Pedido explícito de confirmación** del usuario.

### 4. Aplicación y Validación

Con la aprobación explícita del usuario:

1. Crear o actualizar los archivos aprobados en `.github/instructions/` mediante las herramientas de edición del agente principal.
2. Validar que cada archivo:
   - Tenga frontmatter YAML válido con `description` y `applyTo` no vacíos.
   - Cumpla formato Markdown limpio (tablas, títulos, bloques de código cerrados y enlaces válidos).
3. Si durante la auditoría se definió un concepto de dominio nuevo, confirmar que quedó registrado en `docs/glosario.md`.
4. Informar los archivos escritos y recordar que el subagente `supervisor` aplicará automáticamente estas directrices según su `applyTo` en futuras auditorías Pre-PR.
