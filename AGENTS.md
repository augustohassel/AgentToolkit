# Guía del Agente AI (AGENTS.md) - AgentToolkit

Este repositorio alberga skills multiplataforma, manifiestos de plugins, reglas y tooling para agentes de IA de Augusto Hassel compatibles con **Claude Code**, **OpenAI Codex**, **GitHub Copilot (CLI y VS Code)**, **Antigravity** y `npx skills`.

## Estructura y Fuente Única de Verdad

- `skills/<nombre>/`: Fuente única editable de las 5 skills multiplataforma autocontenidas (`crear-issue`, `actualizar-issue`, `trabajar-issue`, `cerrar-issue`, `configurar-repo`), con sus `references/` y `scripts/` locales. **No duplicar estas skills dentro de `plugins/skills-personales/skills/`.**
- `.claude-plugin/`: Manifiestos estándar (`plugin.json` y `marketplace.json`) para instalación gestionada en Claude Code, Codex y GitHub Copilot (`skills-personales@agent-toolkit`).
- `plugins/skills-personales/`: Capa complementaria de Antigravity (`plugin.json`, `installed_version.json`, `mcp_config.json`, `rules/`, `agents/` y la skill exclusiva `skills/actualizar-toolkit/`).
- `scripts/`: Validación (`check-frontmatter.mjs`), ensamblado del bundle de Antigravity (`build-antigravity-plugin.mjs`), enlaces locales de desarrollo (`link-skills.sh`) y actualización en Windows para Antigravity (`update-plugin.ps1`).
- `docs/`: Glosario funcional (`docs/glosario.md`) y decisiones de arquitectura (`docs/decisiones/`).

## Validación Local Obligatoria

Antes de dar por terminado cualquier cambio, ejecutar en la raíz del repositorio:

```bash
node scripts/check-frontmatter.mjs
node scripts/build-antigravity-plugin.mjs
markdownlint "**/*.md" --ignore dist --ignore node_modules
shellcheck .devcontainer/post-create.sh scripts/link-skills.sh skills/cerrar-issue/scripts/limpiar-ramas.sh
```

> **Paridad de versiones SemVer**: Al incrementar la versión, mantener sincronizado el mismo valor en `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`, `plugins/skills-personales/plugin.json` y `plugins/skills-personales/installed_version.json`.

## Principios Fundamentales

1. **Agnóstico, Multiplataforma y Autocontenido**:
   - Las skills en `skills/` deben funcionar en cualquier repositorio estándar de GitHub y en cualquier cliente compatible sin depender de infraestructura propietaria corporativa ni de enlaces fuera de su carpeta (`../../rules/...`, `file:///...`) ni de symlinks internos.
2. **Seguridad y Control de Cambios**:
   - NUNCA ejecutar escrituras remotas destructivas o `git push` sin confirmación previa del usuario.
   - En skills de creación o modificación (como `crear-issue` o `actualizar-issue`), presentar siempre un **dry-run** con el plan exacto antes de aplicar la acción.
   - Nunca incluir credenciales, secretos, API keys ni tokens en código, issues o commits.
3. **Flujo de Trabajo y Ramas Git**:
   - Cada tarea o funcionalidad se gestiona mediante un issue en GitHub con identificador `<n>`.
   - La rama de trabajo se denomina obligatoriamente `issue/<n>` (ejemplo: `issue/37`).
   - La rama `issue/<n>` se crea **siempre a partir de `dev`** (previa sincronización con `git pull origin dev`), nunca desde `master` ni de otras ramas.
   - Los Pull Requests de tareas se dirigen siempre hacia `dev`. Una vez mergeado el PR en `dev`, se elimina la rama `issue/<n>`.
   - La promoción a producción se realiza mediante Pull Request desde `dev` hacia `master`.
   - Si el usuario pide explícitamente trabajar directo en `dev` sin issue, aplicar [trabajo-sin-issue.md](plugins/skills-personales/rules/trabajo-sin-issue.md).
4. **Glosario de Dominio y Decisiones de Arquitectura**:
   - Mantener actualizado [docs/glosario.md](docs/glosario.md) en el momento en que se aclaran o definen conceptos.
   - Documentar en [docs/decisiones/](docs/decisiones/README.md) toda elección arquitectónica difícil de revertir y surgida tras evaluar alternativas reales.
5. **Orquestación Escalonada y Reglas Transversales**:
   - Aplicar orquestación escalonada (`Liviano`, `Estándar`, `Profundo`) con subagentes de solo lectura y ventana de contexto fresca (`analista` y `supervisor`) según [orquestacion.md](plugins/skills-personales/rules/orquestacion.md).
   - Leer cada `SKILL.md` y sus referencias de principio a fin antes de ejecutar ([leer-skills-completas.md](plugins/skills-personales/rules/leer-skills-completas.md)).
   - Incluir diagramas `mermaid` (`flowchart`) al bajar requerimientos con flujo o decisiones ([diagramas-de-flujo.md](plugins/skills-personales/rules/diagramas-de-flujo.md)) y entregar instrucciones de prueba paso a paso ([instrucciones-de-prueba.md](plugins/skills-personales/rules/instrucciones-de-prueba.md)).
