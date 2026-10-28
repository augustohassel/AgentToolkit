---
name: actualizar-skill
description: 'Actualiza skills del toolkit con feedback. Si se ejecuta dentro de AgentToolkit modifica los archivos con dry-run respetando el flujo de ramas; si se ejecuta desde otro repo, crea un issue estructurado en augustohassel/AgentToolkit.'
argument-hint: 'Nombre de la skill y feedback o mejora a registrar'
---

# Actualizar Skill con Feedback

Esta skill canaliza el feedback y los aprendizajes obtenidos al utilizar las skills de `AgentToolkit` en proyectos reales. Se adapta automáticamente según el repositorio donde se esté ejecutando:

* **Dentro de `AgentToolkit` (Modo Edición Local)**: Analiza el problema, formula el cambio en `SKILL.md` y lo aplica localmente tras la aprobación de un diff (dry-run), respetando la rama `issue/<n>` desde `dev` o el flujo de [trabajo-sin-issue.md](../../rules/trabajo-sin-issue.md) si el usuario pidió trabajar directo en `dev`.
* **Desde cualquier otro repositorio (Modo Registro de Issue)**: Redacta un issue estructurado con el feedback (siguiendo los estándares de [crear-issue](../crear-issue/SKILL.md)) y lo publica en el repositorio `augustohassel/AgentToolkit` previo dry-run.

---

## Reglas Obligatorias

1. **Detección de Contexto**: Identificar si el workspace actual pertenece a `AgentToolkit` (verificar directorio o remoto git `augustohassel/AgentToolkit`).
2. **Dry-Run Obligatorio en Ambos Modos**:
   * Si es local: Presentar el diff (`+` / `-`) del archivo `SKILL.md` antes de editar.
   * Si es externo: Verificar duplicados abiertos en `augustohassel/AgentToolkit` y presentar el borrador completo del Issue (título, etiquetas y cuerpo) antes de publicarlo en GitHub.
3. **No ejecutar `git push` sin confirmación**: En modo local, los commits y pushes quedan siempre sujetos a confirmación explícita del usuario.
4. **Respeto a la Privacidad**: Al reportar feedback desde un repo externo, sanitizar cualquier dato sensible, ruta interna o código propietario del proyecto huésped.

---

## Flujo A: Ejecución Fuera de AgentToolkit (Crear Issue de Feedback)

Cuando el agente se encuentra trabajando en otro proyecto y el usuario detecta una mejora o bug en una skill:

### 1. Clasificación y Búsqueda de Duplicados
* Consultar issues abiertos en `augustohassel/AgentToolkit` (vía MCP `search_issues` / `list_issues` o API REST `/repos/augustohassel/AgentToolkit/issues?state=open`) para evitar duplicados. Si ya existe uno sobre el mismo punto, ofrecer actualizarlo con [actualizar-issue](../actualizar-issue/SKILL.md).
* Estructurar el reporte alineado con [crear-issue](../crear-issue/SKILL.md):
  * **Repositorio destino**: `augustohassel/AgentToolkit`
  * **Título**: `[Feature]: <nombre-de-la-skill> - <resumen breve>` (o `[Bug]:` / `[Tarea]:` según corresponda)
  * **Etiquetas**: `enhancement` (o `bug` / `task`)

### 2. Estructura del Cuerpo Markdown

```markdown
## Objetivo y Motivación
Contexto general (sin secretos ni datos privados del proyecto huésped) y explicación de qué paso faltó, qué regla no se cumplió o qué comportamiento se busca mejorar en `<nombre-de-la-skill>`.

## Alcance / Propuesta de Solución
Qué regla, paso o ejemplo debe agregarse o ajustarse en `plugins/skills-personales/skills/<nombre-de-la-skill>/SKILL.md` (incluir diagrama `mermaid` de tipo `flowchart` si modifica una secuencia de pasos o decisiones según [diagramas-de-flujo.md](../../rules/diagramas-de-flujo.md)).

## Criterios de Aceptación
- [ ] Se actualiza `plugins/skills-personales/skills/<nombre-de-la-skill>/SKILL.md` incorporando la mejora.
- [ ] **Caso de falla / borde**: Ante [condición que originó el problema en el uso real], la skill detiene o guía al agente de forma segura informando el motivo exacto.
- [ ] Documentación (`README.md` / `docs/glosario.md` si aplica) y validación local actualizadas.
```

### 3. Dry-Run y Confirmación
Presentar el borrador completo al usuario y solicitar confirmación explícita antes de crear el issue.

### 4. Creación del Issue
Una vez confirmado, publicar el issue en `augustohassel/AgentToolkit` mediante GitHub MCP (`create_issue`), API REST (`POST /repos/augustohassel/AgentToolkit/issues`) o CLI `gh issue create`, y devolver el número y enlace del issue creado. Recordar al usuario que ese issue se implementa al abrir el workspace de `AgentToolkit` con `trabajar-issue <n>`.

---

## Flujo B: Ejecución Dentro de AgentToolkit (Edición Local)

Cuando el agente se encuentra en el repositorio `AgentToolkit`:

### 1. Verificación de Rama y Diagnóstico de la Skill
1. Verificar la rama actual:
   * Si el cambio corresponde a un issue `#<n>`, trabajar sobre la rama `issue/<n>` creada desde `dev` según [trabajar-issue](../trabajar-issue/SKILL.md).
   * Si el usuario pidió explícitamente aplicar el feedback directo en `dev` sin abrir un issue, aplicar las guardas de [trabajo-sin-issue.md](../../rules/trabajo-sin-issue.md) (`git checkout dev && git pull origin dev`).
2. Leer de principio a fin `plugins/skills-personales/skills/<nombre-skill>/SKILL.md` y sus reglas enlazadas ([leer-skills-completas.md](../../rules/leer-skills-completas.md)).
3. Determinar qué componente ajustar (`Regla Obligatoria`, `Flujo de Pasos`, `Ejemplo` o `Frontmatter`).

### 2. Dry-Run con Diff
Presentar al usuario el diagnóstico y el diff propuesto (`+` / `-`) sobre `plugins/skills-personales/skills/<nombre>/SKILL.md` (y un diagrama `flowchart` si cambia el flujo de decisiones) antes de editar el archivo.

### 3. Aplicación, Validación e Instrucciones de Prueba
1. Con la confirmación del usuario, aplicar la edición precisa en el archivo.
2. Si el alcance o descripción cambió, reflejarlo en `README.md` y `docs/glosario.md` si corresponde.
3. Validar localmente que el frontmatter YAML y los enlaces Markdown sigan íntegros.
4. Entregar las [instrucciones de prueba paso a paso](../../rules/instrucciones-de-prueba.md) y proponer el commit bajo Conventional Commits (ej. `feat(skill): reforzar guarda en trabajar-issue`) sin ejecutar `git push` hasta recibir autorización explícita.
