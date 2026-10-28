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
   - Reglas de control de versiones, orquestación y flujo de trabajo:
     - Rama base de desarrollo: `dev`.
     - Ramas de tareas: `issue/<n>` originadas siempre a partir de `dev` (o trabajo directo en `dev` solo bajo pedido explícito del usuario según [trabajo-sin-issue.md](file:///plugins/skills-personales/rules/trabajo-sin-issue.md)).
     - Pull Requests orientados hacia `dev`.
     - Promoción a producción: Pull Request desde `dev` hacia `master` una vez integrado y validado en `dev`.
     - Prohibición estricta de `git push` sin confirmación explícita del usuario.
     - Orquestación escalonada (`Liviano`, `Estándar`, `Profundo`) con subagentes de solo lectura `analista` y `supervisor` ([orquestacion.md](file:///plugins/skills-personales/rules/orquestacion.md)).
     - Reglas transversales: diagramas de flujo ([diagramas-de-flujo.md](file:///plugins/skills-personales/rules/diagramas-de-flujo.md)), lectura completa de skills ([leer-skills-completas.md](file:///plugins/skills-personales/rules/leer-skills-completas.md)) e instrucciones de prueba paso a paso ([instrucciones-de-prueba.md](file:///plugins/skills-personales/rules/instrucciones-de-prueba.md)).

2. **Convenciones de Código y Calidad**:
   - Linters, formatters (Prettier, ESLint, Ruff, etc.).
   - Estructura de carpetas y responsabilidades de cada módulo.

3. **Dev Containers / Configuración de Entorno**:
   - Detección de `.devcontainer/` si aplica, para asegurar que el agente conozca el entorno de ejecución oficial.

4. **Limpieza y Centralización de MCP (GitHub MCP)**:
   - El plugin global `skills-personales` ya provee de forma centralizada el MCP oficial de GitHub (`@modelcontextprotocol/server-github`), por lo que cualquier configuración local en el repositorio es redundante y puede generar conflictos.
   - **Remoción de MCP local**:
     - Inspeccionar si existen archivos de configuración de MCP locales en el workspace (en la raíz, `.gemini/`, `.agents/`, `.agent/` o `.vscode/`).
     - Si contienen un servidor `github`, remover esa entrada del archivo. Si el archivo queda vacío (`{ "mcpServers": {} }`) o sólo contenía dicho servidor, eliminar el archivo redundante.
   - **Limpieza de `.gitignore`**:
     - Inspeccionar el `.gitignore` del proyecto. Si contiene reglas ignorando `mcp_config.json` (agregadas previamente para no versionar tokens o configuraciones locales de MCP), remover esas líneas para mantener el `.gitignore` limpio.

5. **Documentación de Dominio y Decisiones (`docs/` y `docs/glosario.md`)**:
   - Inspeccionar si existen el directorio `docs/` y el archivo `docs/glosario.md`.
   - Si no existen, proponer su inicialización con el formato estándar de glosario funcional (ver [glosario-y-decisiones.md](file:///plugins/skills-personales/rules/glosario-y-decisiones.md)).
   - Proponer la carpeta `docs/decisiones/` para el registro sistemático de decisiones de diseño difíciles de revertir.

---

## Flujo de Ejecución

1. **Auditoría del Workspace**:
   - Analizar stack tecnológico, scripts de test/build y linter/formateador.
   - Detectar configuraciones de MCP locales redundantes y revisar `.gitignore`.
   - Verificar la presencia de `docs/` y `docs/glosario.md`.
2. **Dry-Run Previo**:
   - Presentar al usuario el borrador propuesto de `AGENTS.md`.
   - Especificar qué archivos MCP locales se limpiarán o removerán.
   - Mostrar el diff de `.gitignore` si se van a remover exclusiones de MCP.
   - Indicar si se creará o actualizará `docs/glosario.md` y `docs/decisiones/`.
3. **Aplicación tras Confirmación**:
   - Generar o actualizar `AGENTS.md`.
   - Ejecutar la limpieza de MCP local y de `.gitignore`.
   - Crear `docs/glosario.md` con la plantilla base si no existía.
   - Informar al usuario que el repositorio quedó listo para operar con el ciclo `crear-issue` -> `actualizar-issue` -> `trabajar-issue` -> `cerrar-issue`.
