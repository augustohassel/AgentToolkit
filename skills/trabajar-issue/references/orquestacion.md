# Orquestación Escalonada y Protocolo de Reutilización en 3 Vías

## 1. Niveles de Complejidad

| Nivel | Criterio de Activación | Relevamiento (`analista`) | Implementación | Auditoría Pre-PR (`supervisor`) |
| :--- | :--- | :--- | :--- | :--- |
| **Liviano** | 1 a 2 archivos, cambio directo y sin reglas abiertas. | Sin subagente. El agente principal releva directo. | Agente principal implementa y valida. | Sin subagente. El agente principal audita `git status` y `git diff`. |
| **Estándar** | Complejidad media (2 a 3 archivos con lógica) o reglas abiertas. | Aplicar Protocolo en 3 Vías para decidir si delegar en `analista`. | Agente principal acuerda alcance, implementa y valida. | Delegar en `supervisor` (**modo `estándar`**) en solo lectura con contexto fresco. |
| **Profundo** | Más de 3 archivos afectados, cambios arquitectónicos o alta complejidad. | Aplicar Protocolo en 3 Vías (`analista` si corresponde). | Agente principal publica plan persistido (`<!-- plan-trabajo issue=<n> -->`), implementa y valida. | Delegar en `supervisor` (**modo `profundo`**) en solo lectura con contexto fresco. |

- **Escritor único**: Solo el agente principal conversa con el usuario, crea/cambia ramas, edita archivos, ejecuta commits y presenta dry-runs.
- **Escalamiento automático**: Si un trabajo `Liviano` supera 2 archivos o incorpora lógica compleja durante el desarrollo, escalar automáticamente a `Estándar` (o `Profundo` si supera 3 archivos) y activar la auditoría del `supervisor` antes del PR.

---

## 2. Protocolo de Reutilización de `analista` en 3 Vías

1. **Misma sesión activa**: Si `analista` ya relevó el issue en esta conversación sin cambios de supuestos, reutilizar la memoria y omitir la delegación.
2. **Vía 1 — Fast-Path por Git (Omitir `analista`)**:
   - Condiciones obligatorias:
     1. El issue contiene `### Archivos del alcance` con rutas exactas (`- \`ruta\``).
     2. 0 supuestos `media`/`baja`, sin marcas `[Por confirmar]` y no es un `[Feature]:` crudo.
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
