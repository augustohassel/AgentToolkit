---
name: trabajar-issue
description: 'Inicia y acompaña el trabajo sobre un issue de GitHub: verifica el workspace y guardas de borrador incompleto, aplica orquestación escalonada (analista/revisor-fresco/verificador-qa/supervisor), acuerda alcance con diagrama de flujo, persiste el plan y Decisiones acordadas (<!-- plan-trabajo issue=<n> -->), gestiona desvíos (<!-- agent-deviation v1 -->) y handoff (<!-- agent-handoff v1 -->), crea la rama desde dev y prepara el PR distinguiendo Closes #<n> vs Parte de #<n>.'
argument-hint: 'Número de issue o enlace'
---

# Trabajar en un Issue

Esta skill guía el ciclo de desarrollo para resolver un issue de GitHub de forma ordenada, trazable y segura hasta la apertura del Pull Request hacia `dev`. **No se edita ningún archivo del proyecto hasta haber verificado el workspace y acordado el alcance con el usuario.**

---

## Flujo de Trabajo

### 1. Verificación del Workspace, Orquestación y Lectura del Issue

1. **Verificar correspondencia con el Workspace y vigencia de configuración del repo**:
   - Determinar el repositorio del issue (el indicado por el usuario o el del workspace actual).
   - Ejecutar `git remote get-url origin` en el workspace actual y extraer `<owner>/<repo>`.
   - **Guarda de seguridad**: Si el repositorio del issue no coincide con ninguna carpeta del workspace abierto, **detenerse inmediatamente antes de crear ramas o editar archivos**. Informar al usuario que un issue de otro repositorio no se trabaja desde este workspace y sugerir abrir el repositorio correspondiente.
   - **Aviso ligero de configuración desactualizada (multiplataforma)**: Si `AGENTS.md` incluye `- **Versión del plugin**: <semver>` y se conoce la versión instalada del plugin (sin acoplarse a un único cliente), comparar ambas versiones. Si la versión registrada en el repo es menor que la instalada, emitir un **aviso en una sola línea** (ej. *"Nota: este repo está configurado para `skills-personales` vX.Y.Z y tenés instalada vA.B.C; cuando quieras podés ponerlo al día con `configurar-repo`."*) y continuar normalmente sin bloquear el flujo del issue.
2. **Lectura completa del Issue, Metadatos, Comentarios y Guarda de Borrador Incompleto**:
   - Consultar el issue vía GitHub MCP (`issue_read` / `get_issue`) o fallback vía `gh issue view <n> --json number,title,state,body,labels,createdAt,updatedAt,comments` / API REST de GitHub (`/repos/<owner>/<repo>/issues/<n>`).
   - **Guarda de borrador incompleto (`Información pendiente:`)**: Si el cuerpo del issue contiene `Información pendiente:` (proveniente de una *Captura rápida*) y el usuario no pidió explícitamente refinarlo en el acto, **detenerse inmediatamente antes de crear la rama `issue/<n>` ni editar archivos**, informar qué puntos siguen pendientes y sugerir ejecutar `actualizar-issue <n>` para refinarlo primero.
   - **Extracción de delimitación de alcance y timestamp de corte**:
     - Buscar la subsección canónica `### Archivos del alcance` en el cuerpo y extraer las rutas listadas.
     - Determinar el `<timestamp-corte>` para el análisis de vigencia: si el cuerpo contiene la marca oculta `<!-- version-alcance: YYYY-MM-DDTHH:MM:SSZ -->`, utilizar ese valor exacto. Si no está presente: si el issue no tiene comentarios, usar `created_at` (o `updated_at`); si tiene comentarios, usar conservadoramente `created_at` para no ignorar commits en `dev` ocurridos entre la redacción y los comentarios.
     - Revisar si existen supuestos registrados bajo `## Contexto y supuestos` con nivel de confianza `media` o `baja`, o marcas `[Por confirmar]`.
   - Leer todos los comentarios del issue: verificar si existen definiciones cerradas en comentarios previos, un **plan de trabajo persistido** (`<!-- plan-trabajo issue=<n> -->`) o un **bloque de handoff** (`<!-- agent-handoff v1 -->`) de una sesión anterior para retomarlo desde las tareas pendientes (`- [ ]`) sin releer todo el repositorio.
   - Revisar si el issue tiene relaciones (`Padre: #...`, `Bloqueado por: #...`) en `## Contexto y supuestos` y comprobar si algún bloqueante sigue abierto.
3. **Clasificación de Complejidad y Protocolo de Reutilización con Subagente `analista` ([references/orquestacion.md](references/orquestacion.md))**:
   - Clasificar el issue en nivel **`Liviano`** (1-2 archivos, cambio directo), **`Estándar`** (complejidad media o reglas de negocio abiertas) o **`Profundo`** (>3 archivos o alta complejidad).
   - En nivel **`Liviano`**, el agente principal investiga el repositorio, ramas, tests y código existente directamente sin delegar en subagente.
   - En niveles **`Estándar`** y **`Profundo`**, aplicar el **Protocolo de Reutilización en 3 Vías** antes de decidir la delegación en `analista`:
     - **Misma sesión activa**: Si el issue ya fue relevado con `analista` en la conversación actual y no cambiaron los supuestos, reutilizar el contexto en memoria y omitir al subagente.
     - **Vía 1: Fast-Path por Git (Omitir `analista`)**:
       - Requiere: sección canónica `### Archivos del alcance` con rutas existentes en `dev` (o archivos `(nuevo)` con directorio válido), 0 supuestos `media`/`baja`, sin marcas `[Por confirmar]` y que no sea un `[Feature]:` crudo.
       - Ejecutar `git fetch origin dev` (si falla por falta de red/credenciales, advertir al usuario y usar la referencia `dev` local) y verificar vigencia:

         ```bash
         git log origin/dev --since="<timestamp-corte>" -- <archivos_del_alcance> docs/glosario.md docs/decisiones/
         ```

       - Si devuelve **0 commits**, el análisis previo está 100% vigente: activar el Fast-Path, omitir la delegación en `analista`, informar al usuario y avanzar directo al acuerdo de alcance y plan de trabajo.
     - **Vía 2: Modo Incremental / Delta (`analista` en modo `delta`)**:
       - Si `git log` detectó commits posteriores en los archivos de alcance, glosario o ADRs, o si persisten supuestos abiertos con confianza `media`/`baja`, delegar en el subagente `analista` (en modo **solo lectura** con ventana de contexto fresca según [references/subagentes.md](references/subagentes.md)) parametrizado con `Modo: delta`.
       - Pasar al subagente el cuerpo del issue, el diff/log de los commits detectados y los supuestos puntuales por resolver. El subagente analiza exclusivamente el impacto de lo modificado sin repetir la investigación de lo ya consolidado.
     - **Vía 3: Modo Completo (`analista` en modo `completo`)**:
       - Si el issue carece de `### Archivos del alcance`, es un requerimiento crudo sin alcance delimitado, o alguna ruta especificada fue eliminada en `dev`, delegar en `analista` en `Modo: completo` para realizar un relevamiento exhaustivo desde cero.
   - Si el cliente actual no soporta delegación en subagentes, el agente principal ejecuta el mismo contrato de `analista` en modo solo lectura antes de diseñar.
   - Nunca preguntarle al usuario hechos comprobables leyendo el workspace o la API.
4. **Consulta de Glosario y Documentación de Dominio**:
   - Consultar `docs/glosario.md` y la documentación existente en `docs/` para incorporar el contexto del proyecto.
   - Si el issue o el usuario utiliza un término que contradice el glosario, señalar la discrepancia amablemente para alinear entendimiento.
   - Si en el análisis o en las rondas de preguntas se introduce o redefine un concepto del dominio, **actualizar `docs/glosario.md` en el momento**, sin postergarlo para el cierre (ver [references/glosario-y-decisiones.md](references/glosario-y-decisiones.md)).
5. **Diagrama de Flujo y Acuerdo del Alcance (Rondas de Preguntas)**:
   - **Diagrama de flujo ([references/diagramas-de-flujo.md](references/diagramas-de-flujo.md))**: Si el requerimiento involucra pasos, decisiones, cambios de estado o interacción entre componentes, presentar un diagrama `mermaid` (`flowchart`) marcando los nodos aún abiertos como `[Por confirmar]` (omitiéndolo en cambios triviales sin flujo).
   - Si existen decisiones abiertas, supuestos sin confirmar en el issue o alternativas de diseño, aplicar la guía de [references/rondas-de-preguntas.md](references/rondas-de-preguntas.md).
   - Las preguntas se formulan en **rondas numeradas**, estructuradas como árbol de decisión, cada una con su **respuesta recomendada** y redactadas para que un "sí" las acepte directamente.
   - **No editar ni codificar** hasta que no queden preguntas abiertas y el usuario confirme el entendimiento.

---

### 2. Planificación, Plan Persistido y Creación de Rama desde `dev`

1. **Presentar Alcance, Revisión en Frío (`revisor-fresco`) y Plan de Trabajo**:
   - Resumir qué se va a hacer, el nivel de orquestación (`Liviano`, `Estándar`, `Profundo`), qué queda fuera de alcance y qué archivos se van a intervenir.
   - **Revisión en frío del plan (`revisor-fresco`)**: En niveles `Estándar` y `Profundo` (nunca en `Liviano`), pasar el borrador del plan de trabajo nuevo en **1 sola pasada** a `revisor-fresco` con contexto cero antes de solicitar la aprobación final (si el alcance ya fue revisado en un refinamiento reciente de la misma sesión, revisar únicamente el plan nuevo).
   - **Plan de trabajo persistido y `### Decisiones acordadas`**:
     - Cuando el issue sea de nivel `Estándar` o `Profundo` (múltiples pasos o más de 2 archivos), estructurar un plan con tareas tildables (`- [ ] ...`) indicando los archivos asociados a cada paso.
     - Si en el Paso 1 hubo preguntas en rondas, incluir la subsección **`### Decisiones acordadas`** resumiendo cada definición consensuada dentro del comentario `<!-- plan-trabajo issue=<n> -->`. Incluso en nivel **`Liviano`**, si hubo preguntas en rondas, publicar el comentario `<!-- plan-trabajo issue=<n> -->` conteniendo únicamente `### Decisiones acordadas` (si no hubo preguntas en rondas y es `Liviano`, omitir el comentario).
   - Mostrar el borrador del comentario del plan con la marca oculta `<!-- plan-trabajo issue=<n> -->`:

     ```markdown
     <!-- plan-trabajo issue=<n> -->
     ### 📋 Plan de Trabajo - Issue #<n>
     - [ ] Paso 1: Descripción del cambio (`ruta/al/archivo1`)
     - [ ] Paso 2: Descripción del cambio (`ruta/al/archivo2`)
     - [ ] Paso 3: Validación local y actualización de documentación

     ### Decisiones acordadas
     - P1: Decisión consensuada en la ronda de preguntas.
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
   - Una vez aprobado el alcance por el usuario (en tareas `Estándar`/`Profundo`, o en `Liviano` cuando hubo preguntas en rondas con `### Decisiones acordadas`), publicar el comentario con la marca `<!-- plan-trabajo issue=<n> -->` en el issue mediante GitHub MCP (`add_issue_comment`), `gh issue comment` o API REST (`POST /repos/<owner>/<repo>/issues/<n>/comments`).

---

### 3. Desarrollo, Escalamiento Automático y Validación Local

1. **Edición Limpia y Guardas de Higiene**:
   - Realizar las modificaciones utilizando las herramientas de edición del agente principal (único escritor).
   - **Prohibido crear archivos temporales desde la terminal** (`.tmp`, `.new`, `.bak`, copias sueltas) para luego renombrarlos, ya que ensucian el árbol de trabajo o entran en conflicto con archivos abiertos en el editor.
   - **Escalamiento automático ([references/orquestacion.md](references/orquestacion.md))**: Si la tarea inició como `Liviano` pero durante el desarrollo supera los 2 archivos o incorpora lógica compleja, escalar automáticamente a `Estándar` (o `Profundo` si supera los 3 archivos) y activar `verificador-qa` + `supervisor` en el Paso 4.
2. **Actualización en Vivo del Plan Persistido, Desvíos y Handoff**:
   - Si el issue tiene un comentario con `<!-- plan-trabajo issue=<n> -->`, a medida que se completa cada paso se actualiza **ese mismo comentario** pasando `- [ ]` a `- [x]` (mediante MCP `update_issue_comment` si está disponible, o vía API REST `PATCH /repos/<owner>/<repo>/issues/comments/<comment_id>` / `gh api`), **sin crear comentarios nuevos duplicados**.
   - **Límite de 3 loops y Protocolo de Desvío (`<!-- agent-deviation v1 -->`)**: Si un mismo comando, test, error o supuesto falla **3 veces seguidas**, o si un criterio aprobado resulta técnicamente inviable, **detener de inmediato la edición** (prohibido iterar a ciegas o cambiar el alcance por cuenta propia) y emitir en la conversación (y, con aprobación, en el issue) el bloque estructurado:

     ```markdown
     <!-- agent-deviation v1 -->
     ### Desvío detectado: <título en una línea>
     **El issue pide:** <criterio o tarea afectada>
     **Evidencia encontrada:** <archivo:línea, error o restricción verificada>
     **Opciones:**
     - **A.** Mantener como está — <impacto o costo>
     - **B.** <Alternativa recomendada> — <impacto>
     **Recomendación:** Opción <A/B>, porque <motivo>.
     ```

     Esperar la decisión explícita del usuario antes de retomar la edición.
   - **Bloque de Handoff entre sesiones (`<!-- agent-handoff v1 -->`)**: Si el trabajo se pausa para continuar en otra sesión limpia (por presupuesto de contexto o corte planificado), dejar asentado el estado bajo `<!-- agent-handoff v1 -->` con `Etapa actual`, `Completado`, `Próximo paso lee primero` y `Dudas abiertas`. Al retomar con `trabajar-issue <n>`, leer tanto `<!-- plan-trabajo issue=<n> -->` como el último `<!-- agent-handoff v1 -->` para continuar desde el primer `- [ ]` pendiente.
3. **Validación Local Obligatoria**:
   - Ejecutar tests unitarios, lint y build local según el stack del proyecto:
     - En TypeScript / React / Node: `npm test`, `npm run build` o `npm run lint`.
     - En Python: `pytest`, `ruff check`.
     - En scripts / configuraciones / Markdown: verificar sintaxis, enlaces y ejecución de prueba.
4. **Registro de Decisiones Arquitectónicas**:
   - Si durante el desarrollo surge una decisión técnica o de diseño difícil de revertir y derivada de evaluar alternativas reales (ver [references/glosario-y-decisiones.md](references/glosario-y-decisiones.md)), documentarla en `docs/decisiones/` (o `docs/`) en ese mismo momento.

---

### 4. Auditoría Pre-PR (`verificador-qa` + `supervisor`) y Preparación del Pull Request hacia `dev`

1. **Higiene de Árbol Limpio (`git status` y `git diff`)**:
   - Verificar `git status`: no deben quedar cambios sin commitear, ni archivos `*.tmp`, `*.new` o copias sueltas sin seguimiento.
   - Auditar `git diff` completo respecto de `dev` para confirmar que ningún formateador automático o edición accidental introdujo cambios ajenos al issue. Si aparece un cambio ajeno al alcance, advertirlo al usuario antes de commitear.
2. **Verificación Empírica QA (`verificador-qa`) y Auditoría Técnica (`supervisor`) ([references/orquestacion.md](references/orquestacion.md) y [references/subagentes.md](references/subagentes.md))**:
   - **Nivel `Estándar`**: Delegar en `verificador-qa` (trazabilidad empírica `Escenario -> Prueba -> PASS / GAP / FAIL` para cada criterio, caso de falla, `### Decisiones acordadas` y cobertura en `evals/` si se tocaron skills/reglas/agentes) y en `supervisor` en **modo `estándar`** (criterios, directrices modulares en `.github/instructions/*.instructions.md`, `evals/` afectados, reglas duras y secretos), ambos en solo lectura con contexto fresco.
   - **Nivel `Profundo`**: Delegar en `verificador-qa` y en `supervisor` en **modo `profundo`** (sumando la revisión de simplificación sobre el código tocado en el `git diff` aplicando los `Criterios de simplificación` de las directrices aplicables).
   - Si el cliente actual no soporta delegación en subagentes, ejecutar ambas listas de verificación de forma explícita y disciplinada sobre `git diff dev...HEAD` antes de armar el dry-run.
   - **Resolución obligatoria de los dictámenes**:
     - **Si `verificador-qa` devuelve `RECHAZADO (con GAP/FAIL)`**: El agente principal **debe cubrir las brechas** (escribir/ejecutar la prueba o caso de `evals/` faltante) y re-validar antes de presentar el dry-run del PR.
     - **Si `supervisor` reporta hallazgos o mejoras "En alcance" claras y válidas**: El orquestador **debe aplicarlas directamente** en los archivos del alcance y re-ejecutar la validación local antes de mostrar el dry-run del PR, informando en una línea qué se corrigió o simplificó.
     - **Si hay dudas o decisiones de diseño/negocio**: El orquestador **no ignora la observación en silencio**; debe consultarle al usuario con su respuesta recomendada antes de proceder.
     - **Mejoras "Fuera de alcance" (Guarda de seguridad obligatoria)**: Si el `supervisor` detecta una simplificación que obligaría a modificar archivos ajenos al alcance acordado del issue, **tiene estrictamente prohibido aplicarla por su cuenta en la rama actual (`issue/<n>`)** y debe informarla en el resumen previo al PR para que el usuario evalúe abrir un issue `[Deuda]:` (o indique explícitamente si desea incluirla).
3. **Contraste de Criterios de Aceptación y Regla de Cierre Seguro (`Closes #<n>` vs. `Parte de #<n>`)**:
   - Contrastar uno por uno los Criterios de Aceptación del issue (y las tareas y `### Decisiones acordadas` del plan `<!-- plan-trabajo issue=<n> -->`) contra lo implementado en la rama:
     - **100% de criterios cumplidos (`Closes #<n>`)**: Solo cuando **todos** los criterios de aceptación del issue están cumplidos y validados, incluir `Closes #<n>` en el mensaje del último commit y en la descripción del PR.
     - **Entrega parcial o criterios pendientes (`Parte de #<n>`)**: Si queda **al menos un criterio de aceptación o tarea pendiente**, **NO usar `Closes #<n>`** (ni `Fixes` / `Resolves`), ya que cerraría el issue prematuramente al llegar a `master`. En su lugar, referenciar `Parte de #<n>` e indicar explícitamente en el PR qué criterios se cubren y cuáles quedan pendientes.
4. **Instrucciones de Prueba y Dry-Run de Push y Pull Request hacia `dev`**:
   - Recordar la regla de oro: **nunca ejecutar `git push` ni abrir el PR sin autorización explícita del usuario**.
   - Entregar las **Instrucciones de Prueba Paso a Paso** según [references/instrucciones-de-prueba.md](references/instrucciones-de-prueba.md) (dónde ejecutarlo, comando o acción exacta, qué se ve si sale bien y dónde mirar si falla).
   - Presentar el dry-run previo al usuario con:
     - **Rama origen**: `issue/<n>` -> **Rama destino (base)**: **`dev`**
     - **Commits a pushear**: lista de commits con formato Conventional Commits (ej. `feat: incorporar orquestación escalonada (#7)`).
     - **Matriz QA (`verificador-qa`) y dictamen del `supervisor`**: veredicto QA (`PASS`/`GAP`/`FAIL`), listado de criterios cumplidos (`[x]`) o pendientes (`[ ]`), qué se ajustó tras la auditoría y, en modo `profundo`, las mejoras fuera de alcance detectadas para evaluar un issue `[Deuda]:`.
     - **Título del PR**: ej. `feat: sumar orquestación escalonada y nuevas reglas transversales (#7)`
     - **Descripción completa del PR**: detallando el resumen de cambios, la sección **`### Decisiones acordadas`** (trasladada automáticamente si existe en `<!-- plan-trabajo issue=<n> -->`), validación ejecutada y la referencia `Closes #<n>` (si está 100% completo) o `Parte de #<n>` (si es parcial).
5. **Ejecución tras Confirmación**:
   - Con la aprobación explícita del usuario, ejecutar `git push -u origin issue/<n>` y abrir el Pull Request hacia `dev` (vía MCP `create_pull_request`, `gh pr create` o API REST `/repos/<owner>/<repo>/pulls`).
   - Informar la URL del PR creado y recordar que, una vez mergeado en `dev`, el flujo continúa con la skill `cerrar-issue <n>`.
