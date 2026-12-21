# Glosario de Dominio y Decisiones Arquitectónicas (ADRs)

## 1. Glosario (`docs/glosario.md`)

Crear `docs/glosario.md` cuando surge el primer término del dominio y actualizarlo **en el momento** en que se define o redefine un concepto:

```markdown
### [Nombre del Término]
- **Definición**: Explicación funcional y conceptual en el contexto del proyecto.
- **Alcance / Propósito**: Para qué se utiliza o qué rol cumple.
- **Lo que NO es** *(opcional)*: Límites para evitar confusiones.
```

## 2. Decisiones Arquitectónicas (`docs/decisiones/`)

Documentar un ADR en `docs/decisiones/NNNN-titulo.md` únicamente cuando la decisión:
1. Es difícil de revertir.
2. Sorprende a quien no tiene contexto histórico.
3. Resultó de evaluar al menos dos alternativas reales.
