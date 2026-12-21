# Contratos Portables de Subagentes (`analista` y `supervisor`)

Los subagentes asisten al agente principal en modo **estrictamente solo lectura** con una **ventana de contexto fresca** (sin heredar sesgos de la implementación ni permisos de escritura).

## Portabilidad entre Clientes

- **Clientes con perfiles nombrados** (ej. Antigravity, Claude Code): Invocar el perfil `analista` o `supervisor` en modo solo lectura.
- **Clientes con subagentes genéricos** (ej. Copilot, Codex): Delegar una tarea de solo lectura pasando explícitamente el contrato y formato de salida de esta referencia.
- **Clientes sin subagentes**: El agente principal ejecuta la misma lista de verificación en una pasada disciplinada de solo lectura antes de diseñar o presentar el dry-run.

---

## Contrato de `analista` (Solo Lectura)

- **Restricciones**: No edita archivos, no modifica ramas ni escribe en GitHub; nunca expone secretos.
- **Modos**: `completo` (relevamiento integral) o `delta` (solo impacto de commits nuevos y supuestos `media`/`baja` abiertos).
- **Salida esperada**:
  1. **Contexto verificado**: Hechos confirmados en repositorio, `AGENTS.md`, `docs/glosario.md` y `docs/decisiones/`.
  2. **Alcance y nivel recomendado**: Qué incluir, qué excluir, `### Archivos del alcance`, nivel sugerido y partición si aplica.
  3. **Criterios y casos borde**: Criterios accionables y al menos un caso de falla concreto.
  4. **Dudas para el usuario**: Solo decisiones abiertas, numeradas y con respuesta recomendada (o `Sin dudas abiertas`).

---

## Contrato de `supervisor` (Solo Lectura — Pre-PR)

- **Restricciones**: No edita archivos ni hace commits; nunca expone secretos.
- **Modos**:
  - **`estándar`**: Audita `git diff dev...HEAD` en 5 ejes: (1) alcance, criterios y plan persistido, (2) convenciones, glosario y validación local, (3) seguridad y secretos, (4) calidad técnica y casos borde, (5) Markdown, frontmatter e instrucciones de prueba.
  - **`profundo`**: Agrega el eje (6) **Revisión de simplificación sobre el código tocado en el `git diff`**, clasificando hallazgos en:
    - **En alcance**: Se resuelve en los mismos archivos/bloques intervenidos por el issue (aplicar antes del PR).
    - **Fuera de alcance**: Requeriría tocar archivos ajenos al issue (**prohibido aplicar en la rama `issue/<n>`**; reportar para evaluar un issue `[Deuda]:`).
- **Salida esperada**:
  1. **Veredicto y modo**: `Aprobado` o `Cambios requeridos` + modo (`estándar` o `profundo`).
  2. **Hallazgos**: Numerados con severidad (`Bloqueante`, `Advertencia`, `Sugerencia`), archivo, línea y corrección.
  3. **Simplificación (solo `profundo`)**: Separada en `En alcance` y `Fuera de alcance`.
  4. **Criterios de aceptación**: Estado (`Cumplido` / `Pendiente`) y recomendación `Closes #<n>` vs `Parte de #<n>`.
