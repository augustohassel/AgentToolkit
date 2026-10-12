# AgentToolkit (Personal)

Repositorio de plugins, skills y buenas prácticas para agentes de IA (Antigravity, Copilot, Cursor, Claude) en proyectos personales y desarrollo de software de Augusto Hassel.

---

## Estructura del Repositorio

```text
AgentToolkit/
├── README.md
├── AGENTS.md
└── plugins/
    └── skills-personales/
        ├── plugin.json
        ├── rules/
        │   └── calidad-y-git.md
        └── skills/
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

## Skills Disponibles

| Skill | Descripción |
| :--- | :--- |
| **`crear-issue`** | Crea un issue estructurado (Bug, Feature, Tarea, Deuda técnica) con criterios de aceptación y etiquetas estándar, validando siempre con un dry-run previo. |
| **`trabajar-issue`** | Lee el issue, define el alcance/plan, crea la rama de trabajo, valida localmente y asiste en la apertura del Pull Request. |
| **`cerrar-issue`** | Verifica la integración en la rama principal, actualiza versión/documentación si corresponde y asiste en la limpieza de ramas obsoletas. |
| **`configurar-repo`** | Audita y prepara un proyecto para trabajar de forma óptima con agentes de IA (generando `AGENTS.md`, pautas y tooling). |
| **`actualizar-skill`** | Canaliza feedback sobre skills: aplica cambios locales con dry-run si estás en `AgentToolkit` o crea un issue en este repo si estás trabajando en otro proyecto. |

---

## Cómo Instalar el Plugin

### Opción 1: Global (Disponible para todos tus proyectos en tu entorno)
Clonar o enlazar la carpeta del plugin en tu configuración global de Antigravity:
```bash
git clone git@github.com:augustohassel/AgentToolkit.git ~/.gemini/config/plugins/AgentToolkit
```

### Opción 2: Local por Proyecto
En cualquier proyecto donde quieras usarlo (por ejemplo, dentro de `.agents/`):
```bash
git clone git@github.com:augustohassel/AgentToolkit.git .agents/plugins/AgentToolkit
```
*(Se recomienda agregar `.agents/plugins/AgentToolkit` a `.gitignore` si no se desea versionar dentro del repo huésped).*
