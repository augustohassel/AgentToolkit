# Rondas de Preguntas y Respuestas Recomendadas

Al definir o refinar un issue, nunca asumir ni ejecutar cambios a ciegas si existen decisiones abiertas. Resolver ambigüedades mediante rondas estructuradas:

1. **Hechos vs. Decisiones**:
   - **Hechos**: El agente investiga el estado del repositorio, código, ramas, configuración, tests y issues existentes sin preguntarlos al usuario.
   - **Decisiones**: El usuario define prioridades, compromisos de diseño (*trade-offs*), alcance y reglas funcionales abiertas.
2. **Árbol de Decisiones**:
   - **Ronda actual**: Agrupar todas las preguntas independientes que ya pueden responderse.
   - **Rondas siguientes**: Diferir preguntas que dependan de una respuesta previa.
   - **Sin escritura prematura**: No armar el dry-run definitivo ni crear/editar el issue hasta cerrar las preguntas abiertas.
3. **Estructura de Cada Pregunta**:
   - Numerada (`1.`, `2.`, ...).
   - Con **respuesta recomendada clara y justificada**.
   - Redactada para que un simple **"Sí"** o **"Acepto las recomendaciones"** la apruebe directamente.

```markdown
### Ronda de Preguntas (Ronda 1)

1. **[Tema / Decisión]**:
   - *Pregunta*: ¿Deberíamos...?
   - *Alternativas*:
     - A) ...
     - B) ...
   - *Respuesta recomendada*: **Opción A** (justificación técnica concisa).
   - *Para aceptar*: Responder "Sí" o "1A".
```
