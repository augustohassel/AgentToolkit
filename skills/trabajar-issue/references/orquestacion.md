# Orquestación Escalonada, Protocolo en 3 Vías, Desvíos y Handoff

## 1. Niveles de Complejidad

| Nivel | Criterio de Activación | Diseño (`analista` + `revisor-fresco`) | Implementación | Pre-PR (`verificador-qa` + `supervisor`) |
| :--- | :--- | :--- | :--- | :--- |
| **Liviano** | 1 a 2 archivos, cambio directo y sin reglas abiertas. | Sin subagentes. El agente principal releva directo. Nunca invocar `revisor-fresco`. | Agente principal implementa y valida. | Sin subagentes. El agente principal audita `git status`, `git diff` y criterios. |
| **Estándar** | Complejidad media (2 a 3 archivos con lógica) o reglas abiertas. | Protocolo en 3 Vías para `analista` + 1 pasada de `revisor-fresco` sobre el plan nuevo. | Agente principal acuerda alcance, implementa y valida. | `verificador-qa` (`PASS`/`GAP`/`FAIL`) + `supervisor` (**modo `estándar`**) en solo lectura con contexto fresco. |
| **Profundo** | Más de 3 archivos afectados, cambios arquitectónicos o alta complejidad. | Protocolo en 3 Vías para `analista` + 1 pasada de `revisor-fresco` sobre el plan nuevo. | Agente principal publica plan persistido (`<!-- plan-trabajo issue=<n> -->`), implementa y valida. | `verificador-qa` (`PASS`/`GAP`/`FAIL`) + `supervisor` (**modo `profundo`**) en solo lectura con contexto fresco. |

- **Escritor único**: Solo el agente principal conversa con el usuario, crea/cambia ramas, edita archivos, ejecuta commits y presenta dry-runs.
- **Revisión fresca única por artefacto**: Invocar `revisor-fresco` 1 sola vez por borrador o plan nuevo en `Estándar`/`Profundo` (nunca re-enviar un alcance ya revisado en la misma sesión; nunca en `Liviano`).
- **Escalamiento automático**: Si un trabajo `Liviano` supera 2 archivos o incorpora lógica compleja durante el desarrollo, escalar automáticamente a `Estándar` (o `Profundo` si supera 3 archivos) y activar `verificador-qa` + `supervisor` antes del PR.

---

## 2. Protocolo de Reutilización de `analista` en 3 Vías

1. **Misma sesión activa**: Si `analista` ya relevó el issue en esta conversación sin cambios de supuestos, reutilizar la memoria y omitir la delegación.
2. **Vía 1 — Fast-Path por Git (Omitir `analista`)**:
   - Condiciones obligatorias:
     1. El issue contiene `### Archivos del alcance` con rutas exactas (`- \`ruta\``).
     2. 0 supuestos `media`/`baja`, sin marcas `[Por confirmar]`, sin `Información pendiente:` y no es un `[Feature]:` crudo.
     3. Todas las rutas existen en `dev` (o están rotuladas `(nuevo)` con directorio contenedor válido).
     4. Ejecutar `git fetch origin dev` (si falla por red/credenciales, advertir al usuario y usar `dev` local) y comprobar:

        ```bash
        git log origin/dev --since="<timestamp-corte>" -- <archivos_del_alcance> docs/glosario.md docs/decisiones/
        ```

     - **Timestamp de corte**: Si existe `<!-- version-alcance: YYYY-MM-DDTHH:MM:SSZ -->`, usar ese valor exacto; si no, usar `created_at` (o `updated_at` solo si el issue no tiene comentarios).
     - Si devuelve **0 commits**, el análisis está vigente: activar Fast-Path y avanzar directo al acuerdo de alcance y plan.
3. **Vía 2 — Modo Incremental / Delta (`analista` en modo `delta`)**:
   - Si `git log` detectó commits posteriores sobre el alcance/glosario/ADRs o persisten supuestos `media`/`baja`, delegar en `analista` en `Modo: delta` pasando el cuerpo del issue, el log/diff de esos commits y los supuestos puntuales por resolver.
4. **Vía 3 — Modo Completo (`analista` en modo `completo`)**:
   - Si falta `### Archivos del alcance`, el requerimiento es crudo o alguna ruta fue eliminada/renombrada en `dev`, delegar en `analista` en `Modo: completo`.

---

## 3. Límite de 3 Loops (`<!-- agent-deviation v1 -->`) y Session Handoff (`<!-- agent-handoff v1 -->`)

- **Protocolo de Desvío (`<!-- agent-deviation v1 -->`)**: Ante **3 fallos seguidos** en el mismo comando/test/error o al detectar que un criterio aprobado es técnicamente inviable, detener la edición y emitir el bloque `<!-- agent-deviation v1 -->` con evidencia, opciones `A`/`B` y recomendación, esperando decisión del usuario antes de retomar.
- **Session Handoff (`<!-- agent-handoff v1 -->`)**: Al pausar una sesión larga para continuar en otra conversación limpia, registrar `Etapa actual`, `Completado`, `Próximo paso lee primero` y `Dudas abiertas` bajo `<!-- agent-handoff v1 -->`. Al retomar el issue, leer tanto `<!-- plan-trabajo issue=<n> -->` como el último `<!-- agent-handoff v1 -->`.
