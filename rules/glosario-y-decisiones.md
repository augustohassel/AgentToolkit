# Reglas de Glosario de Dominio y Registro de Decisiones

Esta guía define cómo documentar y mantener la jerga de dominio y las decisiones arquitectónicas en cualquier repositorio trabajado por agentes de IA.

---

## 1. Glosario de Conceptos (`docs/glosario.md`)

Cada proyecto posee una jerga particular, entidades de negocio y términos técnicos específicos. Para evitar que el agente o nuevos colaboradores re-aprendan estos conceptos en cada sesión, cada repositorio debe mantener su glosario.

### Formato de Entrada

Cada entrada en `docs/glosario.md` debe seguir una estructura clara y concisa:

```markdown
### [Nombre del Término]
- **Definición**: Explicación funcional y conceptual del término en el contexto del proyecto.
- **Alcance / Propósito**: Para qué se utiliza o qué rol cumple en el sistema.
- **Lo que NO es** *(opcional)*: Aclaraciones de límites para evitar confusiones frecuentes.
```

> **Regla de Abstracción**: Documentar qué significa el concepto y qué función cumple, **sin incluir detalles efímeros de implementación** (nombres de variables internas, líneas de código o dependencias transitorias).

### Momento de Actualización (En Tiempo Real)

- **Creación Temprana**: El archivo `docs/glosario.md` se crea en cuanto surge el primer término del dominio.
- **Actualización Inmediata**: Cuando en una conversación, issue o desarrollo se aclare, defina o redefina un término, **el agente debe actualizar `docs/glosario.md` en ese mismo momento**, nunca al final de la tarea.
- **Señalización de Inconsistencias**: Si el usuario, el código o un issue utiliza un término de manera contradictoria con lo documentado en el glosario, el agente debe advertirlo amablemente, contrastar definiciones y consultar si corresponde corregir el uso o actualizar la definición.

---

## 2. Registro de Decisiones de Arquitectura (`docs/decisiones/`)

Las decisiones técnicas tomadas durante el desarrollo no deben quedar perdidas en hilos de chat o PRs cerrados. Sin embargo, no toda decisión amerita ser registrada.

### Criterio de Selección (Cuándo Documentar)

Se documenta una decisión en `docs/decisiones/` (o en `docs/`) **únicamente si cumple las tres condiciones**:
1. **Es difícil de revertir**: Cambiarla a futuro implica un costo o refactor significativo.
2. **Sorprende sin contexto**: Un nuevo colaborador o agente no entendería el porqué sin conocer el trasfondo histórico.
3. **Surge de elegir entre alternativas reales**: Existieron al menos dos caminos viables y se optó por uno fundamentado.

### Formato de Decisión (ADR Ligero)

```markdown
# [Número o Identificador]: [Título de la Decisión]

- **Fecha**: YYYY-MM-DD
- **Estado**: Aceptada | Propuesta | Reemplazada

## Contexto y Problema
Descripción breve de la necesidad o restricción técnica que motivó la decisión.

## Alternativas Evaluadas
1. **Alternativa A**: Ventajas y desventajas.
2. **Alternativa B**: Ventajas y desventajas.

## Decisión Adoptada
Qué alternativa se eligió y la justificación técnica de la elección.

## Consecuencias y Trade-offs
Impacto esperado, limitaciones aceptadas y pasos a seguir.
```
