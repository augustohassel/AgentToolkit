# Orquestación Escalonada y Relevamiento (`analista`)

Antes de diseñar o redactar un issue, clasificar la tarea en uno de estos tres niveles:

| Nivel | Criterio de Activación | Relevamiento Inicial (`analista`) |
| :--- | :--- | :--- |
| **Liviano** | 1 a 2 archivos, cambio directo, acotado y sin reglas de negocio ambiguas. | No requiere subagente. El agente principal releva directamente. |
| **Estándar** | Complejidad media (2 a 3 archivos con lógica) o requerimientos con reglas de negocio abiertas / casos borde a cruzar. | Delegar el relevamiento en un subagente `analista` en **solo lectura** con ventana de contexto fresca. |
| **Profundo** | Más de 3 archivos afectados, cambios arquitectónicos, refactors transversales o alta complejidad. | Delegar el relevamiento completo en un subagente `analista` en **solo lectura** para cruzar glosario, ADRs (`docs/decisiones/`) y código real. |

## Contrato Portable del Subagente `analista`

- **Restricciones estrictas**: Operar exclusivamente en modo **solo lectura** (sin editar archivos, sin modificar ramas ni ejecutar escrituras en GitHub) y sin exponer secretos o credenciales.
- **Portabilidad entre clientes**:
  - Si el cliente soporta perfiles nombrados de subagentes (por ejemplo `analista`), delegar usando ese perfil con una ventana de contexto fresca.
  - Si el cliente soporta subagentes genéricos de solo lectura/exploración, pasarle este contrato en el prompt.
  - Si el cliente no soporta delegación en subagentes, el agente principal ejecuta esta fase de análisis de forma estrictamente de solo lectura antes de formular preguntas o redactar el borrador.
- **Entregable esperado del relevamiento**:
  1. **Contexto verificado**: Hechos confirmados en el repositorio, `AGENTS.md`, `docs/glosario.md` y `docs/decisiones/`.
  2. **Alcance y nivel recomendado**: Qué incluir, qué dejar fuera de alcance, subsección canónica `### Archivos del alcance` (viñetas con rutas entre backticks, rotulando `(nuevo)` si aún no existe), nivel sugerido y conveniencia de partición en hijos.
  3. **Criterios y casos borde**: Criterios de aceptación accionables e inclusión de al menos un caso de falla concreto.
  4. **Dudas para el usuario**: Únicamente decisiones abiertas que no se responden leyendo el repositorio, numeradas y con su respuesta recomendada.
