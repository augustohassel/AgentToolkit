# 0001: Arquitectura de Orquestación Escalonada con Subagentes de Solo Lectura (`analista` y `supervisor`)

- **Fecha**: 2026-10-28 (actualizado 2026-12-21 para portabilidad multiplataforma)
- **Estado**: Aceptada

## Contexto y Problema

Al trabajar con agentes de IA en el ciclo de vida de issues (`crear-issue`, `actualizar-issue`, `trabajar-issue`), las tareas varían desde ajustes puntuales en 1 o 2 archivos hasta cambios complejos que atraviesan múltiples módulos y reglas de negocio. Ejecutar todas las tareas en una única ventana de contexto sin subagentes contamina la conversación en tareas grandes y reduce la objetividad al auditar el propio `git diff`. En sentido inverso, delegar en subagentes para cada cambio mínimo introduce latencia y sobrecosto innecesario, y otorgar permisos de escritura a múltiples subagentes genera riesgos de conflictos en el árbol de trabajo y pérdida de trazabilidad.

## Alternativas Evaluadas

1. **Agente único monolítico para cualquier tamaño de tarea**:
   - *Ventajas*: Simplicidad operativa, sin sobrecosto de delegación en cambios chicos.
   - *Desventajas*: El contexto se satura al explorar múltiples archivos; la revisión previa al PR pierde independencia porque el mismo hilo que codificó evalúa su propio trabajo.
2. **Enjambre de subagentes con permisos de escritura concurrentes**:
   - *Ventajas*: Paralelismo potencial en tareas grandes.
   - *Desventajas*: Alto riesgo de colisiones en el árbol de Git, pérdida de control sobre qué agente modificó cada archivo y fricción con las guardas de higiene y dry-run.
3. **Orquestación escalonada en 3 niveles (`Liviano`, `Estándar`, `Profundo`) con subagentes estrictamente de solo lectura (`analista` y `supervisor`)**:
   - *Ventajas*: Cero sobrecosto en tareas simples (`Liviano`), relevamiento profundo aislado en tareas con reglas abiertas (`analista`), auditoría independiente del `git diff` previo al PR (`supervisor` en modo `estándar` o `profundo`), escalamiento automático si el cambio crece y control exclusivo de escritura en el agente principal.
   - *Desventajas*: Requiere definir contratos portables de entrada/salida que funcionen tanto en clientes con perfiles nombrados de subagentes como en clientes genéricos o sin subagentes.

## Decisión Adoptada

Se adopta la **Alternativa 3**: una arquitectura de orquestación escalonada en tres niveles (`Liviano`, `Estándar`, `Profundo`) documentada en la fuente única del toolkit (`rules/orquestacion.md`, `agents/analista.md`, `agents/supervisor.md`) y replicada de forma autocontenida en las referencias locales de cada skill (`skills/*/references/orquestacion.md`, `skills/trabajar-issue/references/subagentes.md`):
- Los roles `analista` y `supervisor` operan siempre en modo **solo lectura** con una **ventana de contexto fresca**, utilizando el mecanismo de subagentes que ofrezca cada cliente (perfiles nombrados en clientes como Antigravity o Claude Code, subagentes genéricos de exploración en Copilot/Codex, o una pasada disciplinada de solo lectura en el agente principal cuando el cliente no dispone de subagentes).
- Toda modificación de archivos, ejecución de tests con efectos locales, manejo de ramas Git, interacción con el usuario y escrituras remotas tras dry-run permanece exclusivamente en el agente principal.
- En nivel `Profundo`, el `supervisor` separa mejoras de simplificación **en alcance** de aquellas **fuera de alcance** (que tienen prohibido tocar archivos ajenos al issue y se reportan para evaluar un issue `[Deuda]:`).

## Consecuencias y Trade-offs

- **Positivas**: Se preserva limpia la ventana de contexto del agente principal, se garantiza la higiene del árbol de trabajo al existir un único escritor, se institucionaliza una auditoría pre-PR independiente y los contratos son portables entre múltiples clientes de agentes.
- **Compromisos aceptados**: En tareas de nivel `Estándar` y `Profundo` se suma el paso de delegación en subagentes de solo lectura antes del diseño y/o antes del dry-run del PR.
