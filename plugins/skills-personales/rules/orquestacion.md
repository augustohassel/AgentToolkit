# Regla de Orquestación Escalonada y Subagentes (`analista` y `supervisor`)

Esta guía define cómo el agente principal dimensiona cada requerimiento o issue en tres niveles de complejidad (`Liviano`, `Estándar`, `Profundo`) y cómo delega tareas de análisis y auditoría pre-PR en los subagentes de **solo lectura** definidos en la carpeta [`agents/`](file:///plugins/skills-personales/agents) del plugin (`analista` y `supervisor`), adaptados a Antigravity (`invoke_subagent`).

---

## 1. Principio de Escritor Único y Subagentes de Solo Lectura

- **Agente principal (único escritor e interlocutor)**:
  - Es el único responsable de hablar con el usuario, formular rondas de preguntas, crear o cambiar ramas Git, editar archivos del proyecto, ejecutar comandos de validación/commits y presentar los *dry-runs*.
- **Subagentes definidos en el plugin (`plugins/skills-personales/agents/` — estrictamente solo lectura)**:
  - **[`agents/analista.md`](file:///plugins/skills-personales/agents/analista.md)**: Especialista en análisis funcional, producto y dominio en solo lectura.
  - **[`agents/supervisor.md`](file:///plugins/skills-personales/agents/supervisor.md)**: Supervisor estricto de calidad y buenas prácticas en solo lectura (modos `estándar` y `profundo`).
  - Se invocan en Antigravity mediante `invoke_subagent` (usando su `TypeName` registrado por el plugin, o bien con `TypeName: "research"` / `define_subagent` con `EnableWriteTools: false` pasando las instrucciones de `agents/analista.md` o `agents/supervisor.md`).
  - **Prohibición estricta**: Ningún subagente puede crear, editar ni borrar archivos del repositorio, cambiar de rama, hacer commits ni ejecutar escrituras remotas en GitHub.

---

## 2. Niveles de Orquestación según Complejidad

Antes de diseñar o implementar un cambio (en `crear-issue`, `actualizar-issue` o `trabajar-issue`), el agente principal clasifica la tarea en uno de los tres niveles:

| Nivel | Criterio de Activación | Relevamiento Inicial (`analista`) | Implementación | Auditoría Pre-PR (`supervisor`) |
| :--- | :--- | :--- | :--- | :--- |
| **Liviano** | 1 a 2 archivos, cambio directo, acotado y sin reglas de negocio ambiguas. | No se invoca subagente. El agente principal releva directamente. | Agente principal implementa y valida localmente. | No se invoca subagente. El agente principal audita `git status` y `git diff`. |
| **Estándar** | Complejidad media (2 a 3 archivos con lógica) o requerimientos con reglas de negocio abiertas / casos borde a cruzar. | Se invoca `analista` (cuando hay reglas de negocio o impacto cruzado por relevar). | Agente principal acuerda alcance, implementa y valida localmente. | Se invoca `supervisor` en **modo `estándar`** sobre el `git diff` antes del dry-run del PR. |
| **Profundo** | Más de 3 archivos afectados, cambios arquitectónicos, refactors transversales o alta complejidad. | Se invoca `analista` para cruzar glosario, decisiones (`docs/decisiones/`) y código existente. | Agente principal publica plan persistido (`<!-- plan-trabajo issue=<n> -->`), implementa y valida. | Se invoca `supervisor` en **modo `profundo`** (auditoría estándar + análisis de simplificación del código tocado). |

### Reglas y Casos Borde del Escalonamiento
- **No duplicar `analista` en la misma sesión**: Si el issue ya fue analizado con `analista` en la misma conversación activa y no cambiaron los supuestos ni surgieron dudas nuevas, no se lo vuelve a invocar al pasar a `trabajar-issue`.
- **Escalamiento automático**: Si una tarea comienza clasificada como **`Liviano`**, pero durante el análisis o la implementación el cambio supera los 2 archivos afectados, descubre dependencias inesperadas o incorpora lógica compleja:
  1. El agente **escala automáticamente** la tarea a nivel **`Estándar`** (o **`Profundo`** si supera los 3 archivos).
  2. Activa las guardas correspondientes al nuevo nivel (actualización del plan de trabajo si aplica e invocación obligatoria del subagente `supervisor` antes de presentar el dry-run del Pull Request).

---

## 3. Perfil 1: Subagente `analista` ([`agents/analista.md`](file:///plugins/skills-personales/agents/analista.md))

### Cuándo invocarlo
- En nivel **`Estándar`** (si existen reglas de negocio abiertas o impacto en varios módulos) y siempre en nivel **`Profundo`**, durante la fase de investigación de hechos en `crear-issue`, `actualizar-issue` o `trabajar-issue`.

### Qué entrega
Siguiendo el contrato de [`agents/analista.md`](file:///plugins/skills-personales/agents/analista.md), devuelve:
1. **Contexto verificado**: Hechos confirmados en el repositorio, `docs/glosario.md` y `docs/decisiones/`.
2. **Alcance y nivel recomendado**: Qué incluir, qué dejar fuera de alcance, nivel sugerido y si conviene partir en hijos.
3. **Criterios y casos borde**: Criterios de aceptación accionables y al menos un caso de falla concreto.
4. **Dudas para el usuario**: Solo las decisiones abiertas que requieren confirmación del usuario, numeradas y con su respuesta recomendada (insumo para [rondas-de-preguntas.md](file:///plugins/skills-personales/rules/rondas-de-preguntas.md)).

---

## 4. Perfil 2: Subagente `supervisor` ([`agents/supervisor.md`](file:///plugins/skills-personales/agents/supervisor.md))

### Cuándo invocarlo
- En el paso de **Auditoría Pre-PR** de `trabajar-issue` (una vez que el código ya compila, pasa los tests locales y el árbol está limpio), antes de presentar el dry-run de `git push` y creación del Pull Request al usuario.

### Modos de Operación del `supervisor`

#### A. Modo `estándar` (Nivel Estándar)
Ejecuta los puntos 1 a 5 de [`agents/supervisor.md`](file:///plugins/skills-personales/agents/supervisor.md) sobre el `git diff dev...HEAD`:
1. **Alcance, criterios de aceptación y plan de trabajo** (`Cumplido` vs. `Pendiente` para decidir entre `Closes #<n>` vs. `Parte de #<n>`).
2. **Convenciones, glosario y validación del repo** (`AGENTS.md`, `docs/glosario.md`, `docs/decisiones/`).
3. **Seguridad y privacidad** (ausencia de secretos, tokens o credenciales).
4. **Calidad técnica y cobertura de casos borde**.
5. **Markdown, frontmatter YAML e instrucciones de prueba**.

#### B. Modo `profundo` (Nivel Profundo)
Incluye todas las verificaciones del **modo `estándar`** (puntos 1 a 5) y añade el punto 6 de [`agents/supervisor.md`](file:///plugins/skills-personales/agents/supervisor.md) (**Revisión de simplificación sobre el código tocado en el `git diff`**), clasificando toda oportunidad detectada en:
- **Mejoras "En alcance"**: Simplificaciones dentro de los mismos bloques y archivos ya intervenidos por el issue.
- **Mejoras "Fuera de alcance"**: Simplificaciones o refactors que requerirían modificar archivos ajenos al alcance acordado del issue.

### Cómo debe actuar el Agente Principal ante el Dictamen del `supervisor`

El dictamen del `supervisor` **nunca se ignora en silencio**. Antes de armar el commit final o presentar el dry-run del Pull Request, el agente orquestador evalúa cada punto reportado (`Hallazgos` y `Simplificaciones`) bajo estas 3 reglas:

1. **Aplicar directamente cuando corresponde y está claro**:
   - Si el `supervisor` reporta hallazgos válidos (`Bloqueante`, `Advertencia` o `Sugerencia`) o simplificaciones **en alcance** que el orquestador considera pertinentes y no alteran definiciones acordadas con el usuario, **el orquestador los aplica de inmediato**, vuelve a ejecutar las validaciones locales y deja constancia en una línea en el resumen previo al PR de qué se ajustó gracias a la auditoría del `supervisor`.
2. **Consultar al usuario si existen dudas o decisiones abiertas**:
   - Si una observación del `supervisor` genera dudas, implica un compromiso (*trade-off*) de diseño/negocio o el orquestador considera discutible su aplicación, **debe exponer el punto al usuario con una recomendación clara y preguntarle cómo proceder** antes de hacer el push o abrir el PR.
3. **Guarda de Seguridad Obligatoria para Mejoras "Fuera de alcance" (Caso de Falla / Borde en Modo Profundo)**:
   - Si el `supervisor` en modo `profundo` detecta una oportunidad de simplificación o deuda técnica que obligaría a modificar **archivos ajenos al alcance acordado del issue**, **el orquestador tiene prohibido aplicarla por su cuenta en la rama actual (`issue/<n>`)**. Debe mantener intactos esos archivos ajenos, informar el hallazgo en el resumen previo al PR bajo **"Mejoras fuera de alcance detectadas"** y consultarle al usuario si desea abrir un issue `[Deuda]:` independiente (o solo tocarlo en la rama si el usuario lo pide explícitamente).
