---
name: configurar-repo
description: 'Audita, inicializa o actualiza incrementalmente un repositorio para trabajar con agentes de IA (AGENTS.md con Versión del plugin, .gitattributes, docs/README.md, glosario, copias locales de skills y recorrido en frío opcional).'
argument-hint: 'Ruta o contexto del repositorio; opcional: "revisión" o "recorrido en frío"'
---

# Configurar Repositorio para Agentes de IA

Esta skill inspecciona la estructura de un proyecto y genera o actualiza de forma incremental la configuración clave que los agentes de IA necesitan para operar en cualquier cliente (Claude Code, Codex, GitHub Copilot, Antigravity u otros). **No se crea, modifica ni elimina ningún archivo hasta presentar el dry-run y recibir confirmación explícita del usuario.**

---

## Modos de Operación

Antes de proponer cambios, detectar el estado del repositorio leyendo `AGENTS.md` (línea `- **Versión del plugin**: <semver>`) y comparándola con la versión instalada según [references/actualizaciones.md](references/actualizaciones.md):

1. **Modo Inicial** (sin `AGENTS.md` o sin `Versión del plugin` registrada):
   - Ejecuta la auditoría completa del repositorio, la auditoría base ([references/base-ia.md](references/base-ia.md)) y propone la configuración inicial incluyendo `- **Versión del plugin**: <instalada>` en `AGENTS.md`.
2. **Modo Actualización** (`registrada < instalada`):
   - Recorre **únicamente** las entradas pendientes (`> registrada` y `<= instalada`) en [references/actualizaciones.md](references/actualizaciones.md).
   - Presenta un dry-run incremental con formato **`antes -> después`** y la actualización de `- **Versión del plugin**: <instalada>` en `AGENTS.md`.
3. **Modo Al día** (`registrada == instalada`, sin pedido de revisión):
   - Informa que el repositorio ya está al día con la versión instalada del plugin y no propone escrituras innecesarias (salvo que el usuario pida explícitamente una revisión o un recorrido en frío).
4. **Modo Revisión** (`registrada == instalada` + pedido explícito de revisión completa):
   - Re-audita el repositorio completo contra [references/base-ia.md](references/base-ia.md), `AGENTS.md`, MCP y `docs/`, proponiendo solo correcciones concretas en el dry-run.
5. **Caso de Falla — Versión Registrada Mayor a la Instalada (`registrada > instalada`)**:
   - **Detenerse inmediatamente sin crear, sobrescribir ni borrar ningún archivo.**
   - Informar ambas versiones detectadas y sugerir actualizar primero el toolkit según el cliente en uso:
     - **Antigravity**: ejecutar la skill `actualizar-toolkit`.
     - **Claude Code / GitHub Copilot**: actualizar el plugin desde el marketplace (`skills-personales@agent-toolkit`).
     - **`npx skills`**: reinstalar con `npx skills@latest add augustohassel/AgentToolkit`.

> **Recorrido en frío (opcional)**: Solo si el usuario lo solicita explícitamente en su pedido (ej. *"recorrido en frío"*), ejecutar la auditoría de onboarding de [references/base-ia.md](references/base-ia.md#5-recorrido-en-frío-opcional--solo-a-pedido-explícito) **una sola vez** y sumar al dry-run únicamente las mejoras que el usuario elija incorporar. **Nunca activarlo por defecto.**

---

## Qué Genera / Audita

1. **`AGENTS.md` y Ficha del Repositorio**:
   - Ficha sintética con `- **Versión del plugin**: <semver>`, objetivo, stack verificado, rama base (`dev`) y enlace a `docs/README.md` (ver plantilla en [references/plantilla-agents.md](references/plantilla-agents.md)).
   - Principios no negociables (privacidad, restricciones arquitectónicas, alcance), comandos reales de desarrollo, test, lint y build.
   - Reglas portables de control de versiones, orquestación escalonada (`Liviano`, `Estándar`, `Profundo`) y prácticas transversales, **sin insertar enlaces rotos ni URIs locales (`file:///...`) dependientes de un único cliente**.

2. **Auditoría de Base para IA ([references/base-ia.md](references/base-ia.md))**:
   - **`.gitattributes`**: verificar `* text=auto eol=lf` y advertir si hay archivos ya commiteados con CRLF (`git ls-files --eol`) que requieran `git add --renormalize .`.
   - **Índice `docs/README.md` y `docs/glosario.md`**: comprobar que `docs/README.md` exista y esté enlazado desde `README.md`, y que `docs/glosario.md` respete el formato estándar ([references/glosario-y-decisiones.md](references/glosario-y-decisiones.md)) sin detalles efímeros de implementación.
   - **Copias locales obsoletas de skills del plugin**: detectar duplicados de skills de `skills-personales` en `.github/skills/`, `.agents/skills/`, `.claude/skills/`, `.gemini/skills/` o `.agent/skills/` que eclipsen al plugin global y proponer su borrado en el dry-run (sin tocar la carpeta raíz `skills/` si el repo es `AgentToolkit` ni skills propias del proyecto).

3. **Convenciones de Código, Directrices Modulares, Calidad y Entorno**:
   - Linters, formatters (Prettier, ESLint, Ruff, `markdownlint`, `shellcheck`, etc.) y estructura de carpetas.
   - **Directrices de desarrollo modulares (`.github/instructions/*.instructions.md`)**: verificar si el repositorio cuenta con archivos de directrices por stack con frontmatter `description` y `applyTo`. Si no existen aún, informarlo en el dry-run y recomendar ejecutar la skill `revisar-directrices` para relevar las 6 dimensiones y alimentar los `Criterios de simplificación` del `supervisor`.
   - Detección de `.devcontainer/` si aplica, para asegurar que el agente conozca el entorno de ejecución oficial.

4. **Auditoría Segura de MCP de GitHub (Multiplataforma)**:
   - **Guarda de seguridad obligatoria**: No asumir que el usuario ejecuta Antigravity con un plugin global de MCP. En clientes como GitHub Copilot, Codex o Claude Code, la configuración local de MCP en el repositorio puede ser la única vía activa para acceder a GitHub.
   - Antes de proponer la remoción o limpieza de cualquier configuración local de MCP de GitHub (en la raíz, `.gemini/`, `.agents/`, `.agent/`, `.vscode/` o `.mcp.json`), **verificar previamente** si el entorno dispone de:
     1. Un servidor MCP de GitHub global activo y operativo, **o bien**
     2. La CLI `gh` instalada y autenticada (`gh auth status`).
   - **Si NO existe MCP global ni `gh` autenticado** (o si no se puede confirmar fehacientemente): **conservar intactas las configuraciones locales de MCP y `.gitignore`**, advertir al usuario y no proponer su eliminación automática.
   - **Si se confirma redundancia real**: mostrar exactamente qué archivos MCP locales o líneas de `.gitignore` se modificarían y solicitar confirmación explícita en el dry-run antes de tocarlos.

5. **Documentación de Dominio y Decisiones (`docs/` y `docs/decisiones/`)**:
   - Inspeccionar si existen `docs/`, `docs/README.md`, `docs/glosario.md` y `docs/decisiones/`.
   - Si no existen, proponer su inicialización respetando [references/glosario-y-decisiones.md](references/glosario-y-decisiones.md).

---

## Flujo de Ejecución

1. **Detección de Modo y Auditoría del Workspace**:
   - Leer `AGENTS.md` (si existe) para extraer `Versión del plugin` y compararla con la versión instalada según [references/actualizaciones.md](references/actualizaciones.md).
   - Si `registrada > instalada`, aplicar la guarda de **Caso de Falla** y detenerse sin proponer escrituras.
   - Si `registrada == instalada` y no se pidió revisión ni recorrido en frío, informar **Modo Al día** y finalizar sin modificar archivos.
   - En **Modo Inicial** o **Modo Revisión**: auditar stack, scripts, `.gitattributes`, `.github/instructions/*.instructions.md`, `docs/README.md`, `docs/glosario.md`, `docs/decisiones/`, copias locales obsoletas de skills y MCP global / `gh` CLI.
   - En **Modo Actualización**: revisar únicamente las entradas pendientes en [references/actualizaciones.md](references/actualizaciones.md) desde la versión registrada hasta la instalada.
   - Si el usuario pidió explícitamente **recorrido en frío**, ejecutarlo **una sola vez** y sumar las mejoras elegidas.
2. **Dry-Run Previo (Obligatorio antes de escribir)**:
   - Indicar explícitamente el **modo activo** (`Inicial`, `Actualización`, `Revisión` o `Al día`) y las versiones comparadas (`registrada` vs `instalada`).
   - Presentar el resumen de cambios propuestos:
     - En **Modo Actualización**: tabla o lista **`antes -> después`** por cada novedad pendiente y actualización de `Versión del plugin`.
     - En **Modo Inicial / Revisión**: borrador de `AGENTS.md`, propuesta de `.gitattributes` (con advertencia de `--renormalize` si aplica), `docs/README.md`, `docs/glosario.md`, `docs/decisiones/`, resultado de la verificación de MCP global / `gh` CLI y, si existen, rutas exactas de copias locales obsoletas de skills a borrar.
   - Pedir confirmación explícita antes de crear, modificar o eliminar cualquier archivo.
3. **Aplicación tras Confirmación**:
   - Aplicar únicamente los cambios aprobados por el usuario.
   - Actualizar o registrar `- **Versión del plugin**: <instalada>` en `AGENTS.md`.
   - Informar qué quedó aplicado y recordar que el repositorio está listo para operar con el ciclo `crear-issue` -> `actualizar-issue` -> `trabajar-issue` -> `cerrar-issue`.
