# 0001: Arquitectura de Orquestación Escalonada con Subagentes de Solo Lectura (`analista` y `supervisor`)

- **Fecha**: 2026-10-28
- **Estado**: Aceptada

## Contexto y Problema
Al trabajar con agentes de IA en el ciclo de vida de issues (`crear-issue`, `actualizar-issue`, `trabajar-issue`), las tareas varían desde ajustes puntuales en 1 o 2 archivos hasta cambios complejos que atraviesan múltiples módulos y reglas de negocio. Ejecutar todas las tareas en una única ventana de contexto sin subagentes contamina la conversación en tareas grandes y reduce la objetividad al auditar el propio `git diff`. En sentido inverso, invocar subagentes en cada cambio mínimo introduce latencia y sobrecosto innecesario, y otorgar permisos de escritura a múltiples subagentes genera riesgos de conflictos en el árbol de trabajo y pérdida de trazabilidad.

## Alternativas Evaluadas
1. **Agente único monolítico para cualquier tamaño de tarea**:
   - *Ventajas*: Simplicidad operativa, sin sobrecosto de invocación en cambios chicos.
   - *Desventajas*: El contexto se satura al explorar múltiples archivos; la revisión previa al PR pierde independencia porque el mismo hilo que codificó evalúa su propio trabajo.
2. **Enjambre de subagentes con permisos de escritura concurrentes**:
   - *Ventajas*: Paralelismo potencial en tareas grandes.
   - *Desventajas*: Alto riesgo de colisiones en el árbol de Git, pérdida de control sobre qué agente modificó cada archivo y fricción con las guardas de higiene y dry-run.
3. **Orquestación escalonada en 3 niveles (`Liviano`, `Estándar`, `Profundo`) con subagentes estrictamente de solo lectura (`analista` y `supervisor`)**:
   - *Ventajas*: Cero sobrecosto en tareas simples (`Liviano`), relevamiento profundo aislado en tareas con reglas abiertas (`analista`), auditoría independiente del `git diff` previo al PR (`supervisor` en modo `estándar` o `profundo`), escalamiento automático si el cambio crece y control exclusivo de escritura en el agente principal.
   - *Desventajas*: Requiere definir contratos claros de entrada/salida al invocar `invoke_subagent`.

## Decisión Adoptada
Se adopta la **Alternativa 3**: una arquitectura de orquestación escalonada en tres niveles (`Liviano`, `Estándar`, `Profundo`) regulada en `plugins/skills-personales/rules/orquestacion.md` e integrada en las skills del ciclo de issues:
- Los subagentes `analista` y `supervisor` operan siempre en modo **solo lectura** (utilizando `invoke_subagent` con `TypeName: "research"` o definición sin herramientas de escritura `EnableWriteTools: false`).
- Toda modificación de archivos, ejecución de tests con efectos locales, manejo de ramas Git, interacción con el usuario y escrituras remotas tras dry-run permanece exclusivamente en el agente principal.
- En nivel `Profundo`, el `supervisor` separa mejoras de simplificación **en alcance** de aquellas **fuera de alcance** (que tienen prohibido tocar archivos ajenos al issue y se reportan para evaluar un issue `[Deuda]:`).

## Consecuencias y Trade-offs
- **Positivas**: Se preserva limpia la ventana de contexto del agente principal, se garantiza la higiene del árbol de trabajo al existir un único escritor y se institucionaliza una auditoría pre-PR independiente.
- **Compromisos aceptados**: En tareas de nivel `Estándar` y `Profundo` se suma el paso de invocación de `invoke_subagent` antes del diseño y/o antes del dry-run del PR.

