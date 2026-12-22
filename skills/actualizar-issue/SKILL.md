---
name: actualizar-issue
description: 'Actualiza un issue existente en GitHub: refina alcance, cambia tipo/plantilla (ej. Feature a Tarea), levanta supuestos confirmados o parte un issue grande en hijos conservando intactos los checkboxes ya cumplidos (- [x]) y el historial, siempre con dry-run previo.'
argument-hint: 'Número de issue y cambios a realizar (y repositorio si no es el del workspace)'
---

# Actualizar un Issue en GitHub

Esta skill permite refinar o actualizar un issue existente en GitHub sin perder su historial, sus comentarios ni el estado de sus checkboxes ya cumplidos (`- [x]`).

Sirve para:
- **Ajustar el alcance o los criterios de aceptación** manteniendo su plantilla actual.
- **Levantar supuestos confirmados**, integrando las definiciones cerradas al cuerpo principal y limpiando los supuestos resueltos.
- **Refinar el tipo/plantilla** (por ejemplo, pasar un `[Feature]:` ya diseñado a `[Tarea]:` lista para implementar), actualizando el prefijo del título, las etiquetas y adaptando las secciones del cuerpo.
- **Normalizar un issue creado manualmente** para que cumpla con la estructura estándar ([references/plantillas-issue.md](references/plantillas-issue.md)).
- **Actualizar relaciones o partir un issue grande** en issues hijos vinculados.

---

## Reglas Obligatorias

1. **Lectura Previa Completa**: Nunca proponer ni armar un cambio sin haber leído antes el estado actual del issue (título, cuerpo, etiquetas, estado abierto/cerrado y comentarios).
2. **Preservación de Estado y Checkboxes (`- [x]`)**: Conservar intacto todo lo que no se pidió modificar: asignados, etiquetas existentes no afectadas, enlaces y especialmente el estado de los checkboxes ya cumplidos (`- [x]` vs `- [ ]`), salvo pedido explícito del usuario.
3. **Dry-Run Previo Obligatorio**: Editar un issue, modificar sus relaciones o crear issues hijos son escrituras remotas. Siempre presentar el dry-run completo antes de aplicar cambios y esperar confirmación explícita.
4. **Hechos vs. Decisiones, Subagentes (`analista` y `revisor-fresco`) y Rondas de Preguntas**:
   - Lo que pueda verificarse leyendo el repositorio, el código o los comentarios del issue lo investiga el agente sin preguntar.
   - **Orquestación escalonada ([references/orquestacion.md](references/orquestacion.md))**: Si la actualización implica refinar un `[Feature]:` o un borrador con `Información pendiente:` a `[Tarea]:`, resolver reglas de negocio abiertas o partir un issue de complejidad **Estándar** o **Profundo**, delegar el relevamiento en un subagente `analista` en modo **solo lectura** con ventana de contexto fresca (o aplicar ese mismo contrato de solo lectura si el cliente no soporta subagentes) para cruzar `docs/glosario.md`, `docs/decisiones/`, código y casos borde.
   - **Revisión en frío (`revisor-fresco`)**: En niveles **Estándar** y **Profundo** (nunca en `Liviano`), pasar el borrador actualizado en **1 sola pasada** a `revisor-fresco` (contexto cero) antes de cerrar las rondas o mostrar el dry-run, corrigiendo huecos verificables o sumando dudas de producto a la ronda.
   - Si faltan definiciones para completar el cambio (criterio de partición, campos obligatorios de la nueva plantilla o alcance funcional), consultar en rondas numeradas con respuesta recomendada según [references/rondas-de-preguntas.md](references/rondas-de-preguntas.md) **antes** del dry-run.

---

## 1. Relevamiento del Estado Actual

1. **Determinar el repositorio**: Si el usuario indicó `<owner>/<repo>#<n>`, usar ese repositorio; si no, extraer `<owner>/<repo>` del workspace actual (`git remote get-url origin`). Si no se especificó el número de issue, preguntarlo antes de avanzar.
2. **Leer el issue actual y sus comentarios**:
   - Consultar vía GitHub MCP (`issue_read` / `get_issue`) o fallback vía `gh issue view <n> --json number,title,state,body,labels,assignees,comments` / API REST (`/repos/<owner>/<repo>/issues/<n>`).
   - Revisar los comentarios del issue para identificar decisiones ya tomadas o un plan de trabajo publicado (`<!-- plan-trabajo issue=<n> -->`).
3. **Verificar estado y nivel de complejidad**:
   - Si el issue está cerrado (`state: closed`), advertirlo al usuario y consultar si desea editarlo igualmente o reabrirlo antes de continuar.
   - Evaluar el nivel de orquestación (`Liviano`, `Estándar`, `Profundo`) según [references/orquestacion.md](references/orquestacion.md) y ejecutar el relevamiento con el subagente `analista` si aplica.

---

## 2. Refinamiento de Plantilla, Cuerpo y Relaciones

1. **Identificar tipo y plantilla**:
   - Guiarse por la tabla de clasificación y plantillas de [references/plantillas-issue.md](references/plantillas-issue.md) (`[Bug]:`, `[Feature]:`, `[Tarea]:`, `[Deuda]:`, `[Docs]:`).
   - Si el usuario solicita pasar de `[Feature]:` (funcionalidad en evaluación/diseño) a `[Tarea]:` (trabajo refinado listo para implementar), actualizar el prefijo del título, cambiar la etiqueta `enhancement` por `task` y estructurar el cuerpo con criterios de aceptación accionables y al menos un **caso borde o de falla**.
2. **Edición cuidadosa del cuerpo**:
   - Mantener intactas las secciones, referencias y checkboxes `- [x]` que ya estaban tildados.
   - **Levantamiento de supuestos y de `Información pendiente:` (Captura rápida)**: Si el issue venía de una **Captura rápida** con `Información pendiente:` o tenía supuestos registrados bajo `## Contexto y supuestos`, incorporar las definiciones confirmadas en el alcance y en criterios verificables (**DoD estricto**: entrada/salida esperada, caso de falla explícito y validación técnica concreta), eliminando `Información pendiente:` y los supuestos resueltos. Si ya no quedan supuestos, contexto adicional ni relaciones en `## Contexto y supuestos`, omitir la sección completa.
   - **Nuevos supuestos**: Si quedan definiciones abiertas que el usuario decide postergar, registrarlas explícitamente bajo `## Contexto y supuestos` indicando su nivel de confianza (`alta`, `media` o `baja`).
   - **Normalización de `### Archivos del alcance` y marca `version-alcance`**: Al refinar el alcance o pasar a `[Tarea]:`, asegurar que los archivos involucrados queden normalizados bajo la subsección canónica `### Archivos del alcance` con viñetas Markdown y backticks (ejemplo: `- ruta/al/archivo` entre backticks, rotulando `(nuevo)` si se van a crear). Si se modifica la lista de archivos o el alcance funcional, actualizar la marca oculta `<!-- version-alcance: YYYY-MM-DDTHH:MM:SSZ -->` al timestamp UTC ISO 8601 del momento de la edición para preservar la trazabilidad de corte para `git log origin/dev` en `trabajar-issue`.
   - **Diagrama de flujo (`mermaid` — ver [references/diagramas-de-flujo.md](references/diagramas-de-flujo.md))**: Si se refina un flujo con pasos, decisiones, cambios de estado o interacción entre componentes, incluir o actualizar el bloque `mermaid` (`flowchart`) dentro del alcance o propuesta de solución sin pisar contenido válido existente (marcando nodos abiertos como `[Por confirmar]` durante las rondas previas al dry-run).
3. **Relaciones y Partición en Hijos (Presupuesto de Contexto y Concurrencia)**:
   - Verificar la existencia de cualquier otro issue referenciado (`#<m>`) antes de incluirlo en `Padre: #<m>`, `Bloqueado por: #<m>`, `Bloquea a: #<m>` o `Originado en el relevamiento #<m>` al final de `## Contexto y supuestos`.
   - **Partición de issues grandes**: Si el alcance excede el presupuesto de contexto de una sesión o se acuerda dividir el issue actual en entregables más pequeños:
     - El issue actual `#<n>` se mantiene como issue padre (ajustando su cuerpo para reflejar el objetivo general, el desglose y el **análisis de concurrencia**: cuáles hijos tocan archivos disjuntos y pueden correr en paralelo vs. cuáles son secuenciales).
     - Cada hijo nuevo se redacta con la plantilla de `[Tarea]:` (DoD estricto, caso de falla explícito, `Padre: #<n>` y `Bloqueado por: #<hermano>` cuando haya dependencia secuencial).

---

## 3. Formato del Dry-Run

Antes de ejecutar cualquier escritura en GitHub, presentar al usuario:

1. **Tabla de cambios (`antes -> después`)**:
   - Indicar qué campos cambian en `<owner>/<repo>#<n>` (Título, Etiquetas, Estado, Cuerpo, Relaciones). Lo que no cambia no se incluye en la tabla; lo que se elimina se muestra como `<valor anterior> -> —`.
2. **Texto completo resultante**:
   - Si se modifica el título o el cuerpo del issue, mostrar el **título y cuerpo Markdown completos resultantes** (nunca un fragmento parcial), verificando que los checkboxes `- [x]` previos se conserven.
   - Si se parte en issues hijos, mostrar también el borrador completo de cada hijo a crear.
3. **Pedido explícito de confirmación**:
   - Esperar la aprobación del usuario. Si aprueba solo una parte, aplicar únicamente lo aprobado.

---

## 4. Aplicación y Verificación

Una vez confirmado el dry-run por el usuario:

1. **Actualizar el issue**:
   - Utilizar la herramienta MCP de GitHub (`update_issue`), o como fallback `gh issue edit <n>` / API REST de GitHub (`PATCH /repos/<owner>/<repo>/issues/<n>`).
2. **Crear hijos (si aplica partición)**:
   - Crear cada issue hijo aprobado mediante `create_issue` (MCP, `gh issue create` o API REST), referenciando `Padre: #<n>`, y actualizar el issue padre o un comentario vinculando los números `#<hijo>` creados.
3. **Relectura de verificación**:
   - Releer el issue actualizado para confirmar que el título, cuerpo, etiquetas y checkboxes (`- [x]`) quedaron exactamente como se aprobó en el dry-run.
4. **Informar resultado**:
   - Devolver el enlace al issue `#<n>`, el resumen de los cambios aplicados (`antes -> después`) y, si se crearon issues hijos, el número y URL de cada uno.
