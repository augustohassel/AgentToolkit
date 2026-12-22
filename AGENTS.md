# Guía del Agente AI (AGENTS.md) - AgentToolkit

## Ficha del Repositorio

- **Versión del plugin**: 1.2.0
- **Objetivo**: Toolkit personal multiplataforma de Augusto Hassel —**skills**, **subagentes**, **reglas transversales** y **MCP de GitHub**— compatible con **Claude Code**, **OpenAI Codex**, **GitHub Copilot (CLI y VS Code)**, **Antigravity** y `npx skills`.
- **Stack**: Node.js (ESM), Markdown, Bash, PowerShell y GitHub Actions.
- **Rama base de desarrollo**: `dev`
- **Documentación**: [docs/README.md](docs/README.md) (glosario, decisiones de arquitectura y auditoría)

## Estructura y Fuente Única de Verdad

- `skills/<nombre>/`: Fuente única editable de las 6 skills multiplataforma autocontenidas (`crear-issue`, `actualizar-issue`, `trabajar-issue`, `cerrar-issue`, `configurar-repo`, `revisar-directrices`), con sus `references/` y `scripts/` locales.
- `agents/`: Fuente única editable de los subagentes de solo lectura (`analista.md`, `revisor-fresco.md`, `verificador-qa.md`, `supervisor.md` y `evaluador.md`), expuestos en `.claude-plugin/plugin.json` y ensamblados en el bundle de Antigravity.
- `rules/`: Fuente única editable de las reglas transversales del toolkit (`AGENTS.md`, `orquestacion.md`, `rondas-de-preguntas.md`, `diagramas-de-flujo.md`, `glosario-y-decisiones.md`, `instrucciones-de-prueba.md`, `leer-skills-completas.md`, `trabajo-sin-issue.md`).
- `.mcp.json`: Fuente única editable de la configuración del servidor MCP de GitHub (`@modelcontextprotocol/server-github`), referenciada por `.claude-plugin/plugin.json` y convertida a `mcp_config.json` en el build de Antigravity.
- `.claude-plugin/`: Manifiestos estándar (`plugin.json` y `marketplace.json`) que exponen `./skills`, `./agents` y `./.mcp.json` para instalación gestionada (`skills-personales@agent-toolkit`).
- `plugins/skills-personales/`: Adaptador mínimo exclusivo de Antigravity (`plugin.json`, `installed_version.json` y `skills/actualizar-toolkit/`). **No duplicar `skills/`, `agents/`, `rules/` ni `mcp_config.json` dentro de `plugins/skills-personales/`.**
- `scripts/`: Validación (`check-frontmatter.mjs`), versionado/evals (`version-plugin.mjs`), ensamblado del bundle de Antigravity (`build-antigravity-plugin.mjs`), enlaces locales de desarrollo (`link-skills.sh`) y actualización en Windows para Antigravity (`update-plugin.ps1`).
- `evals/`: Suite de evaluaciones de skills, reglas y subagentes (`evals/README.md` y `evals/<pieza>/casos.md`), ubicada fuera de los paths distribuibles del plugin.
- `docs/`: Índice de documentación ([docs/README.md](docs/README.md)), glosario funcional (`docs/glosario.md`) y decisiones de arquitectura (`docs/decisiones/`).

## Validación Local Obligatoria

Antes de dar por terminado cualquier cambio, ejecutar en la raíz del repositorio:

```bash
node scripts/check-frontmatter.mjs
node scripts/build-antigravity-plugin.mjs
node scripts/version-plugin.mjs --check-evals --base origin/dev
markdownlint "**/*.md" --ignore dist --ignore node_modules
shellcheck .devcontainer/post-create.sh scripts/link-skills.sh skills/cerrar-issue/scripts/limpiar-ramas.sh
```

> **Paridad e incremento de versiones SemVer (CI)**:
> - Al incrementar la versión, usar `node scripts/version-plugin.mjs --bump patch|minor|major` para sincronizar automáticamente `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`, `plugins/skills-personales/plugin.json` y `plugins/skills-personales/installed_version.json`.
> - El workflow [.github/workflows/ci.yml](.github/workflows/ci.yml) exige corridas nuevas en [evals/README.md](evals/README.md) ante cambios en skills, reglas o subagentes (PRs a `dev` y `master`), y exige incremento SemVer en PRs hacia `master` (`node scripts/version-plugin.mjs --check-version --base origin/master`).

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
   - Si el usuario pide explícitamente trabajar directo en `dev` sin issue, aplicar [trabajo-sin-issue.md](rules/trabajo-sin-issue.md).
4. **Glosario de Dominio y Decisiones de Arquitectura**:
   - Mantener actualizado [docs/glosario.md](docs/glosario.md) en el momento en que se aclaran o definen conceptos.
   - Documentar en [docs/decisiones/](docs/decisiones/README.md) toda elección arquitectónica difícil de revertir y surgida tras evaluar alternativas reales.
5. **Orquestación Escalonada y Reglas Transversales**:
   - Aplicar orquestación escalonada (`Liviano`, `Estándar`, `Profundo`) con subagentes de solo lectura y ventana de contexto fresca (`analista`, `revisor-fresco`, `verificador-qa` y `supervisor`) según [orquestacion.md](rules/orquestacion.md).
   - Leer cada `SKILL.md` y sus referencias de principio a fin antes de ejecutar ([leer-skills-completas.md](rules/leer-skills-completas.md)).
   - Incluir diagramas `mermaid` (`flowchart`) al bajar requerimientos con flujo o decisiones ([diagramas-de-flujo.md](rules/diagramas-de-flujo.md)) y entregar instrucciones de prueba paso a paso ([instrucciones-de-prueba.md](rules/instrucciones-de-prueba.md)).
