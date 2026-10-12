# Registro de Decisiones de Arquitectura (ADR)

Este directorio alberga los registros de decisiones arquitectónicas y técnicas adoptadas en **AgentToolkit**.

## Cuándo Crear un Registro

Se documenta una decisión únicamente si cumple simultáneamente:
1. **Es difícil de revertir**: Modificarla posteriormente acarrea un costo o refactor elevado.
2. **Sorprende sin contexto**: Un nuevo colaborador o agente no comprendería el motivo sin conocer el contexto histórico.
3. **Resultó de evaluar alternativas reales**: Hubo opciones viables en competencia y se seleccionó una con fundamentos técnicos claros.

## Plantilla

Los archivos individuales se nombran de forma secuencial: `YYYYMMDD-[nombre-descriptivo].md` o `0001-[nombre-descriptivo].md`.

```markdown
# [Identificador]: [Título de la Decisión]

- **Fecha**: YYYY-MM-DD
- **Estado**: Aceptada | Propuesta | Reemplazada

## Contexto y Problema
Descripción breve de la necesidad técnica o arquitectónica.

## Alternativas Evaluadas
1. **Alternativa A**: Ventajas y desventajas.
2. **Alternativa B**: Ventajas y desventajas.

## Decisión Adoptada
Elección realizada y argumentación técnica.

## Consecuencias y Trade-offs
Impacto en el proyecto y compromisos aceptados.
```
