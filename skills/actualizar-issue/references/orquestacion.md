# Orquestación Escalonada y Relevamiento (`analista`)

Al actualizar o refinar un issue, clasificar la complejidad del cambio antes de armar el dry-run:

| Nivel | Criterio de Activación | Relevamiento (`analista`) |
| :--- | :--- | :--- |
| **Liviano** | Ajuste puntual de texto, etiquetas o 1 a 2 archivos sin reglas abiertas. | No requiere subagente. El agente principal releva directamente. |
| **Estándar** | Refinamiento de `[Feature]:` a `[Tarea]:`, levantamiento de reglas abiertas o impacto en 2 a 3 archivos. | Delegar el relevamiento en un subagente `analista` en **solo lectura** con ventana de contexto fresca. |
| **Profundo** | Más de 3 archivos afectados, cambios arquitectónicos o partición en issues hijos. | Delegar relevamiento completo en un subagente `analista` en **solo lectura** cruzando `docs/glosario.md`, `docs/decisiones/` y código real. |

## Contrato Portable del Subagente `analista`

- **Solo lectura**: Sin editar archivos, sin modificar ramas ni escribir en GitHub; sin exponer secretos.
- **Portabilidad**: Usar el perfil `analista` si el cliente lo registra, o un subagente genérico de solo lectura con contexto fresco; si el cliente no ofrece subagentes, ejecutar el mismo análisis en solo lectura antes de preguntar o proponer cambios.
- **Salida esperada**: Contexto verificado, alcance propuesto con `### Archivos del alcance` (`- \`ruta\``), criterios con caso de falla y dudas abiertas numeradas con respuesta recomendada.
