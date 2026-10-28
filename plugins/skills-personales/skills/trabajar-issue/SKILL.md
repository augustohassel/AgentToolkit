---
name: trabajar-issue
description: 'Inicia y acompaña el trabajo sobre un issue de GitHub: verifica el workspace, aplica orquestación escalonada (analista/supervisor), acuerda el alcance con diagrama de flujo, persiste el plan (<!-- plan-trabajo issue=<n> -->), crea la rama desde dev y prepara el PR distinguiendo Closes #<n> vs Parte de #<n>.'
argument-hint: 'Número de issue o enlace'
---

# Trabajar en un Issue

Esta skill guía el ciclo de desarrollo para resolver un issue de GitHub de forma ordenada, trazable y segura hasta la apertura del Pull Request hacia `dev`. **No se edita ningún archivo del proyecto hasta haber verificado el workspace y acordado el alcance con el usuario.**

---

## Flujo de Trabajo

### 1. Verificación del Workspace, Orquestación y Lectura del Issue

1. **Verificar correspondencia con el Workspace**:
   - Determinar el repositorio del issue (el indicado por el usuario o el del workspace actual).
   - Ejecutar `git remote get-url origin` en el workspace actual y extraer `<owner>/<repo>`.
   - **Guarda de seguridad**: Si el repositorio del issue no coincide con ninguna carpeta del workspace abierto, **detenerse inmediatamente antes de crear ramas o editar archivos**. Informar al usuario que un issue de otro repositorio no se trabaja desde este workspace y sugerir abrir el repositorio correspondiente.
2. **Lectura completa del Issue y sus Comentarios**:
   - Consultar el issue vía GitHub MCP (`issue_read` / `get_issue`) o fallback vía API REST de GitHub (`/repos/<owner>/<repo>/issues/<n>`) / `gh issue view <n> --json number,title,state,body,labels,comments`.
   - Leer todos los comentarios del issue: verificar si existen definiciones cerradas en comentarios previos o si ya existe un **plan de trabajo persistido** (`<!-- plan-trabajo issue=<n> -->`) de una sesión anterior para retomarlo desde las tareas pendientes (`- [ ]`).
   - Revisar si el issue tiene relaciones (`Padre: #...`, `Bloqueado por: #...`) en `## Contexto y supuestos` y comprobar si algún bloqueante sigue abierto.
3. **Clasificación de Complejidad y Relevamiento con Subagente `analista` ([orquestacion.md](../../rules/orquestacion.md))**:
   - Clasificar el issue en nivel **`Liviano`** (1-2 archivos, cambio directo), **`Estándar`** (complejidad media o reglas de negocio abiertas) o **`Profundo`** (>3 archivos o alta complejidad).
   - En nivel **`Liviano`**, el agente principal investiga el repositorio, ramas, tests y código existente directamente.
   - En nivel **`Estándar`** (cuando hay reglas de negocio abiertas o impacto cruzado) y en nivel **`Profundo`**, invocar al subagente **`analista`** en modo **solo lectura** (`invoke_subagent` con `TypeName: "research"`) para cruzar `docs/glosario.md`, `docs/decisiones/` y el código, e identificar casos borde e incógnitas reales.
   - Nunca preguntarle al usuario hechos comprobables leyendo el workspace o la API.
4. **Consulta de Glosario y Documentación de Dominio**:
   - Consultar `docs/glosario.md` y la documentación existente en `docs/` para incorporar el contexto del proyecto.
   - Si el issue o el usuario utiliza un término que contradice el glosario, señalar la discrepancia amablemente para alinear entendimiento.
   - Si en el análisis o en las rondas de preguntas se introduce o redefine un concepto del dominio, **actualizar `docs/glosario.md` en el momento**, sin postergarlo para el cierre.
5. **Diagrama de Flujo y Acuerdo del Alcance (Rondas de Preguntas)**:
   - **Diagrama de flujo ([diagramas-de-flujo.md](../../rules/diagramas-de-flujo.md))**: Si el requerimiento involucra pasos, decisiones, cambios de estado o interacción entre componentes, presentar un diagrama `mermaid` (`flowchart`) marcando los nodos aún abiertos como `[Por confirmar]` (omitiéndolo en cambios triviales sin flujo).
   - Si existen decisiones abiertas, supuestos sin confirmar en el issue o alternativas de diseño, aplicar la guía de [Rondas de Preguntas y Respuestas Recomendadas](../../rules/rondas-de-preguntas.md).
   - Las preguntas se formulan en **rondas numeradas**, estructuradas como árbol de decisión, cada una con su **respuesta recomendada** y redactadas para que un "sí" las acepte directamente.
   - **No editar ni codificar** hasta que no queden preguntas abiertas y el usuario confirme el entendimiento.

---

### 2. Planificación, Plan Persistido y Creación de Rama desde `dev`

1. **Presentar Alcance y Plan de Trabajo**:
   - Resumir qué se va a hacer, el nivel de orquestación (`Liviano`, `Estándar`, `Profundo`), qué queda fuera de alcance y qué archivos se van a intervenir.
   - **Plan de trabajo persistido (tareas medianas o grandes)**: Cuando el issue sea de nivel `Estándar` o `Profundo` (múltiples pasos o más de 2 archivos), estructurar un plan con tareas tildables (`- [ ] ...`) indicando los archivos asociados a cada paso.
   - Mostrar el borrador del comentario del plan con la marca oculta `<!-- plan-trabajo issue=<n> -->`:

     ```markdown
     <!-- plan-trabajo issue=<n> -->
     ### 📋 Plan de Trabajo - Issue #<n>
     - [ ] Paso 1: Descripción del cambio (`ruta/al/archivo1`)
     - [ ] Paso 2: Descripción del cambio (`ruta/al/archivo2`)
     - [ ] Paso 3: Validación local y actualización de documentación
     ```

2. **Regla Obligatoria de Rama**:
   - El nombre de la rama es exactamente `issue/<n>` (donde `<n>` es el número del issue, ej: `issue/14`).
   - La rama **debe crearse siempre a partir de `dev` actualizado** (nunca desde `master`, `main` ni ramas intermedias):

     ```bash
     git checkout dev
     git pull origin dev
     git checkout -b issue/<n>
     ```

   - Si la rama `issue/<n>` ya existe localmente, cambiar a ella (`git checkout issue/<n>`) en lugar de crear una nueva.
   - Confirmar con el usuario antes de cambiar o crear ramas en el entorno local.
3. **Publicación del Plan Persistido**:
   - Una vez aprobado el alcance por el usuario (en tareas medianas/grandes), publicar el comentario con la marca `<!-- plan-trabajo issue=<n> -->` en el issue mediante GitHub MCP (`add_issue_comment`) o API REST (`POST /repos/<owner>/<repo>/issues/<n>/comments`).

---

### 3. Desarrollo, Escalamiento Automático y Validación Local

1. **Edición Limpia y Guardas de Higiene**:
   - Realizar las modificaciones utilizando las herramientas de edición del agente principal (único escritor).
   - **Prohibido crear archivos temporales desde la terminal** (`.tmp`, `.new`, `.bak`, copias sueltas) para luego renombrarlos, ya que ensucian el árbol de trabajo o entran en conflicto con archivos abiertos en el editor.
   - **Escalamiento automático ([orquestacion.md](../../rules/orquestacion.md))**: Si la tarea inició como `Liviano` pero durante el desarrollo supera los 2 archivos o incorpora lógica compleja, escalar automáticamente a `Estándar` (o `Profundo` si supera los 3 archivos) y activar la auditoría del `supervisor` en el Paso 4.
2. **Actualización en Vivo del Plan Persistido**:
   - Si el issue tiene un comentario con `<!-- plan-trabajo issue=<n> -->`, a medida que se completa cada paso se actualiza **ese mismo comentario** pasando `- [ ]` a `- [x]` (mediante MCP `update_issue_comment` si está disponible, o vía API REST `PATCH /repos/<owner>/<repo>/issues/comments/<comment_id>` / `gh api`), **sin crear comentarios nuevos duplicados**.
   - Si una sesión se interrumpe y se retoma más tarde con `trabajar-issue <n>`, leer dicho comentario para continuar exactamente desde el primer `- [ ]` pendiente.
3. **Validación Local Obligatoria**:
   - Ejecutar tests unitarios, lint y build local según el stack del proyecto:
     - En TypeScript / React / Node: `npm test`, `npm run build` o `npm run lint`.
     - En Python: `pytest`, `ruff check`.
     - En scripts / configuraciones / Markdown: verificar sintaxis, enlaces y ejecución de prueba.
4. **Registro de Decisiones Arquitectónicas**:
   - Si durante el desarrollo surge una decisión técnica o de diseño difícil de revertir y derivada de evaluar alternativas reales (ver [glosario-y-decisiones.md](../../rules/glosario-y-decisiones.md)), documentarla en `docs/decisiones/` (o `docs/`) en ese mismo momento.

---

### 4. Auditoría Pre-PR con `supervisor` y Preparación del Pull Request hacia `dev`

1. **Higiene de Árbol Limpio (`git status` y `git diff`)**:
   - Verificar `git status`: no deben quedar cambios sin commitear, ni archivos `*.tmp`, `*.new` o copias sueltas sin seguimiento.
   - Auditar `git diff` completo respecto de `dev` para confirmar que ningún formateador automático o edición accidental introdujo cambios ajenos al issue. Si aparece un cambio ajeno al alcance, advertirlo al usuario antes de commitear.
2. **Auditoría con Subagente `supervisor` y Acción del Orquestador ([orquestacion.md](../../rules/orquestacion.md))**:
   - **Nivel `Estándar` (modo `estándar`)**: Invocar al subagente `supervisor` ([`agents/supervisor.md`](../../agents/supervisor.md)) en modo **solo lectura** para revisar el `git diff` contra los Criterios de Aceptación del issue, las reglas duras y la ausencia de secretos.
   - **Nivel `Profundo` (modo `profundo`)**: Invocar al subagente `supervisor` en modo **solo lectura** incluyendo la revisión de simplificación del código tocado en el `git diff`.
   - **Resolución obligatoria del dictamen del `supervisor`**:
     - **Si el hallazgo o mejora en alcance es claro y válido**: El orquestador **debe aplicarlo directamente** en los archivos del alcance y re-ejecutar la validación local antes de mostrar el dry-run del PR, informando en una línea qué se corrigió o simplificó a partir de la revisión del `supervisor`.
     - **Si hay dudas o decisiones de diseño/negocio**: El orquestador **no ignora la observación en silencio**; debe consultarle al usuario con su respuesta recomendada antes de proceder.
     - **Mejoras "Fuera de alcance" (Guarda de seguridad obligatoria)**: Si el `supervisor` detecta una simplificación que obligaría a modificar archivos ajenos al alcance acordado del issue, **tiene estrictamente prohibido aplicarla por su cuenta en la rama actual (`issue/<n>`)** y debe informarla en el resumen previo al PR para que el usuario evalúe abrir un issue `[Deuda]:` (o indique explícitamente si desea incluirla).
3. **Contraste de Criterios de Aceptación y Regla de Cierre Seguro (`Closes #<n>` vs. `Parte de #<n>`)**:
   - Contrastar uno por uno los Criterios de Aceptación del issue (y las tareas del plan `<!-- plan-trabajo issue=<n> -->`) contra lo implementado en la rama:
     - **100% de criterios cumplidos (`Closes #<n>`)**: Solo cuando **todos** los criterios de aceptación del issue están cumplidos y validados, incluir `Closes #<n>` en el mensaje del último commit y en la descripción del PR.
     - **Entrega parcial o criterios pendientes (`Parte de #<n>`)**: Si queda **al menos un criterio de aceptación o tarea pendiente**, **NO usar `Closes #<n>`** (ni `Fixes` / `Resolves`), ya que cerraría el issue prematuramente al llegar a `master`. En su lugar, referenciar `Parte de #<n>` e indicar explícitamente en el PR qué criterios se cubren y cuáles quedan pendientes.
4. **Instrucciones de Prueba y Dry-Run de Push y Pull Request hacia `dev`**:
   - Recordar la regla de oro: **nunca ejecutar `git push` ni abrir el PR sin autorización explícita del usuario**.
   - Entregar las **Instrucciones de Prueba Paso a Paso** según [instrucciones-de-prueba.md](../../rules/instrucciones-de-prueba.md) (dónde ejecutarlo, comando o acción exacta, qué se ve si sale bien y dónde mirar si falla).
   - Presentar el dry-run previo al usuario con:
     - **Rama origen**: `issue/<n>` $\rightarrow$ **Rama destino (base)**: **`dev`**
     - **Commits a pushear**: lista de commits con formato Conventional Commits (ej. `feat: incorporar orquestación escalonada (#7)`).
     - **Estado de criterios de aceptación y dictamen del `supervisor`**: listado indicando cuáles están cumplidos (`[x]`), si alguno quedó pendiente (`[ ]`) y, en modo `profundo`, las mejoras fuera de alcance detectadas para evaluar un issue `[Deuda]:`.
     - **Título del PR**: ej. `feat: sumar orquestación escalonada y nuevas reglas transversales (#7)`
     - **Descripción completa del PR**: detallando el resumen de cambios, validación ejecutada y la referencia `Closes #<n>` (si está 100% completo) o `Parte de #<n>` (si es parcial).
5. **Ejecución tras Confirmación**:
   - Con la aprobación explícita del usuario, ejecutar `git push -u origin issue/<n>` y abrir el Pull Request hacia `dev` (vía MCP `create_pull_request` o API REST `/repos/<owner>/<repo>/pulls`).
   - Informar la URL del PR creado y recordar que, una vez mergeado en `dev`, el flujo continúa con la skill `cerrar-issue <n>`.
