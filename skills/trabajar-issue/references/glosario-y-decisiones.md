# Glosario de Dominio y Decisiones Arquitectónicas (ADRs)

## 1. Glosario (`docs/glosario.md`)

- **Actualización en tiempo real**: Cuando en el análisis o desarrollo se aclara, define o redefine un concepto del dominio, actualizar `docs/glosario.md` en ese mismo momento (nunca al final).
- **Señalización de inconsistencias**: Si el issue o el usuario usa un término que contradice el glosario, señalar la diferencia para alinear definiciones.
- **Formato**: `### [Nombre]` con **Definición**, **Alcance / Propósito** y **Lo que NO es** (opcional), sin detalles efímeros de implementación.

## 2. Decisiones Arquitectónicas (`docs/decisiones/`)

Documentar un ADR ligero **solo si cumple las 3 condiciones**:
1. Es difícil de revertir.
2. Sorprende a un colaborador o agente sin contexto histórico.
3. Surge de elegir entre al menos dos alternativas reales.

Estructura: Título (`# [ID]: [Título]`), `Fecha`, `Estado`, `Contexto y Problema`, `Alternativas Evaluadas`, `Decisión Adoptada` y `Consecuencias y Trade-offs`.
