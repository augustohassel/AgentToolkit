# AgentToolkit

Conjunto de skills multiplataforma, reglas de ingeniería y flujo de trabajo estructurado para agentes de IA (**Claude Code**, **OpenAI Codex**, **GitHub Copilot CLI / VS Code**, **Antigravity** y `npx skills`).

## ¿Por qué existen estas skills?

Trabajar con agentes de IA en proyectos reales suele romperse en los mismos cuatro lugares: requerimientos ambiguos, cambios que tocan archivos fuera de alcance, ramas desordenadas sin validación local y revisiones autocomplacientes en la misma ventana de contexto que escribió el código.

**AgentToolkit** codifica un ciclo completo, repetible y agnóstico de herramienta para resolverlo:

- **Cero suposiciones silenciosas**: antes de escribir código o abrir un issue, el agente investiga hechos reales del repo, despeja decisiones en rondas con respuesta recomendada y representa flujos en `mermaid`.
- **Orquestación escalonada (`Liviano` / `Estándar` / `Profundo`)**: cero burocracia en ajustes chicos; análisis y auditoría pre-PR en solo lectura con ventana de contexto fresca (`analista` y `supervisor`) cuando el cambio lo amerita.
- **Control total sobre Git y GitHub**: dry-run obligatorio antes de crear/editar issues, ramas `issue/<n>` siempre desde `dev`, prohibición estricta de `git push` automático y cierre seguro (`Closes #<n>` solo al 100%).
- **Una única fuente de verdad multiplataforma**: 5 skills autocontenidas en `skills/` sin symlinks internos ni enlaces rotos, listas para consumirse desde cualquier cliente.

---

## Instalación rápida

> **Importante — Elegí solo UN método por cliente**: instalá el paquete **como plugin gestionado** *o* **como copia editable vía `npx skills`**, pero **no combines ambos en el mismo cliente**, ya que se registrarán skills y comandos duplicados.

<details>
<summary><strong>Claude Code (Plugin gestionado — Recomendado)</strong></summary>

1. Registrá el marketplace del repositorio:

   ```bash
   /plugin marketplace add augustohassel/AgentToolkit
   ```

2. Instalá el plugin `skills-personales`:

   ```bash
   /plugin install skills-personales@agent-toolkit
   ```

3. **Cómo actualizar**:

   ```bash
   /plugin marketplace update agent-toolkit
   /plugin update skills-personales@agent-toolkit
   ```

</details>

<details>
<summary><strong>GitHub Copilot (CLI y VS Code)</strong></summary>

1. Desde **GitHub Copilot CLI** (o dentro de una sesión interactiva con `/plugin`):

   ```bash
   copilot plugin marketplace add augustohassel/AgentToolkit
   copilot plugin install skills-personales@agent-toolkit
   ```

2. Alternativa como copia editable (compatible con Copilot CLI y VS Code):

   ```bash
   npx skills@latest add augustohassel/AgentToolkit -a github-copilot
   ```

3. **Cómo actualizar**:
   - Plugin gestionado: `copilot plugin update skills-personales@agent-toolkit`
   - Copia editable: volver a ejecutar `npx skills@latest add augustohassel/AgentToolkit -a github-copilot`.

</details>

<details>
<summary><strong>OpenAI Codex</strong></summary>

Codex soporta skills abiertas (`SKILL.md`) con archivos reales (sin symlinks internos).

1. Instalá las skills directamente con `npx skills`:

   ```bash
   npx skills@latest add augustohassel/AgentToolkit -a codex
   ```

   *(O copiá las carpetas de `skills/*` dentro de `~/.codex/skills/` para alcance global o `.codex/skills/` a nivel proyecto).*

2. Para desarrollo local desde un clon de este repositorio en Linux/macOS:

   ```bash
   bash scripts/link-skills.sh --target codex
   ```

3. **Cómo actualizar**:
   - Volver a ejecutar `npx skills@latest add augustohassel/AgentToolkit -a codex` (o `git pull` si usás un clon local).

</details>

<details>
<summary><strong>Antigravity (Bundle completo: skills + rules + subagentes + MCP)</strong></summary>

Antigravity consume el bundle completo `skills-personales` desde `~/.gemini/config/plugins/skills-personales` (en Windows: `C:\Users\<Usuario>\.gemini\config\plugins\skills-personales`).

1. **Instalación desde GitHub Releases (usuarios finales)**:
   - Descargá `skills-personales.zip` del último release en [GitHub Releases](https://github.com/augustohassel/AgentToolkit/releases/latest) y descomprimilo en `~/.gemini/config/plugins/skills-personales/`.
   - En Windows también podés usar [scripts/update-plugin.ps1](scripts/update-plugin.ps1).
2. **Instalación desde un clon local (desarrollo continuo)**:
   - Ensamblá el bundle con archivos reales directamente en la carpeta de plugins de Antigravity:

     ```bash
     node scripts/build-antigravity-plugin.mjs --out "$HOME/.gemini/config/plugins/skills-personales"
     ```

   - En el **Dev Container**, `.devcontainer/post-create.sh` ejecuta este ensamblado automáticamente.
3. **Cómo actualizar**:
   - Desde cualquier proyecto en Antigravity, pedile al agente *"actualizá el toolkit"* (activa la skill exclusiva `actualizar-toolkit`), o ejecutá `git pull && node scripts/build-antigravity-plugin.mjs --out "$HOME/.gemini/config/plugins/skills-personales"` en modo desarrollo.

</details>

<details>
<summary><strong>Cualquier cliente compatible vía <code>npx skills</code> (copia editable / instalación aislada)</strong></summary>

1. Instalar las 5 skills multiplataforma:

   ```bash
   npx skills@latest add augustohassel/AgentToolkit
   ```

2. Instalar **una sola skill aislada** (cada skill en `skills/` es 100% autocontenida con sus `references/` y `scripts/` locales):

   ```bash
   npx skills@latest add augustohassel/AgentToolkit --skill=trabajar-issue
   ```

3. **Cómo actualizar**: volver a ejecutar el mismo comando `npx skills@latest add ...`.

</details>

---

## Matriz de compatibilidad por cliente

| Cliente / Canal | Skills (`skills/`) | Rules always-on | Subagentes (`analista` / `supervisor`) | MCP GitHub | Actualización |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Claude Code** (`.claude-plugin/`) | Completo (5 skills) | Mediante `AGENTS.md` / `CLAUDE.md` | Delegación portable en solo lectura con contexto fresco | MCP propio o `gh` CLI | `/plugin update` |
| **GitHub Copilot** (CLI / VS Code) | Completo (5 skills) | Mediante `AGENTS.md` / instrucciones del repo | Delegación portable en solo lectura con contexto fresco | MCP propio o `gh` CLI | `copilot plugin update` / `npx skills` |
| **OpenAI Codex** (`skills/` / `npx skills`) | Completo (5 skills, sin symlinks) | Mediante `AGENTS.md` | Delegación portable en solo lectura con contexto fresco | MCP propio o `gh` CLI | `npx skills@latest add` |
| **Antigravity** (bundle ensamblado) | Completo (5 skills + `actualizar-toolkit`) | Completo (`rules/*.md` activas) | Perfiles registrados (`agents/analista.md`, `agents/supervisor.md`) | Incluido (`mcp_config.json`) | Skill `actualizar-toolkit` / `update-plugin.ps1` |
| **`npx skills` aislado** (`--skill=<nombre>`) | Skill individual autocontenida | Incluidas en `references/` locales | Contratos portables en `references/` locales | MCP propio o `gh` CLI | `npx skills@latest add` |

---

## Skills disponibles

### Catálogo multiplataforma (`skills/`)

| Skill | Descripción |
| :--- | :--- |
| **[`crear-issue`](skills/crear-issue/SKILL.md)** | Crea un issue estructurado (`Bug`, `Feature`, `Tarea`, `Deuda`, `Docs`) con relevamiento escalonado (`analista`), diagrama de flujo, criterios de aceptación, caso de falla obligatorio, supuestos con nivel de confianza, verificación de duplicados y dry-run previo. También sirve para reportar mejoras sobre este mismo toolkit indicando `augustohassel/AgentToolkit`. |
| **[`actualizar-issue`](skills/actualizar-issue/SKILL.md)** | Refina un issue existente (alcance, cambio de `[Feature]:` a `[Tarea]:`, levantamiento de supuestos o partición en hijos) conservando intactos los checkboxes ya cumplidos (`- [x]`) y la trazabilidad `version-alcance`, siempre con dry-run previo. |
| **[`trabajar-issue`](skills/trabajar-issue/SKILL.md)** | Verifica el workspace, aplica orquestación escalonada (`Liviano`, `Estándar`, `Profundo`) con protocolo de reutilización en 3 vías (Fast-Path por Git / Delta / Completo), persiste el plan (`<!-- plan-trabajo issue=<n> -->`), crea la rama `issue/<n>` desde `dev`, audita con `supervisor` y prepara el PR distinguiendo `Closes #<n>` vs `Parte de #<n>`. |
| **[`cerrar-issue`](skills/cerrar-issue/SKILL.md)** | Verifica el merge real en `dev`, limpia de forma segura ramas `issue/<n>` ya integradas (`scripts/limpiar-ramas.sh` / `.ps1`), actualiza checkboxes cumplidos (`- [x]`), ofrece abrir issues `[Deuda]:` pendientes y verifica que `dev` venga limpio antes de proponer el PR hacia `master`. |
| **[`configurar-repo`](skills/configurar-repo/SKILL.md)** | Audita y prepara un proyecto para trabajar con agentes de IA (genera un `AGENTS.md` portable, inicializa `docs/glosario.md` y `docs/decisiones/`, y verifica la presencia de MCP global o `gh` CLI autenticado antes de tocar cualquier configuración local de MCP). |

### Skill exclusiva del bundle de Antigravity

- **[`actualizar-toolkit`](plugins/skills-personales/skills/actualizar-toolkit/SKILL.md)**: consulta GitHub Releases y actualiza la copia local del bundle en `~/.gemini/config/plugins/skills-personales/` tras confirmación del usuario. No se expone en `skills/` ni en `.claude-plugin/` porque Claude Code, Codex, Copilot y `npx skills` ya proveen actualización nativa.

---

## Flujo de trabajo estándar y orquestación escalonada

```text
   [dev] ────────────────────────────────────────────────────────► [dev] ────────► [master]
     │                                                              ▲                 (PR de release)
     │ (git checkout dev && git pull && git checkout -b issue/<n>)   │ (PR merge)
     ▼                                                              │
   [issue/<n>] ───► Desarrollo local + Auditoría supervisor ────────┘
```

1. **Creación y refinamiento (`crear-issue` / `actualizar-issue`)**: valida duplicados, releva código y dominio en solo lectura (`analista`) cuando el cambio es `Estándar` o `Profundo`, incluye diagrama `mermaid` y caso de falla, delimita `### Archivos del alcance` con `<!-- version-alcance: ... -->` y exige dry-run previo.
2. **Implementación (`trabajar-issue <n>`)**: verifica que el workspace coincida con el repo del issue, aplica el protocolo en 3 vías (Fast-Path por Git / Delta / Completo), acuerda decisiones en rondas numeradas, crea `issue/<n>` desde `dev`, mantiene el plan persistido en vivo, valida localmente, pasa auditoría `supervisor` en solo lectura (`estándar` o `profundo`), entrega instrucciones de prueba paso a paso y presenta el dry-run de push + PR hacia `dev`.
3. **Cierre y promoción (`cerrar-issue <n>`)**: confirma el merge en `dev`, ejecuta la limpieza segura de ramas integradas, actualiza checkboxes `- [x]` y comentario de resumen, ofrece registrar `[Deuda]:` pendiente y verifica `origin/master..origin/dev` antes de proponer el PR a `master`.

---

## Estructura del repositorio

```text
AgentToolkit/
├── .claude-plugin/
│   ├── plugin.json                        # Manifiesto estándar multiplataforma (v1.0.0)
│   └── marketplace.json                   # Catálogo skills-personales@agent-toolkit
├── skills/                                # Fuente única editable de las 5 skills multiplataforma
│   ├── crear-issue/
│   │   ├── SKILL.md
│   │   └── references/
│   ├── actualizar-issue/
│   │   ├── SKILL.md
│   │   └── references/
│   ├── trabajar-issue/
│   │   ├── SKILL.md
│   │   └── references/
│   ├── cerrar-issue/
│   │   ├── SKILL.md
│   │   └── scripts/
│   │       ├── limpiar-ramas.sh
│   │       └── limpiar-ramas.ps1
│   └── configurar-repo/
│       ├── SKILL.md
│       └── references/
├── plugins/
│   └── skills-personales/                 # Capa complementaria para ensamblado de Antigravity
│       ├── plugin.json
│       ├── installed_version.json
│       ├── mcp_config.json
│       ├── agents/                        # Perfiles de solo lectura (analista, supervisor)
│       ├── rules/                         # Reglas always-on para Antigravity
│       └── skills/
│           └── actualizar-toolkit/        # Exclusiva del bundle de Antigravity
├── scripts/
│   ├── check-frontmatter.mjs              # Validador de YAML, autocontención, enlaces y SemVer
│   ├── build-antigravity-plugin.mjs       # Ensamblador de bundle y .zip para Antigravity
│   ├── link-skills.sh                     # Enlaces locales de desarrollo (Claude/Codex/Copilot)
│   └── update-plugin.ps1                  # Actualizador Windows para bundle de Antigravity
├── .devcontainer/                         # Entorno reproducible Ubuntu 24 + Node 22 + linters
├── .github/workflows/release-plugin.yml   # Validación CI + empaquetado + GitHub Release
├── docs/
│   ├── glosario.md                        # Glosario de dominio
│   └── decisiones/                        # ADRs (0001, 0002, 0003)
├── AGENTS.md                              # Guía de reglas y validación del repositorio
└── README.md
```

---

## Desarrollo, validación local y Dev Container

Este repositorio incluye un **Dev Container** (`.devcontainer/devcontainer.json`) con Ubuntu 24.04, Node.js 22, PowerShell Core, GitHub CLI, `markdownlint-cli` y `shellcheck`. Al iniciarse, `.devcontainer/post-create.sh` normaliza scripts Bash, instala los linters y ensambla el bundle local de Antigravity.

Para validar cualquier cambio localmente:

```bash
node scripts/check-frontmatter.mjs
node scripts/build-antigravity-plugin.mjs --zip dist/skills-personales.zip
markdownlint "**/*.md" --ignore dist --ignore node_modules
shellcheck .devcontainer/post-create.sh scripts/link-skills.sh skills/cerrar-issue/scripts/limpiar-ramas.sh
```

Para enlazar las 5 skills en directorios locales de desarrollo (`~/.claude/skills`, `~/.agents/skills`, `~/.codex/skills`, `~/.copilot/skills`):

```bash
bash scripts/link-skills.sh --dry-run
bash scripts/link-skills.sh --target all
```

---

## Licencia

Este proyecto se distribuye bajo la licencia **MIT**. Consultá el archivo [LICENSE](LICENSE) para más detalles.
