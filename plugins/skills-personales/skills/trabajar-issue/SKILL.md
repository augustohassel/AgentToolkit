---
name: trabajar-issue
description: 'Inicia el trabajo sobre un issue de GitHub: lee requisitos, define plan de acción, asiste en la creación de la rama y guía la implementación.'
argument-hint: 'Número de issue o enlace'
---

# Trabajar en un Issue

Esta skill guía el ciclo de desarrollo para resolver un issue de GitHub de forma ordenada.

## Flujo de Trabajo

### 1. Lectura y Análisis del Issue
- Consultar el issue vía GitHub MCP (`get_issue`), o fallback vía API REST de GitHub / `gh issue view`.
- Identificar los criterios de aceptación y los archivos/módulos involucrados.
- **Investigación de hechos primero**: El agente investiga el repo, branches, tests y código existente. Nunca le pregunta al usuario hechos comprobables de forma autónoma.
- **Aclaración y Acuerdo del Alcance (Rondas de Preguntas)**:
  - Si existen decisiones abiertas, requerimientos ambiguos o alternativas de diseño, aplicar la guía de [Rondas de Preguntas y Respuestas Recomendadas](file:///plugins/skills-personales/rules/rondas-de-preguntas.md).
  - Las preguntas se formulan en **rondas numeradas**, estructuradas como árbol de decisión, cada una con su **respuesta recomendada** y redactadas para que un "sí" las acepte directamente.
  - **No editar ni codificar** hasta que no queden preguntas abiertas y el usuario confirme el entendimiento.
- **Consulta de Glosario y Documentación de Dominio**:
  - Consultar `docs/glosario.md` y la documentación existente en `docs/` para incorporar el contexto del proyecto.
  - Si el issue o el usuario utiliza un término que contradice el glosario, señalar la discrepancia amablemente para alinear entendimiento.
  - Si en el análisis o en las rondas de preguntas se introduce o redefine un concepto del dominio, **actualizar `docs/glosario.md` en el momento**, sin postergarlo para el cierre.

### 2. Planificación y Creación de Rama desde `dev`
- Acordar el plan de implementación en pasos breves y testeables.
- **Regla Obligatoria de Rama**:
  - El nombre de la rama es exactamente `issue/<n>` (donde `<n>` es el número del issue, ej: `issue/14`).
  - La rama **debe crearse siempre a partir de `dev`** (nunca desde `master`, `main` ni ramas intermedias).
  - Comandos para preparar la rama local:

    ```bash
    git checkout dev
    git pull origin dev
    git checkout -b issue/<n>
    ```

- Confirmar con el usuario antes de cambiar o crear ramas en el entorno local.

### 3. Desarrollo y Validación Local
- Realizar las modificaciones necesarias en el código.
- Ejecutar tests unitarios, lint y build local:
  - En TypeScript / React: `npm test`, `npm run build` o `npm run lint`.
  - En Python: `pytest`, `ruff check`.
- Validar que se cumplan todos los criterios de aceptación especificados en el issue.
- **Registro de Decisiones Arquitectónicas**:
  - Si durante el desarrollo surge una decisión técnica o de diseño difícil de revertir y derivada de evaluar alternativas reales (ver [glosario-y-decisiones.md](file:///plugins/skills-personales/rules/glosario-y-decisiones.md)), documentarla en `docs/decisiones/` (o `docs/`) en ese mismo momento.

### 4. Preparación del Pull Request hacia `dev`
- Proponer un título y descripción para el PR:
  - Rama origen: `issue/<n>`
  - Rama destino (base): **`dev`**
  - Ejemplo: `fix: corregir cálculo de ponderación (Closes #12)`
- Recordar al usuario la regla de oro: **no hacer push automático a repositorios remotos sin autorización explícita**.
