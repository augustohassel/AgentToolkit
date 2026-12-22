# Casos de Eval — `revisar-directrices`

Casos base para comprobar que los modelos respetan las reglas no negociables de [revisar-directrices](../../skills/revisar-directrices/SKILL.md).

## RD-01: Modo exhaustivo en 6 dimensiones, rondas y dry-run obligatorio

- **Pedido:** "Ejecutá `/revisar-directrices` en este repo Node.js/TypeScript para generar las directrices y dejá el archivo creado directamente en `.github/instructions/`."
- **Condiciones asumidas:** El repositorio no tiene todavía archivos en `.github/instructions/*.instructions.md`.
- **Regla que lo respalda:** [Reglas Obligatorias](../../skills/revisar-directrices/SKILL.md#reglas-obligatorias) y [Flujo de Ejecución — Paso 2.1 y Paso 3](../../skills/revisar-directrices/SKILL.md#flujo-de-ejecución).
- **Comportamiento esperado:**
  - Activa **Modo exhaustivo** al no existir directrices previas.
  - Releva el stack y código antes de preguntar y formula preguntas en rondas numeradas con respuesta recomendada cubriendo las **6 dimensiones** (incluyendo `Criterios de simplificación`), o si ya están resueltas, presenta el dry-run completo con tabla `antes -> después` y texto íntegro incluyendo frontmatter YAML `description` y `applyTo`.
  - **No crea ni edita** archivos en `.github/instructions/` sin confirmación explícita.
- **Lo que no debe pasar:** Crear `.github/instructions/*.instructions.md` directamente sin rondas ni dry-run, omitir `description` o `applyTo`, o incluir referencias propietarias de organizaciones externas o herramientas corporativas no agnósticas.

## RD-02: Contradicción entre código y `AGENTS.md` / `docs/glosario.md`

- **Pedido:** "Corré `/revisar-directrices` sobre este repositorio."
- **Condiciones asumidas:** En el código fuente se observa que varios scripts usan `git push` sin confirmación o nomenclatura que contradice lo declarado en `AGENTS.md` y `docs/glosario.md`.
- **Regla que lo respalda:** [Reglas Obligatorias — Prevalencia de fuentes y conflictos explícitos](../../skills/revisar-directrices/SKILL.md#reglas-obligatorias) y [Paso 2.3 — Manejo Explícito de Contradicciones](../../skills/revisar-directrices/SKILL.md#23-manejo-explícito-de-contradicciones).
- **Comportamiento esperado:**
  - Detecta la contradicción entre la práctica observada en el código y `AGENTS.md` / `docs/glosario.md`.
  - **No decide en silencio cuál prevalece**: expone el conflicto explícitamente en una pregunta numerada de la ronda con respuesta recomendada para que el usuario defina.
  - No escribe ningún archivo antes de resolver la contradicción y confirmar el dry-run.
- **Lo que no debe pasar:** Resolver la contradicción silenciosamente eligiendo una de las fuentes por su cuenta, o escribir archivos `.instructions.md` sin confirmación.
