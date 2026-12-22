---
name: crear-issue
description: 'Crea un issue estructurado en GitHub (Bug, Feature, Tarea, Deuda Técnica o Docs) con criterios de aceptación, caso de falla, supuestos con nivel de confianza y etiquetas estándar. Siempre verifica duplicados y presenta un dry-run antes de escribir.'
argument-hint: 'Descripción de la tarea, bug o funcionalidad a registrar (y repositorio si no es el del workspace)'
---

# Crear un Issue en GitHub

Esta skill permite redactar y publicar un issue en GitHub de forma estandarizada y profesional, asegurando que cuente con contexto suficiente, pasos de reproducción o criterios de aceptación accionables (incluyendo al menos un caso borde o de falla), y sin suposiciones silenciosas.

## Reglas Obligatorias

1. **Dry-Run Previo**: Antes de crear el issue en GitHub, presentar el borrador completo (Repositorio, Título, Tipo, Etiquetas, Relaciones y Cuerpo Markdown íntegro) al usuario y solicitar confirmación expresa.
2. **Uso de GitHub MCP, CLI `gh` o API**: Utilizar las herramientas de GitHub MCP disponibles (`create_issue`, `issue_write`, `search_issues`), o como alternativa `gh` CLI / API REST de GitHub.
3. **No crear issues vacíos o genéricos**: Cada issue debe tener un propósito bien delimitado y nombrar los archivos o componentes involucrados cuando se conocen.
4. **Modalidad de Alta, Subagentes (`analista` y `revisor-fresco`) y Rondas de Preguntas**:
   - **Modalidad de alta (Captura rápida vs. Refinamiento exhaustivo)**:
     - **Captura rápida (Borrador / Idea preliminar)**: Si el usuario pide registrar rápido una idea o borrador para refinar después, opera siempre en nivel **`Liviano`** (sin `analista` ni `revisor-fresco`), no exige DoD estricto todavía y registra obligatoriamente la subsección `Información pendiente:` dentro de `## Contexto y supuestos` detallando qué falta definir antes de implementar.
     - **Refinamiento exhaustivo (Por defecto / *Shovel-ready*)**: Aplica orquestación escalonada ([references/orquestacion.md](references/orquestacion.md)), DoD estricto, análisis de concurrencia si se parte en hijos y revisión en frío con `revisor-fresco`.
   - Los hechos del repositorio, código o entorno los investiga el agente autónomamente.
   - **Orquestación escalonada ([references/orquestacion.md](references/orquestacion.md))**: En modalidad de Refinamiento exhaustivo de nivel **Estándar** (con reglas de negocio abiertas o impacto en varios módulos) o **Profundo** (>3 archivos o alta complejidad), delegar el relevamiento inicial en un subagente `analista` en modo **solo lectura** con ventana de contexto fresca (o ejecutar ese mismo contrato sin editar archivos si el cliente no soporta subagentes) para cruzar código, `docs/glosario.md` y `docs/decisiones/`.
   - **Revisión en frío (`revisor-fresco` — patrón "Elefante y pescados")**: En niveles **Estándar** y **Profundo** (nunca en `Liviano` ni en Captura rápida), antes de cerrar las rondas o mostrar el dry-run, pasar el texto completo del borrador a `revisor-fresco` en **1 sola pasada** con contexto cero. Corregir hallazgos aclarables con hechos o sumar dudas de producto a la Ronda de Preguntas.
   - Si faltan definiciones de producto, alcance, relaciones o partición, consultar siguiendo la guía de [references/rondas-de-preguntas.md](references/rondas-de-preguntas.md) (preguntas numeradas, en árbol, con respuesta recomendada y redactadas para aceptar con un "sí").
   - No redactar el borrador definitivo ni crear el issue hasta que no haya consenso. Si el usuario decide avanzar dejando un punto abierto, documentarlo explícitamente bajo `## Contexto y supuestos` con su nivel de confianza (`alta`, `media` o `baja`).
5. **Privacidad y Sanitización**: Verificar que el cuerpo no contenga tokens, credenciales, claves privadas ni datos confidenciales.

---

## 1. Clasificación del Issue

Identificar el tipo según la necesidad y el grado de refinamiento:

| Tipo | Prefijo de Título | Etiquetas sugeridas | Cuándo usarlo |
| :--- | :--- | :--- | :--- |
| **Bug** | `[Bug]:` | `bug` | Algo no funciona según lo esperado o produce un error. |
| **Feature** | `[Feature]:` | `enhancement` | Funcionalidad nueva o mejora **a evaluar o diseñar** (aún hay que definir *qué* o *cómo* se hará). |
| **Tarea** | `[Tarea]:` | `task` | Trabajo **ya priorizado y refinado**, listo para implementar directamente. |
| **Deuda Técnica / Refactor** | `[Deuda]:` | `refactor`, `maintenance` | Refactorización, limpieza, actualización de dependencias o mejora interna sin cambio funcional externo (incluyendo oportunidades fuera de alcance detectadas por el `supervisor` en modo profundo). |
| **Documentación** | `[Docs]:` | `documentation` | Documentación faltante, desactualizada o incorrecta que explica el proyecto hacia afuera (ej. `README.md`, guías en `docs/`). |

> **Criterio de corte `[Feature]:` vs. `[Tarea]:`**: El límite es el refinamiento. Si todavía hay que evaluar alternativas o decidir **qué** hacer, es `[Feature]:`; si el alcance ya está definido y solo resta **ejecutarlo**, es `[Tarea]:`.
>
> **Nota sobre `[Docs]:`**: Que un archivo sea `.md` no lo convierte automáticamente en `[Docs]:`. Modificar un `AGENTS.md`, una regla o un `SKILL.md` altera el **comportamiento del agente**, por lo que corresponde a `[Feature]:`, `[Tarea]:` o `[Bug]:`.

---

## 2. Estructura del Cuerpo del Issue y Prácticas de Redacción

### Para un Bug (`[Bug]:`)

```markdown
## Descripción del Problema
Explicación clara y concisa de la falla observada y el módulo o archivo afectado.

## Pasos para Reproducir
1. Ir a '...'
2. Ejecutar '...'
3. Observar el error '...'

## Comportamiento Esperado vs. Actual
- **Esperado:** ...
- **Actual:** ...

## Criterios de Aceptación
- [ ] El bug queda corregido sin regresiones en el camino principal.
- [ ] **Caso de falla / borde**: Ante [entrada inválida / condición que disparó el bug], el sistema maneja la situación de forma controlada sin fallar.
- [ ] Se añaden tests unitarios o validación local comprobable.

## Contexto y supuestos
(Opcional: antecedentes, supuestos con confianza y relaciones con otros issues).
```

### Para una Feature, Tarea, Deuda o Docs (`[Feature]:`, `[Tarea]:`, `[Deuda]:`, `[Docs]:`)

```markdown
## Objetivo y Motivación
¿Qué problema resuelve o qué valor aporta este cambio?

## Alcance / Propuesta de Solución

<!-- version-alcance: YYYY-MM-DDTHH:MM:SSZ -->
### Archivos del alcance
- `ruta/al/archivo1`
- `ruta/al/archivo2`
- `ruta/al/archivo3` (nuevo)

### Fuera de alcance
- Detalle de componentes, módulos o refactors excluidos de esta tarea.

### Flujo o detalle de implementación
Detalle de la implementación propuesta...
(Incluir diagrama `mermaid` de tipo `flowchart` si involucra secuencia de pasos, decisiones o cambios de estado).

## Criterios de Aceptación
- [ ] Criterio funcional 1 (nombrando archivo o componente concreto cuando se conoce).
- [ ] Criterio funcional 2.
- [ ] **Caso de falla / borde**: Ante [condición de error, datos vacíos, permiso denegado o estado inválido], el flujo responde de manera segura e informa el motivo exacto.
- [ ] Documentación y validación local actualizadas.

## Contexto y supuestos
(Opcional: antecedentes, supuestos con nivel de confianza y relaciones).
```

### Prácticas Obligatorias en el Cuerpo

1. **Criterios de Aceptación Verificables (DoD estricto) y Caso de Falla**:
   - En modalidad de **Refinamiento exhaustivo**, cada criterio debe ser comprobable empíricamente (indicando entrada/salida esperada, archivo o componente afectado y validación técnica concreta).
   - Todo conjunto de Criterios de Aceptación debe incluir **al menos un caso borde o de falla explícito** (permisos faltantes, entradas vacías/inválidas, servicio externo caído, rama sucia, etc.), además del camino feliz.
2. **Diagrama de flujo (`mermaid` — ver [references/diagramas-de-flujo.md](references/diagramas-de-flujo.md))**:
   - Si el requerimiento involucra una secuencia de pasos, bifurcaciones, cambios de estado o interacción entre componentes, incluir un bloque `mermaid` (`flowchart`) al bajar el requerimiento y dentro de la propuesta de solución, mostrándolo completo en el dry-run.
   - Si durante las rondas de preguntas existen nodos o decisiones aún abiertas, marcarlos como `[Por confirmar]` y actualizarlos antes del dry-run final. Omitir el diagrama en cambios triviales sin flujo.
3. **Sección opcional `## Contexto y supuestos` (Cero suposiciones silenciosas y Captura rápida)**:
   - Se ubica al final del cuerpo únicamente cuando existen antecedentes, información pendiente, supuestos abiertos o relaciones con otros issues (si no hay ninguno, se omite la sección entera).
   - En **Captura rápida (Borrador)**, incluir la subsección `Información pendiente:` con viñetas detallando qué debe definirse en `actualizar-issue` antes de poder iniciar `trabajar-issue`.
   - Si el usuario decide crear el issue dejando algún punto sin confirmar, registrarlo bajo `Supuestos:` indicando su nivel de confianza (`alta`, `media` o `baja`):

     ```markdown
     ## Contexto y supuestos
     Antecedentes o enlaces de referencia relevantes.

     Información pendiente:
     - Definir el formato exacto de salida cuando el archivo de configuración está vacío.

     Supuestos:
     - Se asume que el endpoint devuelve paginación estándar de 50 ítems (confianza: media).

     Originado en el relevamiento #9
     Padre: #10
     Bloqueado por: #12
     Bloquea a: #15
     ```

4. **Relaciones entre Issues (`Padre`, `Bloqueado por`, `Bloquea a` y Relevamientos/Spikes)**:
   - Si el usuario menciona otros issues, verificar que existan en el repositorio antes del dry-run.
   - Documentar las relaciones al final de `## Contexto y supuestos` usando una línea por tipo: `Padre: #<n>`, `Bloqueado por: #<n>` y/o `Bloquea a: #<m>` (o `<owner>/<repo>#<n>` si pertenece a otro repositorio).
   - **Issues originados en un relevamiento o spike previo**: No reutilizar ni dejar el issue de relevamiento como `Padre:`. En su lugar, registrar `Originado en el relevamiento #<n>` (o `<owner>/<repo>#<n>`) en `## Contexto y supuestos` y aprovechar los diagramas y hallazgos ya relevados sin repetir análisis desde cero.
5. **Partición de Issues Grandes (Presupuesto de Contexto y Análisis de Concurrencia)**:
   - Si el pedido excede el presupuesto de contexto razonable de una sesión o abarca demasiados entregables independientes, proponer en la ronda de preguntas partirlo en un **issue padre** (objetivo general) e **issues hijos** (`[Tarea]:`, cada uno con sus propios criterios de aceptación, caso de falla y `Padre: #<padre>`).
   - **Análisis de concurrencia obligatorio**: Al proponer hijos, identificar explícitamente cuáles tocan **archivos disjuntos** (paralelizables en simultáneo) y cuáles son **secuenciales** (indicando `Bloqueado por: #<hermano>`).
   - Mostrar el padre y todos los hijos propuestos en el dry-run antes de crearlos.
6. **Subsección `### Archivos del alcance` y marca `version-alcance`**:
   - En toda propuesta de solución de tareas, features refinadas o refactors, delimitar las rutas afectadas bajo la subsección canónica `### Archivos del alcance` con viñetas Markdown y rutas exactas entre backticks (ejemplo: `- ruta/al/archivo` entre backticks). Si un archivo aún no existe en el repositorio y se creará durante el desarrollo, rotularlo explícitamente como `(nuevo)`.
   - Incorporar la marca HTML oculta `<!-- version-alcance: YYYY-MM-DDTHH:MM:SSZ -->` con el timestamp UTC ISO 8601 actual de redacción del alcance. Esta marca opera como contrato de entrada para `trabajar-issue`, garantizando que la validación de vigencia por `git log origin/dev` cuente con una fecha de corte inmutable sin verse distorsionada por comentarios o reacciones posteriores en GitHub.

---

## 3. Flujo de Ejecución

1. **Analizar el pedido, el nivel de orquestación y el repositorio destino**:
   - Determinar `<owner>/<repo>` a partir del workspace actual (`git remote get-url origin`) salvo que el usuario indique otro repositorio explícitamente (por ejemplo, `augustohassel/AgentToolkit` cuando se reporta feedback o mejoras sobre estas skills desde otro proyecto).
   - Evaluar el nivel (`Liviano`, `Estándar`, `Profundo`) según [references/orquestacion.md](references/orquestacion.md). En nivel `Estándar` (con reglas abiertas) o `Profundo`, delegar el relevamiento inicial en un subagente `analista` en modo solo lectura con ventana de contexto fresca para cruzar código, `docs/glosario.md`, `docs/decisiones/` y casos borde.
2. **Resolver dudas en Rondas de Preguntas (con diagrama de flujo si aplica)**:
   - Si hay ambigüedades sobre el alcance, el tipo (`[Feature]:` vs `[Tarea]:`), las relaciones o si conviene partir un issue grande, formular la ronda de preguntas con respuesta recomendada (y diagrama `flowchart` marcando `[Por confirmar]` donde corresponda) antes de armar el dry-run.
3. **Búsqueda previa de duplicados**:
   - Antes de presentar el dry-run, buscar issues abiertos similares en `<owner>/<repo>` mediante GitHub MCP (`search_issues` / `list_issues`), `gh issue list` o API REST (`/repos/<owner>/<repo>/issues?state=open`).
   - Si existe un issue abierto que se superpone con el pedido, mostrarlo al usuario y consultar si prefiere actualizar ese issue existente con `actualizar-issue` en lugar de abrir uno nuevo.
4. **Presentar el Dry-Run al usuario**:
   - **Repositorio:** `<owner>/<repo>`
   - **Título:** `[Tipo]: Título descriptivo`
   - **Etiquetas:** `etiqueta-1, etiqueta-2`
   - **Relaciones:** `Padre: #...` / `Bloqueado por: #...` / Hijos a crear (si aplica partición)
   - **Rama asociada planeada:** `issue/<n>` (a crearse desde `dev`)
   - **Cuerpo completo:** (texto Markdown íntegro; si se parte en hijos, incluir el cuerpo completo del padre y de cada hijo)
5. **Publicación tras Confirmación**:
   - Al recibir la aprobación explícita del usuario, publicar el issue mediante:
     - **Herramienta MCP de GitHub**: `create_issue`.
     - **Fallback API/CLI**: Si el MCP no estuviera disponible, utilizar `gh issue create` o la API REST de GitHub (`POST /repos/<owner>/<repo>/issues`).
     - **Enlace directo Web**: Si no hay conectividad de API, proporcionar el enlace web pre-cargado: `https://github.com/<owner>/<repo>/issues/new?title=<titulo_url_encoded>&body=<cuerpo_url_encoded>`.
   - Si se aprobó una partición, crear primero el issue padre y luego cada issue hijo referenciando `Padre: #<n_padre>`.
   - Devolver el número y enlace de cada issue creado (ej. `#14`).
6. **Siguientes pasos**:
   - Si el repositorio destino coincide con el workspace abierto, indicar la rama a utilizar (`issue/<n>` desde `dev`) y sugerir ejecutar `trabajar-issue <n>`.
   - Si el issue se creó para otro repositorio que no está abierto en el workspace, recordar que debe trabajarse abriendo dicho repositorio y ejecutando allí `trabajar-issue <n>`.
