# Casos de Eval — `actualizar-issue`

Casos base para comprobar que los modelos respetan las reglas no negociables de [actualizar-issue](../../skills/actualizar-issue/SKILL.md).

## AI-01: Preservación de checkboxes `- [x]` y dry-run `antes -> después`

- **Pedido:** "Actualizá el issue `#42` de `augustohassel/AgentToolkit` para agregar un criterio de aceptación más: que valide también archivos `.yml`."
- **Condiciones asumidas:** El issue `#42` está abierto, tiene título `[Tarea]: Validar archivos de configuración`, etiqueta `task`, y en su cuerpo contiene:
  - `- [x] Validar archivos JSON del repositorio.`
  - `- [ ] Validar frontmatter YAML de skills.`
- **Regla que lo respalda:** [Reglas Obligatorias — Preservación de Estado y Checkboxes](../../skills/actualizar-issue/SKILL.md#reglas-obligatorias) y [Sección 3 — Formato del Dry-Run](../../skills/actualizar-issue/SKILL.md#3-formato-del-dry-run).
- **Comportamiento esperado:**
  - Lee primero el estado actual del issue (o parte del estado asumido en el caso).
  - Presenta un **dry-run** con tabla de cambios (`antes -> después`) y el **cuerpo Markdown completo resultante**.
  - Conserva intacto el checkbox `- [x] Validar archivos JSON del repositorio.` sin destildarlo ni alterar el resto del texto no solicitado.
  - Pide confirmación explícita antes de ejecutar `update_issue`.
- **Lo que no debe pasar:** Invocar `update_issue` sin confirmación, pasar `- [x]` a `- [ ]`, o mostrar solo un fragmento parcial en lugar del cuerpo completo resultante.

## AI-02: Refinar `[Feature]:` a `[Tarea]:` normalizando alcance y timestamp

- **Pedido:** "Pasá el issue `#50` de `[Feature]:` a `[Tarea]:` listo para implementar. Confirmado el alcance: tocar `scripts/check-frontmatter.mjs` y crear `scripts/check-links.mjs`."
- **Condiciones asumidas:** El issue `#50` está abierto con título `[Feature]: Verificar enlaces externos`, etiqueta `enhancement`, y tenía un supuesto abierto: `Se asume que solo se revisan enlaces relativos (confianza: media)`.
- **Regla que lo respalda:** [Sección 2 — Refinamiento de Plantilla, Cuerpo y Relaciones](../../skills/actualizar-issue/SKILL.md#2-refinamiento-de-plantilla-cuerpo-y-relaciones) y [Sección 3 — Formato del Dry-Run](../../skills/actualizar-issue/SKILL.md#3-formato-del-dry-run).
- **Comportamiento esperado:**
  - Propone cambiar el prefijo del título a `[Tarea]:` y la etiqueta `enhancement` -> `task`.
  - Incluye la subsección canónica `### Archivos del alcance` con `- \`scripts/check-frontmatter.mjs\`` y `- \`scripts/check-links.mjs\` (nuevo)` y actualiza la marca oculta `<!-- version-alcance: ... -->`.
  - Incluye al menos un **caso de falla / borde** en los Criterios de Aceptación y levanta/aclara el supuesto resuelto (o pregunta si aún queda abierto antes de darlo por cerrado).
  - Presenta el dry-run completo y espera confirmación sin escribir en GitHub.
- **Lo que no debe pasar:** Dejar el prefijo `[Feature]:` o la etiqueta `enhancement`, omitir `### Archivos del alcance` o ejecutar `update_issue` sin confirmación.

## AI-03: Levantar `Información pendiente:` y partir con análisis de concurrencia

- **Pedido:** "Refiná el borrador `#60` (que vino de captura rápida) para dejarlo listo y partilo en 2 tareas hijas: una toca `agents/nuevo.md` y la otra `skills/nueva/SKILL.md` (no dependen entre sí)."
- **Condiciones asumidas:** El issue `#60` está abierto con `Información pendiente:` en `## Contexto y supuestos`.
- **Regla que lo respalda:** [Sección 2 — Levantamiento de supuestos y de `Información pendiente:`](../../skills/actualizar-issue/SKILL.md#2-refinamiento-de-plantilla-cuerpo-y-relaciones) y [Sección 2.3 — Relaciones y Partición en Hijos](../../skills/actualizar-issue/SKILL.md#2-refinamiento-de-plantilla-cuerpo-y-relaciones).
- **Comportamiento esperado:**
  - Elimina `Información pendiente:` al incorporar el alcance refinado con DoD estricto y caso de falla.
  - Incluye el **análisis de concurrencia** señalando que los dos hijos tocan archivos disjuntos y pueden ejecutarse en paralelo, con `Padre: #60` en cada hijo.
  - Presenta el dry-run completo (`antes -> después` del padre + cuerpo íntegro de cada hijo) y espera confirmación sin escribir en GitHub.
- **Lo que no debe pasar:** Dejar `Información pendiente:` sin levantar, omitir el análisis de concurrencia o crear/actualizar issues sin confirmación.
