---
name: configurar-repo
description: 'Audita un repositorio y genera las configuraciones necesarias para trabajar eficientemente con agentes de IA (AGENTS.md, convenciones y tooling).'
argument-hint: 'Ruta o contexto del repositorio a configurar'
---

# Configurar Repositorio para Agentes de IA

Esta skill inspecciona la estructura de un proyecto y genera la documentación clave que los agentes de IA necesitan para trabajar de forma precisa y autónoma.

## Qué Genera / Audita

1. **`AGENTS.md`**:
   - Propósito y visión del proyecto.
   - Principios no negociables (ej: privacidad, zero-backend, restricciones arquitectónicas).
   - Stack tecnológico detallado.
   - Comandos habituales de desarrollo, test y build.
   - Reglas de control de versiones y flujo de trabajo:
     - Rama base de desarrollo: `dev`.
     - Ramas de tareas: `issue/<n>` originadas siempre a partir de `dev`.
     - Pull Requests orientados hacia `dev`.
     - Prohibición estricta de `git push` sin confirmación explícita del usuario.


2. **Convenciones de Código y Calidad**:
   - Linters, formatters (Prettier, ESLint, Ruff, etc.).
   - Estructura de carpetas y responsabilidades de cada módulo.

3. **Dev Containers / Configuración de Entorno**:
   - Detección de `.devcontainer/` si aplica, para asegurar que el agente conozca el entorno de ejecución oficial.
