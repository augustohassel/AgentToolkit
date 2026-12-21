# 0003: Arquitectura Multiplataforma de Skills con Fuente Única Editable y Ensamblado para Antigravity

- **Fecha**: 2026-12-21
- **Estado**: Aceptada

## Contexto y Problema

Hasta la versión `0.5.4`, `AgentToolkit` organizaba todas sus skills exclusivamente dentro de `plugins/skills-personales/skills/`, referenciaba reglas externas mediante URIs locales (`file:///plugins/skills-personales/rules/...`) o rutas relativas que escapaban de cada skill (`../../rules/...`), y acoplaba la delegación de subagentes a primitivas específicas de Antigravity.

Esta estructura impedía:
1. Instalar el catálogo de forma nativa en **Claude Code**, **OpenAI Codex** y **GitHub Copilot (CLI y VS Code)** mediante `.claude-plugin/plugin.json` y `.claude-plugin/marketplace.json`.
2. Consumir skills individuales mediante `npx skills@latest add augustohassel/AgentToolkit --skill=<nombre>` sin dejar enlaces rotos ni dependencias huérfanas.
3. Evitar symlinks internos que clientes como Codex descartan al copiar un plugin.

Al mismo tiempo, **Antigravity** continúa aprovechando su bundle completo (`skills-personales.zip`) que suma reglas always-on (`rules/`), definiciones de subagentes (`agents/`), configuración MCP (`mcp_config.json`) y la skill de autoactualización (`actualizar-toolkit`).

## Alternativas Evaluadas

1. **Mantener las skills dentro de `plugins/skills-personales/skills/` y crear symlinks en `skills/`**:
   - *Ventajas*: Mínimo cambio sobre la carpeta histórica de Antigravity.
   - *Desventajas*: Clientes como OpenAI Codex ignoran o descartan symlinks internos al copiar el plugin; Windows presenta fricción con symlinks Git; sigue exponiendo una estructura pensada solo para un cliente.
2. **Duplicar las 5 skills editables en `skills/` y en `plugins/skills-personales/skills/`**:
   - *Ventajas*: Ningún paso de build adicional para Antigravity.
   - *Desventajas*: Doble fuente de verdad; alto riesgo de divergencia silenciosa entre clientes en cada cambio futuro.
3. **Fuente única editable en `skills/` + `.claude-plugin/` + `references/` autocontenidas por skill + ensamblado en build para Antigravity**:
   - *Ventajas*: Una única fuente de verdad para las 5 skills multiplataforma con archivos reales (cero symlinks internos), descubrimiento automático por `npx skills` y `.claude-plugin/`, instalación aislada garantizada mediante `references/` locales por skill, y empaquetado automatizado y reproducible del bundle de Antigravity mediante `scripts/build-antigravity-plugin.mjs`.
   - *Desventajas*: Requiere ejecutar el script de ensamblado para actualizar el bundle local de Antigravity (automatizado en `.devcontainer/post-create.sh` y en CI) y mantener sincronizadas las referencias locales con la capa de reglas de Antigravity.

## Decisión Adoptada

Se adopta la **Alternativa 3** (tomando como referencia el patrón multiplataforma de `mattpocock/skills`):

1. **Fuente única editable en `skills/`**: Las 5 skills multiplataforma (`crear-issue`, `actualizar-issue`, `trabajar-issue`, `cerrar-issue`, `configurar-repo`) residen en la raíz bajo `skills/<nombre>/SKILL.md` como archivos reales.
2. **Autocontención estricta por skill**: Cada skill empaqueta sus guías necesarias en `skills/<nombre>/references/` y sus scripts en `skills/<nombre>/scripts/`, sin enlaces que salgan de su propia carpeta ni referencias exclusivas a herramientas de un cliente.
3. **Manifiestos estándar en `.claude-plugin/`**: Se crean `.claude-plugin/plugin.json` y `.claude-plugin/marketplace.json` (`skills-personales@agent-toolkit`, versión sincronizada SemVer `1.0.0`) apuntando a `./skills` con archivos reales.
4. **Limpieza del catálogo**: Se elimina la skill redundante `actualizar-skill` (su flujo de reporte se cubre directamente con `crear-issue` indicando `augustohassel/AgentToolkit`) y se mantiene `actualizar-toolkit` exclusivamente en `plugins/skills-personales/skills/actualizar-toolkit/` para el bundle de Antigravity.
5. **Ensamblado y validación automatizados**:
   - `scripts/check-frontmatter.mjs` valida frontmatter YAML estricto, ausencia de enlaces `file:///` o rutas que escapen de cada skill, ausencia de symlinks internos y paridad exacta de versión SemVer entre `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`, `plugins/skills-personales/plugin.json` y `plugins/skills-personales/installed_version.json`.
   - `scripts/build-antigravity-plugin.mjs` ensambla el bundle completo de Antigravity en `dist/antigravity/skills-personales/` (y `skills-personales.zip` con `--zip`) combinando archivos reales desde `skills/` y `plugins/skills-personales/`.

## Consecuencias y Trade-offs

- **Positivas**: Compatibilidad nativa y limpia en Claude Code, OpenAI Codex, GitHub Copilot, Antigravity y `npx skills`; soporte verificado para instalación aislada de una sola skill; validación automática en CI antes de publicar releases.
- **Compromisos aceptados**: Al modificar reglas compartidas se debe revisar si corresponde actualizar la referencia concisa equivalente dentro de `skills/*/references/`; en desarrollo local con Antigravity se ejecuta `node scripts/build-antigravity-plugin.mjs` (o se reconstruye en el Dev Container) en lugar de enlazar directamente `plugins/` crudo.
