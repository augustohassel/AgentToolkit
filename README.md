# AgentToolkit (Personal)

Repositorio de plugins, skills y buenas prácticas para agentes de IA (Antigravity, Gemini, Copilot, Cursor, Claude) en proyectos personales y desarrollo de software de Augusto Hassel.

---

## 📁 Estructura del Repositorio

El repositorio organiza las herramientas en plugins modulares listos para ser consumidos e instalados por Antigravity:

```text
AgentToolkit/
├── .devcontainer/             # Configuración estándar de Dev Container
│   ├── devcontainer.json      # Definición de contenedor, features, extensiones y MCP
│   └── post-create.sh         # Script de aprovisionamiento secundario e idempotente
├── docs/                      # Documentación del proyecto y dominio
│   ├── auditoria-publicacion.md # Auditoría y dictamen saneado previo a publicación
│   ├── glosario.md            # Glosario funcional de entidades y jerga
│   └── decisiones/            # Registro de decisiones arquitectónicas (ADRs)
│       ├── README.md
│       ├── 0001-orquestacion-escalonada-subagentes.md
│       └── 0002-adopcion-devcontainer.md
├── .gitattributes             # Normalización de saltos de línea (eol=lf para scripts)
├── AGENTS.md                  # Reglas globales de repositorio para agentes
├── LICENSE                    # Licencia MIT del proyecto
├── README.md                  # Documentación principal
└── plugins/
    └── skills-personales/     # Plugin empaquetado para Antigravity
        ├── plugin.json        # Manifiesto del plugin
        ├── mcp_config.json    # Configuración de servidores MCP (GitHub, etc.)
        ├── agents/            # Subagentes de solo lectura del plugin
        │   ├── analista.md    # Subagente de análisis funcional, dominio y casos borde
        │   └── supervisor.md  # Subagente de auditoría pre-PR (modos estándar y profundo)
        ├── rules/             # Reglas activas del plugin
        │   ├── AGENTS.md      # Pautas de calidad, Git, privacidad y reglas transversales
        │   ├── diagramas-de-flujo.md     # Regla de diagramas mermaid (flowchart) al bajar requerimientos
        │   ├── glosario-y-decisiones.md  # Guía de glosario continuo y registro de decisiones
        │   ├── instrucciones-de-prueba.md # Estándar de pasos de prueba reproducibles para el usuario
        │   ├── leer-skills-completas.md  # Obligación de leer cada SKILL.md y referencias de principio a fin
        │   ├── orquestacion.md           # Orquestación escalonada (Liviano, Estándar, Profundo) con subagentes
        │   ├── rondas-de-preguntas.md    # Guía de alineación en rondas con respuestas recomendadas
        │   └── trabajo-sin-issue.md      # Flujo seguro cuando se solicita trabajar directo en dev sin issue
        └── skills/            # Skills individuales
            ├── crear-issue/
            │   └── SKILL.md
            ├── actualizar-issue/
            │   └── SKILL.md
            ├── trabajar-issue/
            │   └── SKILL.md
            ├── cerrar-issue/
            │   ├── SKILL.md
            │   └── scripts/
            │       ├── limpiar-ramas.ps1
            │       └── limpiar-ramas.sh
            ├── configurar-repo/
            │   └── SKILL.md
            ├── actualizar-skill/
            │   └── SKILL.md
            └── actualizar-toolkit/
                └── SKILL.md
```

---

## 🛠️ Skills Disponibles

| Skill | Descripción |
| :--- | :--- |
| **[`crear-issue`](plugins/skills-personales/skills/crear-issue/SKILL.md)** | Crea un issue estructurado (`Bug`, `Feature`, `Tarea`, `Deuda`, `Docs`) con relevamiento escalonado (`analista`), diagrama de flujo, criterios de aceptación, caso de falla obligatorio, supuestos con nivel de confianza y verificación de duplicados con dry-run previo. |
| **[`actualizar-issue`](plugins/skills-personales/skills/actualizar-issue/SKILL.md)** | Refina un issue existente (alcance, cambio de `[Feature]:` a `[Tarea]:`, levantamiento de supuestos o partición en hijos) integrando relevamiento con `analista` y diagramas de flujo, conservando intactos los checkboxes ya cumplidos (`- [x]`) con dry-run previo. |
| **[`trabajar-issue`](plugins/skills-personales/skills/trabajar-issue/SKILL.md)** | Verifica el workspace, aplica orquestación escalonada (`Liviano`, `Estándar`, `Profundo`) con `analista` y `supervisor`, acuerda alcance con diagrama de flujo, persiste el plan (`<!-- plan-trabajo issue=<n> -->`), crea la rama desde `dev` y prepara el PR con instrucciones de prueba distinguiendo `Closes #<n>` vs `Parte de #<n>`. |
| **[`cerrar-issue`](plugins/skills-personales/skills/cerrar-issue/SKILL.md)** | Verifica la integración real en `dev`, limpia de forma segura las ramas `issue/<n>` ya integradas, actualiza checkboxes cumplidos (`- [x]`) en el issue, ofrece crear issues `[Deuda]:` pendientes y verifica que `dev` venga limpio antes de proponer el PR hacia `master`. |
| **[`configurar-repo`](plugins/skills-personales/skills/configurar-repo/SKILL.md)** | Audita y prepara un proyecto para trabajar de forma óptima con agentes de IA (genera `AGENTS.md`, pautas de orquestación y reglas transversales, y limpia configuraciones locales redundantes de MCP / `.gitignore`). |
| **[`actualizar-skill`](plugins/skills-personales/skills/actualizar-skill/SKILL.md)** | Canaliza feedback sobre skills: aplica cambios locales con dry-run si estás en `AgentToolkit` o crea un issue en este repo si estás trabajando en otro proyecto. |
| **[`actualizar-toolkit`](plugins/skills-personales/skills/actualizar-toolkit/SKILL.md)** | Consulta GitHub Releases desde cualquier proyecto, te muestra la versión actual vs nueva y actualiza el plugin con tu confirmación. |

---

## 🔄 Flujo de Trabajo Estándar y Orquestación Escalonada

Cada proyecto administrado con este toolkit sigue una dinámica estricta, predecible y escalonada según la complejidad del cambio (`Liviano`, `Estándar`, `Profundo`):

```text
   [dev] ────────────────────────────────────────────────────────► [dev] ────────► [master]
     │                                                              ▲                 (PR de release)
     │ (git checkout dev && git pull && git checkout -b issue/<n>)   │ (PR merge)
     ▼                                                              │
   [issue/<n>] ───► Desarrollo local + Auditoría supervisor ────────┘
```

1. **Creación y Refinamiento**:
   - Se genera el issue en GitHub mediante `crear-issue` verificando duplicados y validando con un dry-run previo. En cambios de nivel `Estándar` o `Profundo`, el subagente `analista` (solo lectura) cruza código, glosario y decisiones e identifica casos borde. Incluye diagrama `mermaid` (`flowchart`) cuando hay secuencia o decisiones, al menos un caso de falla y cualquier supuesto con su nivel de confianza (`alta`, `media`, `baja`).
   - Si el alcance evoluciona, se confirman supuestos o un `[Feature]:` pasa a `[Tarea]:` (o se parte en hijos), se utiliza `actualizar-issue <n>` conservando los checkboxes `- [x]` ya cumplidos.
2. **Implementación (`trabajar-issue <n>`)**:
   - Verifica que el repositorio del issue coincida con el workspace abierto antes de tocar ramas o archivos.
   - Clasifica la tarea en **`Liviano`** (1-2 archivos, sin subagentes), **`Estándar`** (complejidad media: `analista` + `supervisor` modo estándar) o **`Profundo`** (>3 archivos: suma `supervisor` modo profundo), con escalamiento automático si el cambio crece.
   - Despeja dudas abiertas en **rondas de preguntas estructuradas** con respuestas recomendadas y diagrama de flujo (`[Por confirmar]` en nodos abiertos).
   - Crea la rama `issue/<n>` **siempre a partir de `dev`** (`git checkout dev && git pull origin dev && git checkout -b issue/<n>`).
   - En tareas medianas o grandes, publica y actualiza in-place el **plan de trabajo persistido** (`<!-- plan-trabajo issue=<n> -->`) en los comentarios del issue.
   - Antes del PR, el subagente `supervisor` (solo lectura) audita el `git diff` contra los criterios de aceptación, reglas duras y secretos; en modo `profundo`, revisa simplificaciones del código tocado y reporta mejoras fuera de alcance para evaluar un issue `[Deuda]:` (con prohibición estricta de tocar archivos ajenos en la rama actual).
   - Entrega **instrucciones de prueba paso a paso** y prepara el Pull Request hacia **`dev`** usando `Closes #<n>` solo si el 100% de los criterios están cumplidos, o `Parte de #<n>` si queda alguno pendiente.
3. **Cierre (`cerrar-issue <n>`)**:
   - Verifica que el PR hacia `dev` esté efectivamente mergeado.
   - Ejecuta el script seguro de limpieza (`limpiar-ramas.ps1` / `limpiar-ramas.sh`) para eliminar las ramas `issue/<n>` ya integradas en `origin/dev`, conservando ramas con trabajo pendiente, commits sin pushear o árbol sucio.
   - Actualiza los checkboxes cumplidos (`- [x]`) en el cuerpo del issue, deja un comentario de resumen y ofrece crear un issue de seguimiento o `[Deuda]:` si quedó algo pendiente.
   - Verifica con `git log origin/master..origin/dev` que `dev` no contenga commits de otros issues antes de proponer el Pull Request desde `dev` hacia `master`.

---

## 🐳 Entorno de Desarrollo con Dev Container

AgentToolkit provee una configuración estandarizada de **Dev Container** (`.devcontainer/devcontainer.json`) compatible con Visual Studio Code (extensión *Dev Containers*) y **GitHub Codespaces**.

### Capacidades del Entorno
- **Sistema base**: Ubuntu 24.04 LTS con Node.js (LTS), PowerShell Core 7 y GitHub CLI preinstalados mediante Dev Container Features oficiales.
- **Herramientas de Validación**: Linter de Markdown (`markdownlint-cli`) y analizador estático de shell scripts (`shellcheck`) aprovisionados automáticamente vía `.devcontainer/post-create.sh`.
- **Soporte MCP**: Propagación segura de la variable de entorno `GITHUB_PERSONAL_ACCESS_TOKEN` desde la máquina host mediante `containerEnv`, permitiendo ejecutar y depurar servidores MCP como `@modelcontextprotocol/server-github` sin exponer credenciales en el código fuente.
- **Normalización de Formato**: Finales de línea forzados en `LF` (`files.eol: "\n"` y `.gitattributes`) para prevenir errores de interpretación (`bad interpreter`) en scripts Bash ejecutados desde Windows.

### Cómo Utilizarlo
1. Abrir el repositorio en **VS Code**.
2. Presionar `F1` (o `Ctrl+Shift+P` / `Cmd+Shift+P`) y seleccionar **Dev Containers: Reopen in Container** (o crear un Codespace en GitHub).
3. VS Code construirá la imagen e iniciará el script de inicialización `post-create.sh`.
4. Una vez completado, el terminal integrado contará con todas las herramientas de validación y runtime listas.

---

## 💻 Disponibilidad en Otros Proyectos (Instalación Global)

Antigravity descubre plugins instalados dentro del directorio de configuración del usuario:  
`~/.gemini/config/plugins/` (en Windows: `C:\Users\<Usuario>\.gemini\config\plugins\`).

### Opción A: Enlace Local Directo (Recomendado para desarrollo continuo)
Para que cualquier mejora o ajuste que hagas en este repositorio se refleje de inmediato en **todos** los proyectos que abras con Antigravity en esta máquina, puedes crear un Junction en PowerShell:

```powershell
# Si ya existe una copia estática, elimínala primero:
Remove-Item -Recurse -Force "$HOME\.gemini\config\plugins\skills-personales"

# Crear Junction apuntando a tu repositorio local:
New-Item -ItemType Junction -Path "$HOME\.gemini\config\plugins\skills-personales" -Target "C:\Users\<Usuario>\ruta\a\AgentToolkit\plugins\skills-personales"
```

### Opción B: Distribución y Actualización desde GitHub
En máquinas secundarias o entornos donde no tengas el repositorio clonado:
1. **Releases en GitHub**: Al mergear en `master`, el workflow `.github/workflows/release-plugin.yml` empaqueta automáticamente el plugin y publica un nuevo release oficial con `skills-personales.zip`.
2. **Actualización bajo demanda**: Desde cualquier proyecto, pídele al agente:
   > *"actualizá el toolkit"* o *"hay actualizaciones de skills?"*

   La skill `actualizar-toolkit` consultará los releases, comparará versiones y actualizará la instalación tras tu confirmación.

---

## 💡 Uso en Antigravity

1. **Detección automática**: Al abrir una nueva conversación o proyecto, Antigravity detecta el plugin. Cuando hagas una petición que coincida con la descripción de un skill (ej. *"necesito crear un issue para este bug"*), el agente activará automáticamente el skill correspondiente.
2. **Slash Command**: Puedes ejecutar `/plugin` en el chat de Antigravity para inspeccionar los plugins cargados y administrarlos.
3. **Reglas activas**: Mientras el plugin esté habilitado, las reglas definidas en `rules/` (ramas `issue/<n>` desde `dev`, orquestación escalonada, lectura completa de skills, diagramas de flujo, instrucciones de prueba, sin `git push` no autorizado y validación local obligatoria) se aplican de forma continua en todos tus proyectos.

---

## 🛡️ Principios del Repositorio

- **Agnóstico y Reutilizable**: Las skills deben funcionar en cualquier repositorio estándar de GitHub sin depender de infraestructura propietaria.
- **Seguridad y Dry-Run**: Toda modificación remota debe presentar un plan previo con confirmación antes de ejecutarse.
- **Calidad**: Código validado localmente y commits atómicos con formato Conventional Commits.

---

## 📄 Licencia

Este proyecto se distribuye bajo la licencia **MIT**. Consulta el archivo [LICENSE](LICENSE) para más detalles.
