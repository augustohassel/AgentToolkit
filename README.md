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
| **[`crear-issue`](file:///plugins/skills-personales/skills/crear-issue/SKILL.md)** | Crea un issue estructurado (`Bug`, `Feature`, `Tarea`, `Deuda`, `Docs`) con criterios de aceptación, caso de falla obligatorio, supuestos con nivel de confianza, relaciones y verificación de duplicados con dry-run previo. |
| **[`actualizar-issue`](file:///plugins/skills-personales/skills/actualizar-issue/SKILL.md)** | Refina un issue existente (alcance, cambio de `[Feature]:` a `[Tarea]:`, levantamiento de supuestos o partición en hijos) conservando intactos los checkboxes ya cumplidos (`- [x]`) y el historial, siempre con dry-run previo. |
| **[`trabajar-issue`](file:///plugins/skills-personales/skills/trabajar-issue/SKILL.md)** | Verifica el workspace, lee el issue y sus comentarios, persiste el plan de trabajo (`<!-- plan-trabajo issue=<n> -->`), crea la rama desde `dev`, audita la higiene del árbol y prepara el PR distinguiendo `Closes #<n>` vs `Parte de #<n>`. |
| **[`cerrar-issue`](file:///plugins/skills-personales/skills/cerrar-issue/SKILL.md)** | Verifica la integración real en `dev`, limpia de forma segura las ramas `issue/<n>` ya integradas, actualiza checkboxes cumplidos (`- [x]`) en el issue y verifica que `dev` no contenga commits ajenos antes de proponer el PR hacia `master`. |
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

1. **Creación y Refinamiento**:
   - Se genera el issue en GitHub mediante `crear-issue` verificando duplicados y validando con un dry-run previo. Incluye al menos un caso de falla y documenta explícitamente cualquier supuesto con su nivel de confianza (`alta`, `media`, `baja`).
   - Si el alcance evoluciona, se confirman supuestos o un `[Feature]:` pasa a `[Tarea]:` (o se parte en hijos), se utiliza `actualizar-issue <n>` conservando los checkboxes `- [x]` ya cumplidos.
2. **Implementación**: Se activa `trabajar-issue <n>`.
   - Verifica que el repositorio del issue coincida con el workspace abierto antes de tocar ramas o archivos.
   - Despeja dudas abiertas en **rondas de preguntas estructuradas** con respuestas recomendadas.
   - Se crea la rama `issue/<n>` **siempre a partir de `dev`** (`git checkout dev && git pull origin dev && git checkout -b issue/<n>`).
   - En tareas medianas o grandes, publica y actualiza in-place el **plan de trabajo persistido** (`<!-- plan-trabajo issue=<n> -->`) en los comentarios del issue.
   - Implementa la solución con validación local e higiene de árbol limpio (`git status` / `git diff` sin archivos temporales).
   - Prepara el Pull Request hacia **`dev`** usando `Closes #<n>` solo si el 100% de los criterios están cumplidos, o `Parte de #<n>` si queda alguno pendiente.
3. **Cierre**: Se ejecuta `cerrar-issue <n>`.
   - Verifica que el PR hacia `dev` esté efectivamente mergeado.
   - Ejecuta el script seguro de limpieza (`limpiar-ramas.ps1` / `limpiar-ramas.sh`) para eliminar las ramas `issue/<n>` ya integradas en `origin/dev`, conservando ramas con trabajo pendiente, commits sin pushear o árbol sucio.
   - Actualiza los checkboxes cumplidos (`- [x]`) en el cuerpo del issue, deja un comentario de resumen y ofrece crear un issue de seguimiento si quedó algo pendiente.
   - Verifica con `git log origin/master..origin/dev` que `dev` no contenga commits de otros issues antes de proponer el Pull Request desde `dev` hacia `master`.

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
