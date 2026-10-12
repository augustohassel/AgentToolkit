---
name: trabajar-issue
description: 'Inicia el trabajo sobre un issue de GitHub: lee requisitos, define plan de acción, asiste en la creación de la rama y guía la implementación.'
argument-hint: 'Número de issue o enlace'
---

# Trabajar en un Issue

Esta skill guía el ciclo de desarrollo para resolver un issue de GitHub de forma ordenada.

## Flujo de Trabajo

### 1. Lectura y Análisis del Issue
- Consultar el issue vía GitHub MCP (`issue_read`).
- Identificar los criterios de aceptación y los archivos/módulos involucrados.
- Si faltan definiciones o hay ambigüedad, consultar al usuario antes de codificar.

### 2. Planificación y Rama de Trabajo
- Acordar el plan de implementación en pasos breves y testeables.
- Convención de nombres de rama:
  - `feature/issue-<num>-<slug-corto>`
  - `fix/issue-<num>-<slug-corto>`
  - `refactor/issue-<num>-<slug-corto>`
- Confirmar con el usuario antes de cambiar o crear ramas en el entorno local.

### 3. Desarrollo y Validación Local
- Realizar las modificaciones necesarias en el código.
- Ejecutar tests unitarios, lint y build local:
  - En TypeScript / React: `npm test`, `npm run build` o `npm run lint`.
- Validar que se cumplan todos los criterios de aceptación especificados en el issue.

### 4. Preparación del Pull Request
- Proponer un título y descripción para el PR vinculando el issue:
  - Ejemplo: `fix: corregir cálculo de ponderación (Closes #12)`
- Recordar al usuario la regla de oro: **no hacer push automático a repositorios remotos sin autorización explícita**.
