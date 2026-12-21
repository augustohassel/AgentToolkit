---
name: configurar-repo
description: 'Audita un repositorio y genera las configuraciones necesarias para trabajar eficientemente con agentes de IA (AGENTS.md, convenciones y tooling).'
argument-hint: 'Ruta o contexto del repositorio a configurar'
---

# Configurar Repositorio para Agentes de IA

Esta skill inspecciona la estructura de un proyecto y genera la documentación clave que los agentes de IA necesitan para trabajar de forma precisa y autónoma en cualquier cliente (Claude Code, Codex, GitHub Copilot, Antigravity u otros).

## Qué Genera / Audita

1. **`AGENTS.md`**:
   - Propósito y visión del proyecto.
   - Principios no negociables (ej: privacidad, restricciones arquitectónicas, alcance).
   - Stack tecnológico detallado y estructura de carpetas.
   - Comandos habituales de desarrollo, test, lint y build.
   - Reglas portables de control de versiones, orquestación escalonada (`Liviano`, `Estándar`, `Profundo`) y prácticas transversales (ver plantilla en [references/plantilla-agents.md](references/plantilla-agents.md)), **sin insertar enlaces rotos ni URIs locales (`file:///...`) dependientes de un único cliente**.

2. **Convenciones de Código y Calidad**:
   - Linters, formatters (Prettier, ESLint, Ruff, `markdownlint`, `shellcheck`, etc.).
   - Estructura de carpetas y responsabilidades de cada módulo.

3. **Dev Containers / Configuración de Entorno**:
   - Detección de `.devcontainer/` si aplica, para asegurar que el agente conozca el entorno de ejecución oficial.

4. **Auditoría Segura de MCP de GitHub (Multiplataforma)**:
   - **Guarda de seguridad obligatoria**: No asumir que el usuario ejecuta Antigravity con un plugin global de MCP. En clientes como GitHub Copilot, Codex o Claude Code, la configuración local de MCP en el repositorio puede ser la única vía activa para acceder a GitHub.
   - Antes de proponer la remoción o limpieza de cualquier configuración local de MCP de GitHub (en la raíz, `.gemini/`, `.agents/`, `.agent/`, `.vscode/` o `.mcp.json`), **verificar previamente** si el entorno dispone de:
     1. Un servidor MCP de GitHub global activo y operativo, **o bien**
     2. La CLI `gh` instalada y autenticada (`gh auth status`).
   - **Si NO existe MCP global ni `gh` autenticado** (o si no se puede confirmar fehacientemente): **conservar intactas las configuraciones locales de MCP y `.gitignore`**, advertir al usuario y no proponer su eliminación automática.
   - **Si se confirma redundancia real**: mostrar exactamente qué archivos MCP locales o líneas de `.gitignore` se modificarían y solicitar confirmación explícita en el dry-run antes de tocarlos.

5. **Documentación de Dominio y Decisiones (`docs/` y `docs/glosario.md`)**:
   - Inspeccionar si existen el directorio `docs/` y el archivo `docs/glosario.md`.
   - Si no existen, proponer su inicialización con el formato estándar de glosario funcional (ver [references/glosario-y-decisiones.md](references/glosario-y-decisiones.md)).
   - Proponer la carpeta `docs/decisiones/` para el registro sistemático de decisiones de diseño difíciles de revertir.

---

## Flujo de Ejecución

1. **Auditoría del Workspace**:
   - Analizar stack tecnológico, scripts de test/build y linter/formateador.
   - Inspeccionar configuraciones locales de MCP y verificar si existe MCP de GitHub global o `gh` CLI autenticado antes de evaluar cualquier limpieza.
   - Verificar la presencia de `docs/`, `docs/glosario.md` y `docs/decisiones/`.
2. **Dry-Run Previo**:
   - Presentar al usuario el borrador propuesto de `AGENTS.md`.
   - Indicar el resultado de la verificación de MCP global / `gh` CLI y, únicamente si aplica y fue verificado, qué archivos MCP locales o líneas de `.gitignore` se proponen limpiar.
   - Indicar si se creará o actualizará `docs/glosario.md` y `docs/decisiones/`.
3. **Aplicación tras Confirmación**:
   - Generar o actualizar `AGENTS.md`.
   - Aplicar solo las limpiezas explícitamente aprobadas por el usuario.
   - Crear `docs/glosario.md` y `docs/decisiones/README.md` si fueron aprobados y no existían.
   - Informar al usuario que el repositorio quedó listo para operar con el ciclo `crear-issue` -> `actualizar-issue` -> `trabajar-issue` -> `cerrar-issue`.
