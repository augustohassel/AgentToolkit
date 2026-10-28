# Regla de Orquestación Escalonada y Subagentes (`analista` y `supervisor`)

Esta guía define cómo el agente principal dimensiona cada requerimiento o issue en tres niveles de complejidad (`Liviano`, `Estándar`, `Profundo`) y cómo delega tareas de análisis y auditoría pre-PR en subagentes de **solo lectura** adaptados a Antigravity (`invoke_subagent`).

---

## 1. Principio de Escritor Único y Subagentes de Solo Lectura

- **Agente principal (único escritor e interlocutor)**:
  - Es el único responsable de hablar con el usuario, formular rondas de preguntas, crear o cambiar ramas Git, editar archivos del proyecto, ejecutar comandos de validación/commits y presentar los *dry-runs*.
- **Subagentes (`analista` y `supervisor` — estrictamente solo lectura)**:
  - Se invocan en Antigravity mediante la herramienta `invoke_subagent` utilizando el subagente nativo `TypeName: "research"` (que opera en un sandbox de solo lectura) o definiendo un subagente de sesión con `define_subagent` (`EnableWriteTools: false`).
  - **Prohibición estricta**: Ningún subagente puede crear, editar ni borrar archivos del repositorio, cambiar de rama, hacer commits ni ejecutar escrituras remotas en GitHub.

---

## 2. Niveles de Orquestación según Complejidad

Antes de diseñar o implementar un cambio (en `crear-issue`, `actualizar-issue` o `trabajar-issue`), el agente principal clasifica la tarea en uno de los tres niveles:

| Nivel | Criterio de Activación | Relevamiento Inicial (`analista`) | Implementación | Auditoría Pre-PR (`supervisor`) |
| :--- | :--- | :--- | :--- | :--- |
| **Liviano** | 1 a 2 archivos, cambio directo, acotado y sin reglas de negocio ambiguas. | No se invoca subagente. El agente principal releva directamente. | Agente principal implementa y valida localmente. | No se invoca subagente. El agente principal audita `git status` y `git diff`. |
| **Estándar** | Complejidad media (2 a 3 archivos con lógica) o requerimientos con reglas de negocio abiertas / casos borde a cruzar. | Se invoca `analista` (cuando hay reglas de negocio o impacto cruzado por relevar). | Agente principal acuerda alcance, implementa y valida localmente. | Se invoca `supervisor` en **modo `estándar`** sobre el `git diff` antes del dry-run del PR. |
| **Profundo** | Más de 3 archivos afectados, cambios arquitectónicos, refactors transversales o alta complejidad. | Se invoca `analista` para cruzar glosario, decisiones (`docs/decisiones/`) y código existente. | Agente principal publica plan persistido (`<!-- plan-trabajo issue=<n> -->`), implementa y valida. | Se invoca `supervisor` en **modo `profundo`** (auditoría estándar + análisis de simplificación del código tocado). |

### Escalamiento Automático
- Si una tarea comienza clasificada como **`Liviano`**, pero durante el análisis o la implementación el cambio supera los 2 archivos afectados, descubre dependencias inesperadas o incorpora lógica compleja:
  1. El agente **escala automáticamente** la tarea a nivel **`Estándar`** (o **`Profundo`** si supera los 3 archivos).
  2. Activa las guardas correspondientes al nuevo nivel (actualización del plan de trabajo si aplica e invocación obligatoria del subagente `supervisor` antes de presentar el dry-run del Pull Request).

---

## 3. Perfil 1: Subagente `analista` (Relevamiento y Casos Borde)

### Cuándo invocarlo
- En nivel **`Estándar`** (si existen reglas de negocio abiertas o impacto en varios módulos) y siempre en nivel **`Profundo`**, durante la fase de investigación de hechos en `crear-issue`, `actualizar-issue` o `trabajar-issue`.

### Cómo invocarlo en Antigravity
Usar `invoke_subagent` con:
- `TypeName`: `"research"`
- `Role`: `"Analista de Requerimientos y Dominio"`
- `Prompt`: Instrucciones claras indicando el objetivo del issue/pedido y solicitando:
  1. Cruzar el pedido contra `docs/glosario.md` y `docs/decisiones/` para detectar posibles contradicciones terminológicas o arquitectónicas.
  2. Inspeccionar los archivos y módulos involucrados en el repositorio.
  3. Identificar **casos borde o de falla** concretos (entradas inválidas, estados inconsistentes, permisos, errores de red/API).
  4. Devolver un listado separado entre **Hechos verificados en el código** y **Decisiones abiertas para consultar al usuario** (insumo directo para armar la ronda de preguntas según [rondas-de-preguntas.md](file:///plugins/skills-personales/rules/rondas-de-preguntas.md)).

---

## 4. Perfil 2: Subagente `supervisor` (Auditoría Pre-PR y Simplificación)

### Cuándo invocarlo
- En el paso de **Auditoría Pre-PR** de `trabajar-issue` (una vez que el código ya compila, pasa los tests locales y el árbol está limpio), antes de presentar el dry-run de `git push` y creación del Pull Request al usuario.

### Modos de Operación del `supervisor`

#### A. Modo `estándar` (Nivel Estándar)
Revisa el `git diff dev...HEAD` (o los archivos modificados frente a `dev`) y verifica exclusivamente:
1. **Cumplimiento de Criterios de Aceptación**: Contrasta cada checkbox del issue contra los cambios reales del diff, indicando cuáles están `Cumplidos` y cuáles `Pendientes` (para decidir entre `Closes #<n>` vs. `Parte de #<n>`).
2. **Reglas duras y privacidad**: Verifica que no existan secretos, tokens, credenciales, archivos temporales (`.tmp`, `.new`, `.bak`), ni cambios accidentales ajenos al issue.
3. **Coherencia con Glosario y Documentación**: Verifica si se actualizaron `docs/glosario.md`, `docs/decisiones/` y tests/documentación requeridos por el issue.

#### B. Modo `profundo` (Nivel Profundo)
Incluye todas las verificaciones del **modo `estándar`** y añade una **auditoría de simplificación y calidad sobre el código tocado en el `git diff`**:
1. Analiza si el código nuevo o modificado en el diff presenta duplicación, complejidad ciclomática innecesaria, nombres confusos o acoplamiento evitable.
2. Clasifica toda oportunidad de mejora encontrada en dos categorías estrictas:
   - **Mejoras "En alcance"**: Simplificaciones dentro de los mismos bloques/archivos ya intervenidos por el issue y alineadas con su objetivo. El agente principal puede aplicarlas en la rama actual y re-ejecutar la validación local antes del PR.
   - **Mejoras "Fuera de alcance"**: Simplificaciones o refactors que requerirían modificar archivos ajenos al alcance acordado del issue o alterar contratos no relacionados.

> **Guarda de Seguridad Obligatoria (Caso de Falla / Borde en Modo Profundo)**:
> Si el `supervisor` en modo `profundo` detecta una oportunidad de simplificación o deuda técnica que obligaría a modificar **archivos ajenos al alcance acordado del issue**, **queda estrictamente prohibido aplicarla en la rama actual (`issue/<n>`)**. El agente principal debe mantener intactos esos archivos ajenos e informar el hallazgo en el resumen previo al PR bajo el apartado **"Mejoras fuera de alcance detectadas"**, para que el usuario evalúe abrir un issue `[Deuda]:` independiente.

### Cómo invocarlo en Antigravity
Usar `invoke_subagent` con:
- `TypeName`: `"research"`
- `Role`: `"Supervisor de Auditoría Pre-PR (Estándar | Profundo)"`
- `Prompt`: Incluir los Criterios de Aceptación del issue `#<n>`, la lista de archivos acordados en el alcance, el modo requerido (`estándar` o `profundo`) y pedirle que inspeccione los archivos modificados respecto de `dev` y devuelva un dictamen estructurado (`Criterios cumplidos/pendientes`, `Reglas duras/Higiene`, `Simplificaciones En Alcance` y `Simplificaciones Fuera de Alcance -> candidatas a issue [Deuda]`).

