# 0002: Adopción de Dev Container para Estandarización de Entorno, Validación Local y Servidores MCP

- **Fecha**: 2026-10-28 (actualizado 2026-12-21 tras la arquitectura multiplataforma y 2026-12-30 para apertura directa en Antigravity IDE)
- **Estado**: Aceptada

## Contexto y Problema
El desarrollo y mantenimiento de AgentToolkit involucra scripts en Bash y PowerShell Core, especificaciones de plugins y skills en Markdown/JSON/YAML, y servidores MCP basados en Node.js (como `@modelcontextprotocol/server-github`). Los colaboradores y agentes pueden operar en sistemas operativos heterogéneos (Windows, macOS, Linux o entornos basados en navegador como GitHub Codespaces), lo que introduce fricciones conocidas:
1. Variaciones de intérpretes y finales de línea (CRLF vs LF) que provocan errores de ejecución en scripts Bash (`bad interpreter`).
2. Dependencias locales dispersas para validación de código y documentación (ausencia de linters como `shellcheck` y `markdownlint-cli`).
3. Dificultad para reproducir y depurar servidores MCP sin alterar la configuración del host.

## Alternativas Evaluadas
1. **Desarrollo local sin contenedorización (status quo)**:
   - *Ventajas*: Cero sobrecarga de virtualización o Docker en la máquina local.
   - *Desventajas*: Fricción constante de dependencias y caminos de instalación dispares entre plataformas; riesgo de incompatibilidad de scripts ejecutados por agentes en distintos hosts.
2. **Dockerfile custom y scripts ad-hoc de Docker Compose**:
   - *Ventajas*: Control total sobre la imagen construida.
   - *Desventajas*: Alto costo de mantenimiento de imágenes base, carece de integración nativa con el estándar de Dev Containers de VS Code y GitHub Codespaces.
3. **Adopción de la especificación oficial de Dev Container (`.devcontainer/devcontainer.json`) con Features oficiales y script de aprovisionamiento secundario**:
   - *Ventajas*: Compatible de forma nativa con VS Code (Remote - Containers) y GitHub Codespaces; modular mediante Features comunitarias mantenidas (`node:1`, `powershell:1`, `github-cli:1`); aprovisionamiento secundario idempotente (`post-create.sh`); y propagación segura de credenciales (`GITHUB_PERSONAL_ACCESS_TOKEN`) sin versionarlas en el repositorio.
   - *Desventajas*: Requiere que el entorno host cuente con soporte Docker/WSL2 para su ejecución en local.

## Decisión Adoptada

Se adopta la **Alternativa 3** (extendida para apertura directa en **Antigravity IDE** de escritorio desde Windows):

- Se define `.devcontainer/devcontainer.json` basado en la imagen oficial `mcr.microsoft.com/devcontainers/base:ubuntu-24.04`, configurando `remoteUser: "vscode"` y Features para Node.js (`node:1`), PowerShell 7 (`powershell:1`) y GitHub CLI (`github-cli:1`). No se agrega soporte `/browser` (Chrome headless ni Dockerfile custom) ni publicación de puertos en loopback porque `AgentToolkit` no ejecuta servidor web.
- Se elimina la extensión `"google.google-antigravity"` y se incorporan los lanzadores de Windows `abrir-devcontainer.cmd` y `scripts/windows/Open-DevContainer.ps1` (con `@devcontainers/cli` `0.92.0`, más `scripts/windows/Install-DevContainerLauncher.ps1` para instalarlos opcionalmente de forma centralizada en `%LOCALAPPDATA%\AgentToolkit\devcontainer\`) para abrir el contenedor directamente en Antigravity IDE por Container ID, esperando el servidor remoto sin `ETXTBSY`, aplicando preferencias seguras de formato (`editor.formatOnSave`, `editor.defaultFormatter`, `files.eol`, `files.insertFinalNewline`, `files.trimTrailingWhitespace`) e instalando las extensiones faltantes de `customizations.vscode.extensions` (tolerando el error de telemetría `reading 'fireEvent'`). Tanto `abrir-devcontainer.cmd` como la resolución de `@devcontainers/cli` dan prioridad a la copia local del repositorio y caen a la instalación central, preservando la independencia total de cada proyecto y Dev Container.
- Se propaga `GITHUB_PERSONAL_ACCESS_TOKEN` tanto en `containerEnv` como en `remoteEnv` mapeando `${localEnv:GITHUB_PERSONAL_ACCESS_TOKEN}` para habilitar el servidor MCP `@modelcontextprotocol/server-github` de forma segura.
- Se implementa `.devcontainer/post-create.sh` como script de arranque idempotente y no bloqueante que normaliza scripts `*.sh`, registra `git safe.directory` para el workspace sin duplicar entradas, instala `shellcheck` y `markdownlint-cli`, y ensambla el bundle local completo de Antigravity en `~/.gemini/config/plugins/skills-personales` mediante `node scripts/build-antigravity-plugin.mjs` (sin volumen compartido `antigravity-plugins`, para evitar conflictos de permisos `root`/`vscode` y contaminación cruzada con otros repositorios).
- Se refuerza la normalización de finales de línea mediante `.gitattributes` (`*.sh text eol=lf`, `*.ps1 text eol=crlf`, `*.cmd text eol=crlf`) y settings de workspace (`files.eol: "\n"`).

## Consecuencias y Trade-offs

- **Positivas**: Entorno de desarrollo idéntico y reproducible en cualquier plataforma; apertura directa en Antigravity IDE desde Windows sin depender de VS Code; validación local inmediata de linters y scripts; soporte nativo para ejecución de servidores MCP y GitHub Codespaces; aislamiento del plugin en desarrollo respecto de instalaciones externas.
- **Compromisos aceptados**: Quienes abran el Dev Container desde Windows en Antigravity IDE requieren Docker Desktop, PowerShell 7 y preparar `@devcontainers/cli` `0.92.0` en `local/`. Quienes sigan desarrollando directamente en el host o usando VS Code / Codespaces mantienen compatibilidad sin verse forzados a usar el lanzador.
