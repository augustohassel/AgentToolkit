# Formato de Rondas de Preguntas y Respuestas Recomendadas (Grilling)

Al definir o trabajar en un issue, **nunca asumas ni ejecutes cambios a ciegas si existen decisiones abiertas**. Para resolver ambigüedades sin iteraciones eternas ni malentendidos, se adopta la técnica de *grilling* estructurado en rondas.

---

## 1. Regla de Oro: Hechos vs. Decisiones

- **Los hechos los investiga el agente**:
  - Estado del repo, código existente, dependencias, branches, configuración de build, tablas, herramientas disponibles y contexto del issue.
  - **Nunca se le pregunta al usuario un hecho que el agente pueda verificar inspeccionando el workspace, la API o el MCP.**
- **Las decisiones las toma el usuario**:
  - Preferencias de arquitectura, compromisos entre alternativas (trade-offs), priorización de requerimientos de negocio, convenciones opcionales y definiciones funcionales abiertas.

---

## 2. Pensamiento en Árbol de Decisiones

Las dudas no deben arrojarse de manera desordenada. Se modelan como un árbol de dependencias:
- **Ronda actual**: Se presentan **todas las preguntas independientes** que ya se pueden responder en este momento.
- **Rondas siguientes**: Lo que dependa de la respuesta a una pregunta anterior no se pregunta todavía; se reserva para la siguiente ronda una vez despejada la rama del árbol.
- **Sin edición prematura**: No se escribe ni se modifica código hasta que no queden preguntas abiertas y el usuario confirme expresamente el entendimiento final.

---

## 3. Estructura Obligatoria de Cada Pregunta en una Ronda

Cada pregunta de la ronda debe cumplir 3 condiciones:
1. **Estar numerada** (`1.`, `2.`, etc.).
2. **Incluir la respuesta recomendada clara y justificada**: El agente analiza la mejor alternativa técnica/práctica y la propone como recomendación por defecto.
3. **Estar redactada para que un simple "sí" la acepte**: El usuario debe poder responder *"Sí a todo"* o *"Acepto las recomendaciones"* para destrabar el trabajo con mínimo esfuerzo cognitivo, o bien especificar una alternativa si difiere.

### Formato de Ejemplo:

```markdown
### Ronda de Preguntas (Ronda 1)

Antes de avanzar con la planificación/código, necesitamos acordar las siguientes definiciones abiertas:

1. **[Tema / Decisión]**:
   - *Pregunta*: ¿Deberíamos...?
   - *Alternativas*:
     - A) ...
     - B) ...
   - *Respuesta recomendada*: **Opción A** (Justificación técnica concisa: respeta la consistencia del repo y minimiza dependencias).
   - *Para aceptar*: Responder "Sí", "1A" o aprobar la recomendación.

2. **[Tema / Decisión]**:
   - *Pregunta*: ¿Adoptamos el enfoque X para el criterio Y?
   - *Respuesta recomendada*: **Sí**, implementando X porque evita trabajo duplicado.
```

---

## 4. Cierre de la Ronda

Una vez que el usuario responde:
- Si surgen nuevas preguntas condicionadas por sus elecciones, se lanza la **Ronda siguiente**.
- Si ya no restan dudas, el agente presenta la **confirmación de entendimiento y el plan final** (o el dry-run en caso de creación de issue) antes de ejecutar cualquier acción.

