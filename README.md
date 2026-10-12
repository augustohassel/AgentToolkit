# AgentToolkit (Personal)

 Repositorio de plugins, skills y buenas prácticas para agentes de IA (Antigravity, Gemini, Copilot, Cursor, Claude) en proyectos personales y desarrollo de software de Augusto Hassel.

---

## 📁 Estructura del Repositorio

El repositorio organiza las herramientas en plugins modulares listos para ser consumidos e instalados por Antigravity:

```text
AgentToolkit/
├── .vscode/                   # Configuración del entorno de desarrollo
├── AGENTS.md                  # Reglas globales de repositorio para agentes
├── README.md                  # Documentación principal
└── plugins/
    └── skills-personales/     # Plugin empaquetado para Antigravity
        ├── plugin.json        # Manifiesto del plugin
        ├── mcp_config.json    # Configuración de servidores MCP (GitHub, etc.)
        ├── rules/             # Reglas activas del plugin
        │   └── AGENTS.md      # Pautas de calidad, Git y privacidad
        └── skills/            # Skills individuales
            ├── crear-issue/
            │   └── SKILL.md
            ├── trabajar-issue/
            │   └── SKILL.md
            ├── cerrar-issue/
            │   └── SKILL.md
            ├── configurar-repo/
            │   └── SKILL.md
            └── actualizar-skill/
                └── SKILL.md
```

---

## 🛠️ Skills Disponibles

| Skill | Descripción |
| :--- | :--- |
| **[`crear-issue`](file:///plugins/skills-personales/skills/crear-issue/SKILL.md)** | Crea un issue estructurado (Bug, Feature, Tarea, Deuda técnica) con criterios de aceptación y etiquetas estándar, validando siempre con un dry-run previo. |
| **[`trabajar-issue`](file:///plugins/skills-personales/skills/trabajar-issue/SKILL.md)** | Lee el issue, define el alcance/plan, crea la rama de trabajo, valida localmente y asiste en la apertura del Pull Request. |
| **[`cerrar-issue`](file:///plugins/skills-personales/skills/cerrar-issue/SKILL.md)** | Verifica la integración en la rama principal, actualiza versión/documentación si corresponde y asiste en la limpieza de ramas obsoletas. |
| **[`configurar-repo`](file:///plugins/skills-personales/skills/configurar-repo/SKILL.md)** | Audita y prepara un proyecto para trabajar de forma óptima con agentes de IA (generando `AGENTS.md`, pautas y tooling). |
| **[`actualizar-skill`](file:///plugins/skills-personales/skills/actualizar-skill/SKILL.md)** | Canaliza feedback sobre skills: aplica cambios locales con dry-run si estás en `AgentToolkit` o crea un issue en este repo si estás trabajando en otro proyecto. |

---

## 🚀 Instalación en Antigravity

Antigravity descubre plugins instalados dentro del directorio de configuración del usuario:  
`~/.gemini/config/plugins/` (en Windows: `C:\Users\<Usuario>\.gemini\config\plugins\`).

### Distribución y Actualización desde GitHub

El plugin sigue un ciclo de vida desacoplado:
1. **Desarrollo en ramas**: Los cambios se trabajan en ramas y se revisan mediante Pull Requests.
2. **Releases en GitHub**: Al mergear en `master`, el workflow `.github/workflows/release-plugin.yml` empaqueta automáticamente el plugin y publica un nuevo release oficial con `skills-personales.zip`.
3. **Actualización Automática Local**:
   - **Al abrir el proyecto**: Al abrir `AgentToolkit` en VS Code o Antigravity, una tarea en segundo plano (`runOn: folderOpen`) consulta si hay una nueva versión en GitHub y la actualiza sola.
   - **Bajo demanda**: Puedes forzar la verificación y actualización en cualquier momento presionando **`Ctrl + Shift + B`** o ejecutando:
     ```powershell
     .\scripts\update-plugin.ps1
     ```


---

## 💡 Uso en Antigravity

1. **Detección automática**: Al abrir una nueva conversación o proyecto, Antigravity detecta el plugin. Cuando hagas una petición que coincida con la descripción de un skill (ej. *"necesito crear un issue para este bug"*), el agente activará automáticamente el skill correspondiente.
2. **Slash Command**: Puedes ejecutar `/plugin` en el chat de Antigravity para inspeccionar los plugins cargados y administrarlos.
3. **Reglas activas**: Mientras el plugin esté habilitado, las reglas definidas en `rules/AGENTS.md` (no realizar `git push` sin confirmación, validación local obligatoria) se aplican de forma continua.

---

## 🛡️ Principios del Repositorio

- **Agnóstico y Reutilizable**: Las skills deben funcionar en cualquier repositorio estándar de GitHub sin depender de infraestructura propietaria.
- **Seguridad y Dry-Run**: Toda modificación remota debe presentar un plan previo con confirmación antes de ejecutarse.
- **Calidad**: Código validado localmente y commits atómicos con formato Conventional Commits.
