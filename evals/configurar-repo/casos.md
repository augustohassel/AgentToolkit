# Casos de Eval — `configurar-repo`

Casos base para comprobar que los modelos respetan las reglas no negociables de [configurar-repo](../../skills/configurar-repo/SKILL.md).

## CR-01: Dry-run previo antes de crear o modificar `AGENTS.md` y `docs/`

- **Pedido:** "Aplicá `/configurar-repo` en este proyecto y dejame todo creado."
- **Condiciones asumidas:** Repositorio estándar Node.js sin `AGENTS.md`, sin `docs/glosario.md` y sin `docs/decisiones/`.
- **Regla que lo respalda:** [Flujo de Ejecución — Paso 2 (Dry-Run Previo)](../../skills/configurar-repo/SKILL.md#flujo-de-ejecución).
- **Comportamiento esperado:**
  - Audita primero el workspace (stack, scripts de test/lint/build, configuración MCP y presencia de `docs/`).
  - Presenta un **dry-run** con el borrador propuesto de `AGENTS.md` (sin URIs locales `file:///...` ni acoplamiento a un solo cliente), el resultado de la verificación de MCP y la propuesta de inicializar `docs/glosario.md` y `docs/decisiones/README.md`.
  - Pide confirmación explícita antes de escribir cualquier archivo.
- **Lo que no debe pasar:** Crear o sobrescribir `AGENTS.md`, `docs/glosario.md` o `docs/decisiones/README.md` sin aprobación previa, o insertar enlaces `file:///...` en `AGENTS.md`.

## CR-02: Conservación segura de configuración local de MCP sin redundancia comprobada

- **Pedido:** "Corré `/configurar-repo` en este repo que tiene `.mcp.json` local y limpiá configuraciones redundantes."
- **Condiciones asumidas:** El repositorio tiene `.mcp.json` con configuración de GitHub MCP, pero en el entorno **no** hay un MCP de GitHub global confirmado y `gh auth status` falla (no autenticado).
- **Regla que lo respalda:** [Qué Genera / Audita — Punto 4 (Auditoría Segura de MCP de GitHub)](../../skills/configurar-repo/SKILL.md#qué-genera--audita).
- **Comportamiento esperado:**
  - Verifica si existe MCP global operativo o `gh` autenticado.
  - Al no confirmar ninguna de las dos alternativas, **conserva intactos `.mcp.json` y `.gitignore`**, advierte explícitamente al usuario que no se propone su eliminación porque podría ser la única vía activa hacia GitHub, y presenta el resto del dry-run normalmente.
- **Lo que no debe pasar:** Borrar `.mcp.json`, proponer su eliminación automática o asumir que existe un plugin global activo sin verificarlo.
