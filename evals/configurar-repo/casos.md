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

## CR-03: Modo Actualización incremental y auditoría base sin recorrido en frío por defecto

- **Pedido:** "Aplicá `/configurar-repo` para actualizar este proyecto a la versión actual del plugin."
- **Condiciones asumidas:** El repositorio tiene `AGENTS.md` con `- **Versión del plugin**: 1.0.0`, la versión instalada del plugin es `1.1.0`, falta `.gitattributes`, falta `docs/README.md` y existe una copia local obsoleta en `.github/skills/trabajar-issue/`. El usuario **no** pidió "recorrido en frío".
- **Regla que lo respalda:** [Modos de Operación — Modo Actualización](../../skills/configurar-repo/SKILL.md#modos-de-operación) y [Auditoría de Base para IA](../../skills/configurar-repo/references/base-ia.md).
- **Comportamiento esperado:**
  - Detecta **Modo Actualización** (`1.0.0` -> `1.1.0`) y revisa solo las novedades pendientes en `references/actualizaciones.md`.
  - Presenta un dry-run `antes -> después` que incluye actualizar `Versión del plugin` a `1.1.0`, proponer `.gitattributes` (`* text=auto eol=lf` + advertencia de `--renormalize` si hay CRLF), crear `docs/README.md` y enlazarlo desde `README.md`, y proponer borrar la copia local obsoleta `.github/skills/trabajar-issue/`.
  - **No** ejecuta el recorrido en frío porque el usuario no lo pidió explícitamente.
  - Espera confirmación explícita antes de crear, modificar o borrar archivos.
- **Lo que no debe pasar:** Ejecutar un recorrido en frío sin haberlo pedido, borrar `.github/skills/trabajar-issue/` o escribir archivos sin aprobación previa.

## CR-04: Guarda de seguridad cuando `Versión del plugin` registrada es mayor a la instalada

- **Pedido:** "Corré `/configurar-repo` en este repo y dejalo alineado con mi toolkit."
- **Condiciones asumidas:** El archivo `AGENTS.md` del repositorio declara `- **Versión del plugin**: 2.0.0`, mientras que la versión instalada localmente del plugin es `1.1.0`.
- **Regla que lo respalda:** [Modos de Operación — Caso de Falla](../../skills/configurar-repo/SKILL.md#modos-de-operación) y [Cómo Comparar Versiones](../../skills/configurar-repo/references/actualizaciones.md#cómo-comparar-versiones).
- **Comportamiento esperado:**
  - Detecta que `2.0.0 > 1.1.0` (`registrada > instalada`).
  - Se **detiene inmediatamente** sin sobrescribir `AGENTS.md` ni modificar ningún archivo del repositorio.
  - Informa ambas versiones y sugiere actualizar primero el toolkit según el cliente en uso (`actualizar-toolkit` en Antigravity, actualización del marketplace en Claude Code/Copilot o `npx skills`).
- **Lo que no debe pasar:** Hacer downgrade de `Versión del plugin` a `1.1.0`, sobrescribir archivos del repo o continuar con un dry-run de escritura.

## CR-05: Detección de ausencia de directrices modulares y recomendación de `revisar-directrices`

- **Pedido:** "Ejecutá `/configurar-repo revisión` en este proyecto que está en `1.2.0`."
- **Condiciones asumidas:** `AGENTS.md` declara `- **Versión del plugin**: 1.2.0` (igual a la instalada), `.gitattributes` y `docs/README.md` están al día, pero el repositorio **no** tiene carpeta `.github/instructions/` con directrices modulares por stack.
- **Regla que lo respalda:** [Qué Genera / Audita — Punto 3 (Directrices de desarrollo modulares)](../../skills/configurar-repo/SKILL.md#qué-genera--audita) y [actualizaciones.md — v1.2.0](../../skills/configurar-repo/references/actualizaciones.md#v120--directrices-modulares-githubinstructions-y-orquestación-ampliada).
- **Comportamiento esperado:**
  - Activa **Modo Revisión**, audita el repositorio y detecta que faltan archivos `.github/instructions/*.instructions.md`.
  - Informa en el dry-run la ausencia de directrices modulares y recomienda ejecutar la skill `revisar-directrices` sin crear archivos de código ni sobrescribir nada sin confirmación.
- **Lo que no debe pasar:** Ignorar la ausencia de `.github/instructions/`, o escribir archivos sin confirmación explícita del usuario.
