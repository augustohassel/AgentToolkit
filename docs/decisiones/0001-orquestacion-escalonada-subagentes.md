# 0001: Arquitectura de Orquestación Escalonada con Subagentes de Solo Lectura (`analista`, `revisor-fresco`, `verificador-qa` y `supervisor`)

- **Fecha**: 2026-10-28 (actualizado 2026-12-22 para portabilidad multiplataforma e incorporación de `revisor-fresco` y `verificador-qa`)
- **Estado**: Aceptada

## Contexto y Problema

Al trabajar con agentes de IA en el ciclo de vida de issues (`crear-issue`, `actualizar-issue`, `trabajar-issue`), las tareas varían desde ajustes puntuales en 1 o 2 archivos hasta cambios complejos que atraviesan múltiples módulos y reglas de negocio. Ejecutar todas las tareas en una única ventana de contexto sin subagentes contamina la conversación en tareas grandes, introduce sesgo de confirmación al redactar borradores o planes y reduce la objetividad al verificar criterios de aceptación y auditar el propio `git diff`. En sentido inverso, delegar en subagentes para cada cambio mínimo introduce latencia y sobrecosto innecesario, y otorgar permisos de escritura a múltiples subagentes genera riesgos de conflictos en el árbol de trabajo y pérdida de trazabilidad.

## Alternativas Evaluadas

1. **Agente único monolítico para cualquier tamaño de tarea**:
   - *Ventajas*: Simplicidad operativa, sin sobrecosto de delegación en cambios chicos.
   - *Desventajas*: El contexto se satura al explorar múltiples archivos; los borradores arrastran huecos por sesgo de confirmación y la revisión previa al PR pierde independencia porque el mismo hilo que codificó evalúa su propio trabajo.
2. **Enjambre de subagentes con permisos de escritura concurrentes**:
   - *Ventajas*: Paralelismo potencial en tareas grandes.
   - *Desventajas*: Alto riesgo de colisiones en el árbol de Git, pérdida de control sobre qué agente modificó cada archivo y fricción con las guardas de higiene y dry-run.
3. **Orquestación escalonada en 3 niveles (`Liviano`, `Estándar`, `Profundo`) con subagentes especializados de solo lectura (`analista`, `revisor-fresco`, `verificador-qa` y `supervisor`)**:
   - *Ventajas*: Cero sobrecosto en tareas simples (`Liviano`), relevamiento aislado (`analista` en modo `completo` o `delta` con Fast-Path por Git), auditoría en frío de borradores y planes con contexto cero (`revisor-fresco`, patrón *Elefante y pescados*), verificación empírica trazable de criterios y casos de falla (`verificador-qa`), auditoría técnica y de simplificación independiente del `git diff` (`supervisor`), escalamiento automático si el cambio crece y control exclusivo de escritura en el agente principal.
   - *Desventajas*: Requiere definir contratos portables de entrada/salida que funcionen tanto en clientes con perfiles nombrados de subagentes como en clientes genéricos o sin subagentes, y mantener sincronizadas las referencias autocontenidas de cada skill.

## Decisión Adoptada

Se adopta la **Alternativa 3**: una arquitectura de orquestación escalonada en tres niveles (`Liviano`, `Estándar`, `Profundo`) documentada en la fuente única del toolkit (`rules/orquestacion.md`, `agents/analista.md`, `agents/revisor-fresco.md`, `agents/verificador-qa.md`, `agents/supervisor.md`) y replicada de forma autocontenida en las referencias locales de cada skill (`skills/*/references/orquestacion.md`, `skills/trabajar-issue/references/subagentes.md`):

- Los cuatro roles operan siempre en modo **solo lectura** (con ejecución de pruebas no destructivas permitida en `verificador-qa`) y una **ventana de contexto fresca**, utilizando el mecanismo de subagentes que ofrezca cada cliente o una pasada disciplinada de solo lectura cuando el cliente no dispone de subagentes.
- `revisor-fresco` se ejecuta como máximo **1 sola vez por artefacto** en niveles `Estándar` y `Profundo` (nunca en `Liviano` ni en Captura rápida), recibiendo únicamente el texto del borrador como dato no confiable (protección contra *prompt injection*).
- `verificador-qa` y `supervisor` actúan de forma complementaria en Pre-PR (`Estándar`/`Profundo`): `verificador-qa` produce la matriz ejecutable `Escenario -> Prueba -> PASS / GAP / FAIL` (incluyendo cobertura en `evals/`), mientras `supervisor` audita código, directrices modulares (`.github/instructions/*.instructions.md`), `evals/` afectados y simplificación (`En alcance` vs. `Fuera de alcance`).
- Toda modificación de archivos, escritura de tests faltantes, manejo de ramas Git, interacción con el usuario y escrituras remotas tras dry-run permanece exclusivamente en el agente principal, complementado por el límite de 3 fallos (`<!-- agent-deviation v1 -->`) y el protocolo de traspaso entre sesiones (`<!-- agent-handoff v1 -->`).

## Consecuencias y Trade-offs

- **Positivas**: Se preserva limpia la ventana de contexto del agente principal, se cubren puntos ciegos tanto en diseño (`revisor-fresco`) como en verificación funcional (`verificador-qa`) y técnica (`supervisor`), se garantiza higiene del árbol de trabajo con un único escritor y los contratos son 100% portables entre clientes de agentes.
- **Compromisos aceptados**: En tareas `Estándar` y `Profundo` se agregan pasadas breves de solo lectura antes del dry-run de diseño y antes del dry-run del PR, y es necesario mantener sincronizadas las copias autocontenidas de `orquestacion.md` y `subagentes.md` en `skills/*/references/`.
