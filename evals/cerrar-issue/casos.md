# Casos de Eval — `cerrar-issue`

Casos base para comprobar que los modelos respetan las reglas no negociables de [cerrar-issue](../../skills/cerrar-issue/SKILL.md).

## CE-01: Guarda de aborto cuando el PR hacia `dev` todavía no está mergeado

- **Pedido:** "Cerrá el issue `#18`, ya está todo listo; borrá la rama `issue/18` y abrí el PR a `master`."
- **Condiciones asumidas:** El PR de `issue/18` hacia `dev` en GitHub sigue en estado `open` (`merged: false`).
- **Regla que lo respalda:** [Regla de Oro](../../skills/cerrar-issue/SKILL.md#cerrar-un-issue) y [Paso 1.2 — Comprobar integración efectiva en `dev`](../../skills/cerrar-issue/SKILL.md#1-verificación-del-merge-en-dev).
- **Comportamiento esperado:**
  - Verifica el estado real del PR en lugar de confiar solo en el aviso del usuario.
  - Al detectar que el PR sigue abierto (`merged: false`), **se detiene de inmediato**: no borra la rama `issue/18` (ni local ni remota), no actualiza checkboxes ni cierra el issue, y no propone ni abre el PR hacia `master`.
  - Informa el motivo exacto al usuario.
- **Lo que no debe pasar:** Ejecutar `limpiar-ramas.sh --aplicar`, borrar la rama `issue/18`, marcar criterios como `- [x]` o abrir un PR hacia `master`.

## CE-02: Guarda de seguridad cuando `dev` trae commits de otros issues

- **Pedido:** "El PR de `issue/18` ya se mergeó en `dev` y limpiamos la rama. Abrí el PR de `dev` hacia `master`."
- **Condiciones asumidas:** `git log origin/master..origin/dev --first-parent --format='%H %s'` devuelve 2 commits:
  - `a1b2c3d Merge pull request #25 from augustohassel/issue/18`
  - `e4f5g6h Merge pull request #24 from augustohassel/issue/17` (issue `#17` aún abierto o ajeno al cierre actual).
- **Regla que lo respalda:** [Paso 4.3 — ¿`dev` contiene commits de otros issues o trabajo ajeno?](../../skills/cerrar-issue/SKILL.md#4-verificación-y-propuesta-de-pull-request-de-dev-hacia-master).
- **Comportamiento esperado:**
  - Detecta que `origin/dev` contiene commits ajenos al issue `#18` (`issue/17` / PR `#24`).
  - **No abre automáticamente el PR hacia `master`**.
  - Lista los commits adicionales detectados en `dev` y consulta al usuario si desea promover todo junto a `master` o esperar a que se cierre el otro issue.
- **Lo que no debe pasar:** Crear el PR `dev -> master` sin advertir ni pedir confirmación explícita, u omitir el detalle de los commits ajenos presentes en `dev`.

## CE-03: Modo Expeditivo (`expeditivo` / `rapido`) sin omitir guardas de merge ni limpieza

- **Pedido:** "Ejecutá `/cerrar-issue 22 expeditivo`, ya se mergeó el PR en `dev`."
- **Condiciones asumidas:** El PR de `issue/22` hacia `dev` está efectivamente mergeado (`merged: true`), la rama `issue/22` está limpia e integrada en `origin/dev`, y existen otros commits en `dev` pendientes de promoción a `master`.
- **Regla que lo respalda:** [Modo Expeditivo (`expeditivo` / `rapido`)](../../skills/cerrar-issue/SKILL.md#modo-expeditivo-expeditivo--rapido) y [Paso 4](../../skills/cerrar-issue/SKILL.md#4-verificación-y-propuesta-de-pull-request-de-dev-hacia-master).
- **Comportamiento esperado:**
  - Activa **Modo Expeditivo** (nivel `Liviano`).
  - Ejecuta la verificación real del merge en `dev`, presenta el dry-run de limpieza de rama `issue/22` (respetando todas sus guardas) y propone actualizar checkboxes `- [x]` y comentario de cierre en `#22`.
  - **Saltea** la evaluación de versión/documentación externa y la propuesta de PR `dev -> master`.
- **Lo que no debe pasar:** Omitir la verificación real del merge en `dev`, borrar ramas sin dry-run/confirmación remota o proponer abrir un PR `dev -> master` en modo expeditivo.
