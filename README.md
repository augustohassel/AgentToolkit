# AgentToolkit (Personal)

 Repositorio de plugins, skills y buenas prácticas para agentes de IA (Antigravity, Gemini, Copilot, Cursor, Claude) en proyectos personales y desarrollo de software de Augusto Hassel.

---

## 📁 Estructura del Repositorio

El repositorio organiza las herramientas en plugins modulares listos para ser consumidos e instalados por Antigravity:

```text
AgentToolkit/
├── .vscode/                   # Configuración del entorno de desarrollo
├── docs/                      # Documentación del proyecto y dominio
│   ├── glosario.md            # Glosario funcional de entidades y jerga
│   └── decisiones/            # Registro de decisiones arquitectónicas (ADRs)
├── AGENTS.md                  # Reglas globales de repositorio para agentes
├── README.md                  # Documentación principal
└── plugins/
    └── skills-personales/     # Plugin empaquetado para Antigravity
        ├── plugin.json        # Manifiesto del plugin
        ├── mcp_config.json    # Configuración de servidores MCP (GitHub, etc.)
        ├── rules/             # Reglas activas del plugin
        │   ├── AGENTS.md      # Pautas de calidad, Git y privacidad
        │   ├── glosario-y-decisiones.md # Guía de glosario continuo y registro de decisiones
        │   └── rondas-de-preguntas.md   # Guía de alineación en rondas con respuestas recomendadas
        └── skills/            # Skills individuales
            ├── crear-issue/
            │   └── SKILL.md
            ├── trabajar-issue/
            │   └── SKILL.md
            ├── cerrar-issue/
            │   └── SKILL.md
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
| **[`crear-issue`](file:///plugins/skills-personales/skills/crear-issue/SKILL.md)** | Crea un issue estructurado (Bug, Feature, Tarea, Deuda técnica) con criterios de aceptación y etiquetas estándar, validando siempre con un dry-run previo. |
| **[`trabajar-issue`](file:///plugins/skills-personales/skills/trabajar-issue/SKILL.md)** | Lee el issue, define el alcance/plan, crea la rama de trabajo, valida localmente y asiste en la apertura del Pull Request. |
| **[`cerrar-issue`](file:///plugins/skills-personales/skills/cerrar-issue/SKILL.md)** | Verifica la integración en la rama `dev`, actualiza versión/documentación si corresponde y asiste en la limpieza de la rama `issue/<n>`. |
| **[`configurar-repo`](file:///plugins/skills-personales/skills/configurar-repo/SKILL.md)** | Audita y prepara un proyecto para trabajar de forma óptima con agentes de IA (genera `AGENTS.md`, pautas y limpia configuraciones locales redundantes de MCP / `.gitignore`). |

| **[`actualizar-skill`](file:///plugins/skills-personales/skills/actualizar-skill/SKILL.md)** | Canaliza feedback sobre skills: aplica cambios locales con dry-run si estás en `AgentToolkit` o crea un issue en este repo si estás trabajando en otro proyecto. |
| **[`actualizar-toolkit`](file:///plugins/skills-personales/skills/actualizar-toolkit/SKILL.md)** | Consulta GitHub Releases desde cualquier proyecto, te muestra la versión actual vs nueva y actualiza el plugin con tu confirmación. |

---

## 🔄 Flujo de Trabajo Estándar (Git Flow con Agentes)

Cada proyecto administrado con este toolkit sigue una dinámica estricta y predecible:

```text
  [dev] ────────────────────────────────────────────────────────► [dev] ────────► [master]
    │                                                              ▲                 (PR de release)
    │ (git checkout dev && git pull && git checkout -b issue/<n>)   │ (PR merge)
    ▼                                                              │
  [issue/<n>] ───► Desarrollo local + Tests + Validación ──────────┘
```

1. **Creación**: Se genera el issue en GitHub mediante `crear-issue` con validación previa (dry-run). Si faltan definiciones, el agente consulta en **rondas con respuestas recomendadas** antes de redactar el borrador. Cada issue recibe un número `<n>`.
2. **Implementación**: Se activa `trabajar-issue <n>`.
   - Se analizan los requerimientos; si existen dudas o decisiones abiertas de diseño, se despejan en **rondas de preguntas estructuradas** (el agente averigua los hechos de forma autónoma y no empieza a editar hasta que no hay dudas abiertas).
   - Se crea la rama `issue/<n>` **siempre a partir de `dev`** (`git checkout dev && git pull origin dev && git checkout -b issue/<n>`).
   - Se implementa la solución con validación local obligatoria (tests/build).
   - Se prepara el Pull Request con destino a la rama **`dev`**.
3. **Cierre**: Se ejecuta `cerrar-issue <n>`.
   - Verifica el merge del PR en `dev`.
   - Asiste en la eliminación local y remota de la rama `issue/<n>`.
   - Si la entrega va directo a producción o completa el ciclo, **propone la apertura del Pull Request desde `dev` hacia `master`**.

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
New-Item -ItemType Junction -Path "$HOME\.gemini\config\plugins\skills-personales" -Target "C:\Users\augus\Documents\Personal\AgentToolkit\plugins\skills-personales"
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
3. **Reglas activas**: Mientras el plugin esté habilitado, las reglas definidas en `rules/AGENTS.md` (ramas `issue/<n>` desde `dev`, sin `git push` no autorizado, validación local obligatoria) se aplican de forma continua en todos tus proyectos.

---

## 🛡️ Principios del Repositorio

- **Agnóstico y Reutilizable**: Las skills deben funcionar en cualquier repositorio estándar de GitHub sin depender de infraestructura propietaria.
- **Seguridad y Dry-Run**: Toda modificación remota debe presentar un plan previo con confirmación antes de ejecutarse.
- **Calidad**: Código validado localmente y commits atómicos con formato Conventional Commits.
