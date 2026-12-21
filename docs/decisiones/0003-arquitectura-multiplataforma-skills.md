# 0003: Arquitectura Multiplataforma del Toolkit con Fuente Única en Raíz y Ensamblado para Antigravity

- **Fecha**: 2026-12-21
- **Estado**: Aceptada

## Contexto y Problema

Hasta la versión `0.5.4`, `AgentToolkit` organizaba todos sus activos exclusivamente dentro de `plugins/skills-personales/`, referenciaba reglas externas mediante URIs locales (`file:///plugins/skills-personales/rules/...`) o rutas relativas que escapaban de cada skill (`../../rules/...`), y acoplaba la delegación de subagentes a primitivas específicas de Antigravity.

Esta estructura impedía:
1. Instalar el toolkit completo (skills, subagentes `analista` y `supervisor`, reglas transversales y servidor MCP de GitHub) de forma limpia y nativa en **Claude Code**, **OpenAI Codex** y **GitHub Copilot (CLI y VS Code)** mediante `.claude-plugin/plugin.json` y `.claude-plugin/marketplace.json`.
2. Consumir skills individuales mediante `npx skills@latest add augustohassel/AgentToolkit --skill=<nombre>` sin dejar enlaces rotos ni dependencias huérfanas.
3. Evitar symlinks internos que clientes como Codex descartan al copiar un plugin.

Al mismo tiempo, **Antigravity** continúa consumiendo su bundle completo (`skills-personales.zip`) que suma sus metadatos propios (`plugin.json` con `displayName` y `suggestedPrompts`, `installed_version.json`), `mcp_config.json` con `$schema` y la skill exclusiva de autoactualización (`actualizar-toolkit`).

## Alternativas Evaluadas

1. **Mantener skills, agentes, reglas y MCP dentro de `plugins/skills-personales/` y crear symlinks en raíz**:
   - *Ventajas*: Mínimo cambio sobre la carpeta histórica de Antigravity.
   - *Desventajas*: Clientes como OpenAI Codex ignoran o descartan symlinks internos al copiar el plugin; Windows presenta fricción con symlinks Git; sigue subordinando el toolkit entero a la carpeta de un solo cliente.
2. **Promover solo `skills/` a la raíz y dejar `agents/`, `rules/` y `mcp_config.json` dentro de `plugins/skills-personales/`**:
   - *Ventajas*: Resuelve el descubrimiento de `npx skills` con cambios acotados.
   - *Desventajas*: Deja fuera de `.claude-plugin/plugin.json` a los subagentes (`analista`, `supervisor`) y al servidor MCP de GitHub, obligando a reconfigurar manualmente componentes esenciales del toolkit en Claude Code, Copilot y Codex.
3. **Fuente única editable de todo el toolkit en raíz (`skills/`, `agents/`, `rules/`, `.mcp.json`) + `.claude-plugin/` + adaptador mínimo de Antigravity ensamblado en build**:
   - *Ventajas*: Todo el toolkit vive en la raíz como fuente única editable con archivos reales (cero symlinks internos); `.claude-plugin/plugin.json` expone nativamente `./skills`, `./agents` y `./.mcp.json`; cada skill en `skills/` sigue siendo 100% autocontenida vía `references/` locales para instalaciones aisladas (`--skill=<nombre>`); `plugins/skills-personales/` queda reducido a los 3 archivos exclusivos de Antigravity y `scripts/build-antigravity-plugin.mjs` ensambla el bundle completo de forma reproducible.
   - *Desventajas*: Requiere ejecutar el script de ensamblado para refrescar el bundle local de Antigravity (automatizado en `.devcontainer/post-create.sh` y en CI) y documentar la configuración específica de `~/.codex/config.toml` y `~/.codex/AGENTS.md` para Codex.

## Decisión Adoptada

Se adopta la **Alternativa 3** (tomando como referencia el patrón multiplataforma de `mattpocock/skills` y extendiéndolo al toolkit completo):

1. **Fuente única editable en la raíz**:
   - `skills/`: las 5 skills multiplataforma autocontenidas (`crear-issue`, `actualizar-issue`, `trabajar-issue`, `cerrar-issue`, `configurar-repo`) con `references/` y `scripts/` locales.
   - `agents/`: perfiles de solo lectura (`analista.md` y `supervisor.md`).
   - `rules/`: reglas transversales del toolkit (`AGENTS.md`, `orquestacion.md`, `rondas-de-preguntas.md`, `diagramas-de-flujo.md`, `glosario-y-decisiones.md`, `instrucciones-de-prueba.md`, `leer-skills-completas.md`, `trabajo-sin-issue.md`; se consolida el antiguo `calidad-y-git.md` dentro de `rules/AGENTS.md`).
   - `.mcp.json`: configuración única del servidor MCP de GitHub (`@modelcontextprotocol/server-github`).
2. **Manifiestos estándar en `.claude-plugin/`**: `.claude-plugin/plugin.json` y `.claude-plugin/marketplace.json` (`skills-personales@agent-toolkit`, versión sincronizada SemVer `1.0.0`) declarando `./skills`, `./agents` y `./.mcp.json` con archivos reales.
3. **Adaptador mínimo exclusivo de Antigravity**: `plugins/skills-personales/` conserva únicamente `plugin.json`, `installed_version.json` y `skills/actualizar-toolkit/SKILL.md`. Se elimina `actualizar-skill` (cubierta por `crear-issue` apuntando a `augustohassel/AgentToolkit`).
4. **Validación y ensamblado automatizados**:
   - `scripts/check-frontmatter.mjs` valida frontmatter YAML estricto, autocontención de `skills/`, integridad de `agents/`, `rules/` y `.mcp.json`, ausencia de duplicados editables en `plugins/skills-personales/`, ausencia de symlinks internos y paridad SemVer entre todos los manifiestos.
   - `scripts/build-antigravity-plugin.mjs` ensambla `dist/antigravity/skills-personales/` (y `skills-personales.zip` con `--zip`) combinando `skills/`, `agents/`, `rules/`, `.mcp.json` (convertido a `mcp_config.json`) y el adaptador exclusivo de `plugins/skills-personales/`.
   - `scripts/link-skills.sh` facilita el enlace local de skills, agentes y reglas en `~/.claude/`, `~/.copilot/`, `~/.codex/` y `~/.agents/`.

## Consecuencias y Trade-offs

- **Positivas**: El toolkit entero (`skills` + `agents` + `rules` + MCP de GitHub) es de primera clase y multiplataforma; compatibilidad nativa en Claude Code, GitHub Copilot, OpenAI Codex, Antigravity y `npx skills`; instalación aislada garantizada; cero duplicados editables en Git.
- **Compromisos aceptados**: Al modificar reglas en `rules/` se debe evaluar si corresponde refrescar la referencia concisa equivalente dentro de `skills/*/references/`; en desarrollo local con Antigravity se ejecuta `node scripts/build-antigravity-plugin.mjs` (automatizado en el Dev Container) en lugar de montar `plugins/` crudo.
