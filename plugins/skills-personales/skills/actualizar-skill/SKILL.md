---
name: actualizar-skill
description: 'Actualiza skills del toolkit con feedback. Si se ejecuta dentro de AgentToolkit modifica los archivos con dry-run; si se ejecuta desde otro repo, crea un issue en augustohassel/AgentToolkit.'
argument-hint: 'Nombre de la skill y feedback o mejora a registrar'
---

# Actualizar Skill con Feedback

Esta skill canaliza el feedback y los aprendizajes obtenidos al utilizar las skills de `AgentToolkit` en proyectos reales. Se adapta automáticamente según el repositorio donde se esté ejecutando:

* **Dentro de `AgentToolkit` (Modo Edición Directa)**: Analiza el problema, formula el cambio en `SKILL.md` y lo aplica localmente tras la aprobación de un diff (dry-run).
* **Desde cualquier otro repositorio (Modo Registro de Issue)**: Redacta un issue estructurado con el feedback y lo publica en el repositorio `augustohassel/AgentToolkit` para que sea implementado después.

---

## Reglas Obligatorias

1. **Detección de Contexto**: Identificar si el workspace actual pertenece a `AgentToolkit` (verificar directorio o remoto git `augustohassel/AgentToolkit`).
2. **Dry-Run Obligatorio en Ambos Modos**:
   * Si es local: Presentar el diff (`+` / `-`) del archivo `SKILL.md` antes de editar.
   * Si es externo: Presentar el borrador completo del Issue (título, etiquetas y cuerpo) antes de publicarlo en GitHub.
3. **No ejecutar `git push`**: En modo local, los commits y pushes quedan siempre bajo control del usuario.
4. **Respeto a la Privacidad**: Al reportar feedback desde un repo externo, sanitizar cualquier dato sensible o propietario del proyecto huésped.

---

## Flujo A: Ejecución Fuera de AgentToolkit (Crear Issue de Feedback)

Cuando el agente se encuentra trabajando en otro proyecto y el usuario detecta una mejora en una skill:

### 1. Formulación del Issue
Estructurar el reporte con los siguientes elementos:
* **Repositorio destino**: `augustohassel/AgentToolkit`
* **Título**: `[Feedback Skill]: <nombre-de-la-skill> - <resumen breve>`
* **Etiquetas**: `enhancement`, `skill`

### 2. Estructura del Cuerpo Markdown
```markdown
## Skill Afectada
`<nombre-de-la-skill>` (ej: `crear-issue`, `trabajar-issue`, etc.)

## Contexto del Proyecto
(Breve referencia del tipo de proyecto o entorno donde se usó, sin secretos ni código privado).

## Comportamiento Observado / Problema
Explicación clara de qué hizo el modelo que no fue óptimo, qué paso faltó o qué regla no se cumplió.

## Comportamiento Esperado / Propuesta de Mejora
Qué regla, paso o ejemplo debería agregarse en `SKILL.md` para evitar esta situación a futuro.
```

### 3. Dry-Run y Confirmación
Presentar el borrador al usuario:
> "He preparado el siguiente reporte de feedback para registrar en `augustohassel/AgentToolkit`:
> 
> **Título**: ...  
> **Cuerpo**: ...  
> 
> ¿Confirmás la creación del issue en GitHub?"

### 4. Creación del Issue
Una vez confirmado, crear el issue en `augustohassel/AgentToolkit` utilizando las herramientas de GitHub MCP o el CLI de GitHub:
```bash
gh issue create --repo augustohassel/AgentToolkit --title "..." --body "..." --label "enhancement,skill"
```

---

## Flujo B: Ejecución Dentro de AgentToolkit (Edición Local)

Cuando el agente se encuentra en el repositorio `AgentToolkit`:

### 1. Diagnóstico de la Skill
1. Leer el `SKILL.md` actual en `plugins/skills-personales/skills/<nombre-skill>/SKILL.md`.
2. Analizar el feedback (o el issue pendiente que se esté resolviendo).
3. Determinar qué componente ajustar:
   * **Regla Obligatoria**: Si es un guardrail o comportamiento restrictivo.
   * **Flujo de Pasos**: Si faltó un paso en la secuencia de trabajo.
   * **Ejemplo**: Si se requiere clarificar entradas/salidas.
   * **Frontmatter**: Si el `description` o `argument-hint` necesitan mejor activación.

### 2. Dry-Run con Diff
Presentar al usuario el diff propuesto:
````markdown
### Diagnóstico:
[Breve explicación del problema y la solución]

### Diff propuesto en `plugins/skills-personales/skills/<nombre>/SKILL.md`:
```diff
- [código anterior]
+ [nueva instrucción o regla]
```
¿Confirmás la aplicación de estos cambios?
````

### 3. Aplicación y Verificación
1. Aplicar la edición precisa en el archivo.
2. Si el alcance o descripción cambió, reflejarlo en `README.md`.
3. Validar que la sintaxis YAML y Markdown sigan íntegras.
4. Proponer commit con convención Conventional Commits (ej. `feat(skill): agregar validación previa en trabajar-issue`).


