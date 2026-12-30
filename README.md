# AgentToolkit

Toolkit completo y multiplataforma para agentes de IA —**skills**, **subagentes (`analista`, `revisor-fresco`, `verificador-qa`, `supervisor` y `evaluador`)**, **reglas transversales** y **MCP de GitHub**— compatible con **Claude Code**, **OpenAI Codex**, **GitHub Copilot (CLI y VS Code)**, **Antigravity** y `npx skills`.

## ¿Por qué existe este toolkit?

Trabajar con agentes de IA en proyectos reales suele romperse en los mismos cuatro lugares: requerimientos ambiguos, cambios que tocan archivos fuera de alcance, ramas desordenadas sin validación local y revisiones autocomplacientes en la misma ventana de contexto que escribió el código.

**AgentToolkit** funciona como un **todo unificado** con fuente única editable en la raíz (`skills/`, `agents/`, `rules/` y `.mcp.json`):

- **Cero suposiciones silenciosas**: antes de escribir código o abrir un issue, el agente investiga hechos reales del repo, despeja decisiones en rondas con respuesta recomendada y representa flujos en `mermaid`.
- **Orquestación escalonada (`Liviano` / `Estándar` / `Profundo`)**: cero burocracia en ajustes chicos; subagentes en solo lectura con ventana de contexto fresca (`agents/analista.md`, `agents/revisor-fresco.md`, `agents/verificador-qa.md` y `agents/supervisor.md`) cuando el cambio lo amerita.
- **Control total sobre Git y GitHub**: MCP de GitHub incluido (`.mcp.json`), dry-run obligatorio antes de crear/editar issues, ramas `issue/<n>` siempre desde `dev`, prohibición estricta de `git push` automático y cierre seguro (`Closes #<n>` solo al 100%).
- **Una única fuente de verdad multiplataforma**: skills autocontenidas (`skills/`), subagentes (`agents/`), reglas (`rules/`) y MCP (`.mcp.json`) sin duplicados editables ni symlinks internos.

---

## Instalación rápida

> **Importante antes de instalar**:
> - **Elegí solo UN método por cliente**: instalá el paquete **como plugin gestionado** *o* **como copia editable vía `npx skills` / enlaces locales**, pero **no combines ambos en el mismo cliente**, ya que se registrarán skills y comandos duplicados.
> - **Token para el MCP de GitHub**: exportá tu token personal en la variable de entorno `GITHUB_PERSONAL_ACCESS_TOKEN` en tu shell o sistema operativo (nunca lo guardes en el repositorio).

<details>
<summary><strong>Claude Code (Plugin gestionado: skills + agentes + MCP de GitHub)</strong></summary>

1. Registrá el marketplace del repositorio:

   ```bash
   /plugin marketplace add augustohassel/AgentToolkit
   ```

2. Instalá el plugin `skills-personales` (incluye `./skills`, `./agents` y `./.mcp.json`):

   ```bash
   /plugin install skills-personales@agent-toolkit
   ```

3. *(Opcional — reglas globales always-on)* Si querés que las reglas de `rules/` estén activas en todas tus sesiones de Claude Code aunque el proyecto no tenga `AGENTS.md`, enlazá **solo las reglas** en `~/.claude/rules/` desde un clon local (sin duplicar las skills ni los subagentes del plugin):

   ```bash
   bash scripts/link-skills.sh --target claude-rules
   ```

4. **Cómo actualizar**:

   ```bash
   /plugin marketplace update agent-toolkit
   /plugin update skills-personales@agent-toolkit
   ```

</details>

<details>
<summary><strong>GitHub Copilot (CLI y VS Code: skills + agentes + MCP de GitHub)</strong></summary>

1. Desde **GitHub Copilot CLI** (o dentro de una sesión interactiva con `/plugin`):

   ```bash
   copilot plugin marketplace add augustohassel/AgentToolkit
   copilot plugin install skills-personales@agent-toolkit
   ```

   Esto instala las 6 skills, los perfiles de subagentes (`agents/`) y la definición de MCP (`.mcp.json`).

2. Alternativa como copia editable (compatible con Copilot CLI y VS Code):

   ```bash
   npx skills@latest add augustohassel/AgentToolkit -a github-copilot
   ```

3. *(Opcional — desarrollo local)* Para enlazar `skills/` y `agents/` desde un clon local:

   ```bash
   bash scripts/link-skills.sh --target copilot
   ```

4. **Cómo actualizar**:
   - Plugin gestionado: `copilot plugin update skills-personales@agent-toolkit`
   - Copia editable: volver a ejecutar `npx skills@latest add augustohassel/AgentToolkit -a github-copilot`.

</details>

<details>
<summary><strong>OpenAI Codex (skills + reglas globales + MCP de GitHub)</strong></summary>

Codex consume skills abiertas con archivos reales (sin symlinks internos), lee instrucciones globales desde `~/.codex/AGENTS.md` y servidores MCP desde `~/.codex/config.toml`.

1. **Instalar las 6 skills**:

   ```bash
   npx skills@latest add augustohassel/AgentToolkit -a codex
   ```

   *(En desarrollo local con clon en Linux/macOS también podés usar `bash scripts/link-skills.sh --target codex`).*

2. **Configurar el MCP de GitHub en Codex** (requerido para `crear-issue`, `actualizar-issue`, `trabajar-issue` y `cerrar-issue`) sin guardar tokens en texto plano en disco:
   - **Opción A — Servidor local `@modelcontextprotocol/server-github`** (igual a `.mcp.json`, heredando `GITHUB_PERSONAL_ACCESS_TOKEN` del entorno vía `env_vars`) en `~/.codex/config.toml`:

     ```toml
     [mcp_servers.github]
     command = "npx"
     args = ["-y", "@modelcontextprotocol/server-github"]
     env_vars = ["GITHUB_PERSONAL_ACCESS_TOKEN"]
     ```

   - **Opción B — Servidor remoto oficial de GitHub MCP** en `~/.codex/config.toml`:

     ```toml
     [mcp_servers.github]
     url = "https://api.githubcopilot.com/mcp/"
     bearer_token_env_var = "GITHUB_PERSONAL_ACCESS_TOKEN"
     ```

3. **Activar las reglas globales del toolkit en Codex**:
   - Copiá `rules/AGENTS.md` (y, si querés resolver localmente sus enlaces `./*.md`, el resto de los archivos `rules/*.md`) dentro de `~/.codex/` (o incorporá su contenido en `~/.codex/AGENTS.md`); además, cada skill de `skills/` ya trae sus referencias esenciales autocontenidas en `references/`.
4. **Cómo actualizar**:
   - Volver a ejecutar `npx skills@latest add augustohassel/AgentToolkit -a codex` (o `git pull` si usás un clon local).

</details>

<details>
<summary><strong>Antigravity (Bundle completo ensamblado: skills + agentes + reglas + MCP + actualizar-toolkit)</strong></summary>

Antigravity consume el bundle completo `skills-personales` desde `~/.gemini/config/plugins/skills-personales` (en Windows: `C:\Users\<Usuario>\.gemini\config\plugins\skills-personales`).

1. **Instalación desde GitHub Releases (usuarios finales)**:
   - Descargá `skills-personales.zip` del último release en [GitHub Releases](https://github.com/augustohassel/AgentToolkit/releases/latest) y descomprimilo en `~/.gemini/config/plugins/skills-personales/`.
   - En Windows también podés usar [scripts/update-plugin.ps1](scripts/update-plugin.ps1).
2. **Instalación desde un clon local (desarrollo continuo)**:
   - Ensamblá el bundle completo (combinando `skills/`, `agents/`, `rules/`, `.mcp.json` y el adaptador de `plugins/skills-personales/`):

     ```bash
     node scripts/build-antigravity-plugin.mjs --out "$HOME/.gemini/config/plugins/skills-personales"
     ```

   - En el **Dev Container**, `.devcontainer/post-create.sh` ejecuta este ensamblado automáticamente.
3. **Cómo actualizar**:
   - Desde cualquier proyecto en Antigravity, pedile al agente *"actualizá el toolkit"* (activa la skill exclusiva `actualizar-toolkit`), o ejecutá `git pull && node scripts/build-antigravity-plugin.mjs --out "$HOME/.gemini/config/plugins/skills-personales"` en modo desarrollo.

</details>

<details>
<summary><strong>Cualquier cliente compatible vía <code>npx skills</code> (copia editable / instalación aislada)</strong></summary>

1. Instalar las 6 skills multiplataforma:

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

| Cliente / Canal | Skills (`skills/`) | Subagentes (`agents/`) | Reglas (`rules/`) | MCP GitHub (`.mcp.json`) | Actualización |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Claude Code** (`.claude-plugin/`) | Completo (6 skills) | Completo (`agents/` vía plugin) | `~/.claude/rules/` + `AGENTS.md` del repo | Incluido vía `.mcp.json` | `/plugin update` |
| **GitHub Copilot** (CLI / VS Code) | Completo (6 skills) | Completo (`agents/` vía plugin) | `AGENTS.md` / instrucciones globales | Incluido vía `.mcp.json` (o MCP nativo de Copilot) | `copilot plugin update` / `npx skills` |
| **OpenAI Codex** (`skills/` / `npx skills`) | Completo (6 skills, sin symlinks) | Delegación portable en solo lectura con contexto fresco | `~/.codex/AGENTS.md` + `AGENTS.md` del repo | `codex mcp add github` / `~/.codex/config.toml` | `npx skills@latest add` |
| **Antigravity** (bundle ensamblado) | Completo (6 skills + `actualizar-toolkit`) | Completo (`agents/` ensamblados) | Completo (`rules/*.md` always-on ensambladas) | Incluido (`mcp_config.json` generado desde `.mcp.json`) | Skill `actualizar-toolkit` / `update-plugin.ps1` |
| **`npx skills` aislado** (`--skill=<nombre>`) | Skill individual autocontenida | Contratos portables en `references/` locales | Incluidas en `references/` locales | MCP propio o `gh` CLI | `npx skills@latest add` |

---

## Componentes del toolkit

### 1. Skills multiplataforma (`skills/`)

| Skill | Descripción |
| :--- | :--- |
| **[`crear-issue`](skills/crear-issue/SKILL.md)** | Crea un issue estructurado (`Bug`, `Feature`, `Tarea`, `Deuda`, `Docs`) en modalidad **Captura rápida** (`Información pendiente:`) o **Refinamiento exhaustivo** (`analista` + `revisor-fresco`, DoD estricto, análisis de concurrencia, diagrama `mermaid`, caso de falla, verificación de duplicados y dry-run previo). |
| **[`actualizar-issue`](skills/actualizar-issue/SKILL.md)** | Refina un issue existente (levanta `Información pendiente:` y supuestos, pasa `[Feature]:` a `[Tarea]:` o parte en hijos con análisis de concurrencia y `revisor-fresco`) conservando intactos los checkboxes ya cumplidos (`- [x]`) y `version-alcance`, siempre con dry-run previo. |
| **[`trabajar-issue`](skills/trabajar-issue/SKILL.md)** | Verifica el workspace y guardas de borrador incompleto (`Información pendiente:`), aplica orquestación escalonada (`analista` en 3 vías + `revisor-fresco`), persiste plan y `### Decisiones acordadas`, gestiona límite de 3 loops (`<!-- agent-deviation v1 -->`) y `Session Handoff` (`<!-- agent-handoff v1 -->`), audita con `verificador-qa` + `supervisor` y prepara el PR (`Closes #<n>` vs `Parte de #<n>`). |
| **[`cerrar-issue`](skills/cerrar-issue/SKILL.md)** | Verifica el merge real en `dev`, limpia de forma segura ramas `issue/<n>` ya integradas (`scripts/limpiar-ramas.sh` / `.ps1`), actualiza checkboxes cumplidos (`- [x]`), ofrece abrir `[Deuda]:` pendientes y verifica `dev` antes de proponer el PR hacia `master`. Soporta **Modo Expeditivo (`expeditivo` / `rapido`)** para cierre ágil en `dev`. |
| **[`configurar-repo`](skills/configurar-repo/SKILL.md)** | Audita, inicializa o actualiza incrementalmente un proyecto (`AGENTS.md` con `Versión del plugin`, `.gitattributes`, `docs/README.md`, glosario, detección de `.github/instructions/` recomendando `revisar-directrices`, copias locales de skills y auditoría segura de MCP). |
| **[`revisar-directrices`](skills/revisar-directrices/SKILL.md)** | Releva, audita y mantiene directrices de desarrollo modulares por stack en `.github/instructions/*.instructions.md` (`description` y `applyTo`) en 6 dimensiones (modo exhaustivo o incremental), alimentando los `Criterios de simplificación` de `supervisor`. |

### 2. Subagentes de solo lectura (`agents/`)

- **[`analista`](agents/analista.md)**: releva código real, glosario y decisiones (`docs/decisiones/`) en modo solo lectura con ventana de contexto fresca (`completo` o `delta`) antes de diseñar o abrir issues.
- **[`revisor-fresco`](agents/revisor-fresco.md)**: implementa el patrón *Elefante y pescados* auditando borradores de issues y planes en frío con contexto cero (protegido contra *prompt injection*) antes del dry-run.
- **[`verificador-qa`](agents/verificador-qa.md)**: comprueba empíricamente antes del PR cada criterio de aceptación, caso de falla y cobertura en `evals/` devolviendo una matriz ejecutable `Escenario -> Prueba -> PASS / GAP / FAIL`.
- **[`supervisor`](agents/supervisor.md)**: audita el `git diff dev...HEAD` en modo solo lectura (`estándar` o `profundo`), validando directrices modulares (`.github/instructions/*.instructions.md`), `evals/` afectados y simplificación con guarda de alcance.
- **[`evaluador`](agents/evaluador.md)**: ejecuta casos de prueba de [`evals/`](evals/README.md) en modo solo lectura hasta la primera interacción con el usuario para verificar no-regresión de reglas duras y comparar modelos.

### 3. Reglas transversales (`rules/`) y MCP de GitHub (`.mcp.json`)

- **`rules/`**: reglas de calidad y Git ([AGENTS.md](rules/AGENTS.md)), [orquestacion.md](rules/orquestacion.md), [rondas-de-preguntas.md](rules/rondas-de-preguntas.md), [diagramas-de-flujo.md](rules/diagramas-de-flujo.md), [glosario-y-decisiones.md](rules/glosario-y-decisiones.md), [instrucciones-de-prueba.md](rules/instrucciones-de-prueba.md), [leer-skills-completas.md](rules/leer-skills-completas.md) y [trabajo-sin-issue.md](rules/trabajo-sin-issue.md).
- **[`.mcp.json`](.mcp.json)**: definición compartida del servidor `@modelcontextprotocol/server-github`.

### 4. Skill exclusiva del bundle de Antigravity

- **[`actualizar-toolkit`](plugins/skills-personales/skills/actualizar-toolkit/SKILL.md)**: consulta GitHub Releases y actualiza la copia local del bundle en `~/.gemini/config/plugins/skills-personales/` tras confirmación del usuario. No se expone en `skills/` ni en `.claude-plugin/` porque Claude Code, Codex, Copilot y `npx skills` ya proveen actualización nativa.

---

## Flujo de trabajo estándar y orquestación escalonada

```text
   [dev] ────────────────────────────────────────────────────────────────────────► [dev] ────────► [master]
     │                                                                              ▲                 (PR de release)
     │ (git checkout dev && git pull && git checkout -b issue/<n>)                  │ (PR merge)
     ▼                                                                              │
   [issue/<n>] ───► Desarrollo local + verificador-qa + supervisor ─────────────────┘
```

1. **Creación y refinamiento (`crear-issue` / `actualizar-issue`)**: soporta **Captura rápida** (`Información pendiente:`) o **Refinamiento exhaustivo** (`analista` + `revisor-fresco` en contexto cero, DoD estricto, análisis de concurrencia, diagrama `mermaid`, caso de falla, `### Archivos del alcance` con `<!-- version-alcance: ... -->` y dry-run obligatorio).
2. **Implementación (`trabajar-issue <n>`)**: verifica workspace y guarda `Información pendiente:`, aplica protocolo en 3 vías (Fast-Path / Delta / Completo), revisa el plan con `revisor-fresco`, persiste `<!-- plan-trabajo issue=<n> -->` con `### Decisiones acordadas`, crea `issue/<n>` desde `dev`, aplica límite de 3 loops (`<!-- agent-deviation v1 -->`) y `Session Handoff` (`<!-- agent-handoff v1 -->`), audita con `verificador-qa` + `supervisor` (`estándar` o `profundo`) y presenta dry-run de push + PR hacia `dev`.
3. **Cierre y promoción (`cerrar-issue <n>`)**: confirma el merge en `dev`, ejecuta la limpieza segura de ramas integradas, actualiza checkboxes `- [x]` y comentario de resumen, ofrece registrar `[Deuda]:` pendiente y verifica `origin/master..origin/dev` antes de proponer el PR a `master` (o saltea SemVer/docs y PR a `master` en **Modo Expeditivo** `expeditivo` / `rapido`).

---

## Estructura del repositorio

```text
AgentToolkit/
├── .claude-plugin/
│   ├── plugin.json                        # Manifiesto estándar multiplataforma (skills + agents + mcpServers, v1.0.0)
│   └── marketplace.json                   # Catálogo skills-personales@agent-toolkit
├── .mcp.json                              # Fuente única del servidor MCP de GitHub
├── skills/                                # Fuente única editable de las 6 skills multiplataforma autocontenidas
│   ├── crear-issue/
│   ├── actualizar-issue/
│   ├── trabajar-issue/
│   ├── cerrar-issue/
│   ├── configurar-repo/
│   └── revisar-directrices/
├── agents/                                # Fuente única editable de los subagentes de solo lectura
│   ├── analista.md
│   ├── evaluador.md
│   ├── revisor-fresco.md
│   ├── supervisor.md
│   └── verificador-qa.md
├── rules/                                 # Fuente única editable de las reglas transversales del toolkit
│   ├── AGENTS.md
│   ├── diagramas-de-flujo.md
│   ├── glosario-y-decisiones.md
│   ├── instrucciones-de-prueba.md
│   ├── leer-skills-completas.md
│   ├── orquestacion.md
│   ├── rondas-de-preguntas.md
│   └── trabajo-sin-issue.md
├── plugins/
│   └── skills-personales/                 # Adaptador mínimo exclusivo de Antigravity
│       ├── plugin.json
│       ├── installed_version.json
│       └── skills/
│           └── actualizar-toolkit/        # Exclusiva del bundle de Antigravity
├── scripts/
│   ├── check-frontmatter.mjs              # Validador de YAML, autocontención, enlaces, .mcp.json y SemVer
│   ├── version-plugin.mjs                 # Bump SemVer sincronizado y gate de evals/versión en CI
│   ├── build-antigravity-plugin.mjs       # Ensamblador de bundle y .zip para Antigravity
│   ├── link-skills.sh                     # Enlaces locales de desarrollo (skills + agents + rules)
│   └── update-plugin.ps1                  # Actualizador Windows para bundle de Antigravity
├── evals/                                 # Suite de evals y tabla de corridas por modelo (fuera del plugin)
├── .devcontainer/                         # Entorno reproducible Ubuntu 24 + Node 22 + linters
├── .github/workflows/
│   ├── ci.yml                             # CI en PRs a dev/master (validaciones, evals y versión)
│   └── release-plugin.yml                 # Empaquetado y publicación de GitHub Release en master
├── docs/
│   ├── README.md                          # Índice de documentación
│   ├── glosario.md                        # Glosario de dominio
│   └── decisiones/                        # ADRs (0001, 0002, 0003)
├── AGENTS.md                              # Guía de reglas y validación del repositorio
└── README.md
```

---

## Desarrollo, validación local y Dev Container

Este repositorio incluye un **Dev Container** (`.devcontainer/devcontainer.json`) con Ubuntu 24.04, Node.js 22, PowerShell Core, GitHub CLI, `markdownlint-cli` y `shellcheck`. Al iniciarse, `.devcontainer/post-create.sh` normaliza scripts Bash, registra `git safe.directory` de forma idempotente, instala los linters y ensambla el bundle local de Antigravity.

### Apertura directa en Antigravity IDE (Windows, sin VS Code)

El lanzador `abrir-devcontainer.cmd` ejecuta `Open-DevContainer.ps1` para levantar el contenedor mediante `@devcontainers/cli` (`0.92.0`) y abrir **Antigravity IDE** conectado por Container ID a `/workspaces/AgentToolkit`, resolviendo dinámicamente `remoteUser: "vscode"`, aplicando preferencias seguras de formato (`files.eol`, `files.insertFinalNewline`, `files.trimTrailingWhitespace`, `editor.formatOnSave` y `editor.defaultFormatter`) e instalando las extensiones faltantes de `customizations.vscode.extensions`.

#### Prerrequisitos en Windows

- **Docker Desktop** iniciado con soporte de contenedores Linux.
- **PowerShell 7** (`pwsh.exe`) disponible en el `PATH`.
- **Antigravity IDE** de escritorio instalado (`antigravity-ide.cmd` en `%LOCALAPPDATA%\Programs\Antigravity IDE\bin\` o en el `PATH`).
- **Lanzador central y `@devcontainers/cli` (`0.92.0`)**:
  - **Opción recomendada (centralizada, una sola vez por máquina)** desde la raíz de `AgentToolkit`:

    ```powershell
    pwsh -NoProfile -File scripts\windows\Install-DevContainerLauncher.ps1 -InstallCli
    ```

    Esto instala `Open-DevContainer.ps1` y `@devcontainers/cli` `0.92.0` en `%LOCALAPPDATA%\AgentToolkit\devcontainer\`. Para actualizarlo tras un `git pull`, volvé a ejecutar el mismo comando (sumando `-Force` si querés reinstalar la CLI).
  - **Opción local por repositorio** (alternativa autocontenida en `local/devcontainers-0.92.0/package/devcontainer.js`, ignorada por Git):

    ```powershell
    New-Item -ItemType Directory -Force -Path local\devcontainers-0.92.0 | Out-Null
    npm pack @devcontainers/cli@0.92.0 --pack-destination local
    tar -xzf local\devcontainers-cli-0.92.0.tgz -C local\devcontainers-0.92.0
    Remove-Item local\devcontainers-cli-0.92.0.tgz
    ```

#### Orden de resolución y adopción en otros repositorios

Los contenedores Docker, imágenes, extensiones y settings siguen siendo **100% independientes por repositorio**. Al ejecutar `abrir-devcontainer.cmd`:

- **`Open-DevContainer.ps1`** se busca en orden:
  1. `<repo>\scripts\windows\Open-DevContainer.ps1` (override local del repositorio).
  2. `%LOCALAPPDATA%\AgentToolkit\devcontainer\Open-DevContainer.ps1` (lanzador central).
- **`@devcontainers/cli` (`0.92.0`)** se busca en orden: `-DevContainersCliPath` -> `<repo>\local\devcontainers-0.92.0\package\devcontainer.js` -> `<carpeta-del-lanzador>\devcontainers-0.92.0\package\devcontainer.js` -> `AgentToolkit\local\...` -> `%LOCALAPPDATA%\AgentToolkit\devcontainer\devcontainers-0.92.0\package\devcontainer.js`.

Para reutilizarlo en otros repositorios sin duplicar `Open-DevContainer.ps1` ni `local/devcontainers-0.92.0/`, basta con copiar únicamente `abrir-devcontainer.cmd` a la raíz de ese repositorio (y ejecutar una vez `Install-DevContainerLauncher.ps1 -InstallCli` en cada máquina Windows).

#### Uso y verificación dentro del contenedor

1. Hacé doble clic en `abrir-devcontainer.cmd` en la raíz del repositorio (o ejecutalo desde PowerShell/CMD).
   - Para reconstruir el contenedor ante cambios en `.devcontainer/devcontainer.json`, ejecutá `abrir-devcontainer.cmd -Rebuild` (o `-RebuildWithoutCache`). Ambos piden confirmación explícita escribiendo `REBUILD`.
2. Una vez abierto Antigravity IDE conectado a `/workspaces/AgentToolkit`, verificá en una terminal Bash integrada:
   - `git status` no debe reportar error de `dubious ownership` (`safe.directory` registrado).
   - `node --version`, `pwsh --version`, `gh --version`, `shellcheck --version` y `markdownlint --version` responden correctamente.
   - Si definiste `GITHUB_PERSONAL_ACCESS_TOKEN` en el host, queda propagado tanto en `containerEnv` como en `remoteEnv`.
   - En ausencia de `GITHUB_PERSONAL_ACCESS_TOKEN` o sin red, `.devcontainer/post-create.sh` informa `[AVISO]`/`[WARN]` sin bloquear la creación del contenedor.
   - **Dónde mirar si falla**: si `abrir-devcontainer.cmd` se detiene con error, verificá que Docker Desktop esté iniciado en modo Linux, que exista `local/devcontainers-0.92.0/package/devcontainer.js`, que `pwsh.exe` y `antigravity-ide.cmd` estén disponibles y, dentro del contenedor, revisá `~/.antigravity-ide-server/data/Machine/settings.json` si no se aplican los ajustes de formato.

### Pruebas en desarrollo local vs. instalación externa del toolkit

| Escenario | Origen del toolkit | Cómo se instala / actualiza | Cuándo usarlo |
| :--- | :--- | :--- | :--- |
| **Desarrollo local (en este repo)** | Árbol de trabajo local (`/workspaces/AgentToolkit`) | Re-ensamblar en el perfil local del contenedor con `node scripts/build-antigravity-plugin.mjs --out "$HOME/.gemini/config/plugins/skills-personales"` (o enlazar con `bash scripts/link-skills.sh` en Claude Code/Copilot/Codex) y ejecutar `Developer: Reload Window` en Antigravity IDE. | Al editar y probar cambios en `skills/`, `agents/`, `rules/` o `.mcp.json` antes de abrir un PR o release. No usa volumen compartido `antigravity-plugins` para evitar contaminación cruzada con otros repositorios ni conflictos de permisos `root`/`vscode`. |
| **Instalación externa (otros repos / usuarios)** | Último release publicado en GitHub Releases (`skills-personales.zip`) o marketplace `.claude-plugin/` | En Antigravity: `scripts/update-plugin.ps1`, skill `actualizar-toolkit` o descarga de `skills-personales.zip` (en Dev Containers de otros repos puede compartirse vía volumen `antigravity-plugins`). En otros clientes: `/plugin update`, `copilot plugin update` o `npx skills@latest add`. | Al usar una versión estable y publicada del toolkit en proyectos consumidores sin mezclar cambios en progreso. |

### Validaciones locales obligatorias

Para validar cualquier cambio localmente:

```bash
node scripts/check-frontmatter.mjs
node scripts/build-antigravity-plugin.mjs --zip dist/skills-personales.zip
node scripts/version-plugin.mjs --check-evals --base origin/dev
markdownlint "**/*.md" --ignore dist --ignore node_modules
shellcheck .devcontainer/post-create.sh scripts/link-skills.sh skills/cerrar-issue/scripts/limpiar-ramas.sh
```

Para subir la versión SemVer sincronizada en los 4 manifiestos antes de promocionar `dev` hacia `master`:

```bash
node scripts/version-plugin.mjs --bump patch   # o minor | major
node scripts/version-plugin.mjs --check-version --base origin/master
```

Para enlazar el toolkit completo en directorios locales de desarrollo (`~/.claude/{skills,agents,rules}`, `~/.copilot/{skills,agents}`, `~/.codex/skills`, `~/.agents/skills`):

```bash
bash scripts/link-skills.sh --dry-run
bash scripts/link-skills.sh --target all
```

---

## Documentación

Consultá el índice central en [docs/README.md](docs/README.md) para acceder al [glosario de conceptos](docs/glosario.md) y a las [decisiones de arquitectura (ADRs)](docs/decisiones/README.md).

## Licencia

Este proyecto se distribuye bajo la licencia **MIT**. Consultá el archivo [LICENSE](LICENSE) para más detalles.
