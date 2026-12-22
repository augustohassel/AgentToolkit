# Catálogo de Actualizaciones Incrementales por Versión del Plugin

Esta referencia lista, por versión SemVer del plugin `skills-personales`, las novedades que requieren revisar o actualizar repositorios ya configurados. `configurar-repo` la consulta en **Modo Actualización** para aplicar únicamente lo pendiente desde la `Versión del plugin` registrada en `AGENTS.md` hasta la versión instalada actualmente.

---

## Cómo Comparar Versiones

1. Leer la versión registrada en el repositorio desde `AGENTS.md` (línea `- **Versión del plugin**: <semver>`).
2. Determinar la versión instalada del plugin en el entorno actual consultando el manifiesto del cliente en uso cuando sea accesible (por ejemplo `plugin.json` / `installed_version.json` del plugin instalado, o la referencia del catálogo en este archivo si el cliente no expone la ruta del plugin). Si la versión instalada no puede comprobarse directamente, informarlo con transparencia en el dry-run usando la versión más reciente documentada en este catálogo como referencia.
3. Comparar ambas versiones en formato SemVer (`MAYOR.MENOR.PARCHE`):
   - **Sin versión registrada en el repo**: ejecutar **Modo Inicial**.
   - **`registrada > instalada` (Caso de falla)**: **detenerse de inmediato sin modificar ningún archivo**. Explicar que el repositorio fue configurado con una versión más nueva del plugin y sugerir actualizar primero el toolkit según el cliente en uso:
     - **Antigravity**: ejecutar la skill `actualizar-toolkit`.
     - **Claude Code / GitHub Copilot**: actualizar el plugin desde el marketplace (`skills-personales@agent-toolkit`).
     - **`npx skills`**: reinstalar con `npx skills@latest add augustohassel/AgentToolkit`.
   - **`registrada < instalada`**: ejecutar **Modo Actualización**, aplicando únicamente las entradas con versión `> registrada` y `<= instalada` en orden ascendente, y proponiendo actualizar la línea `- **Versión del plugin**: <instalada>` en `AGENTS.md`.
   - **`registrada == instalada`**: ejecutar **Modo Al día** (informar que no hay cambios pendientes; solo realizar auditoría completa si el usuario pidió explícitamente **Modo Revisión** o un **recorrido en frío**).

---

## Historial de Novedades para Repositorios

### v1.0.0 — Base inicial portable

- Crear `AGENTS.md` portable en la raíz (sin URIs `file:///` ni acoplamiento a un único cliente).
- Documentar propósito, stack tecnológico, comandos reales de validación local y flujo de ramas (`dev` -> `issue/<n>` -> PR a `dev` -> promoción a `master`).
- Inicializar `docs/glosario.md` y `docs/decisiones/README.md`.

### v1.1.0 — Orquestación escalonada, auditoría base y trazabilidad de versión

- **Ficha del repositorio y `Versión del plugin`**: agregar la ficha sintética en `AGENTS.md` con `- **Versión del plugin**: 1.1.0` (ver [plantilla-agents.md](plantilla-agents.md)).
- **Orquestación escalonada y prácticas transversales en `AGENTS.md`**: incorporar niveles `Liviano` / `Estándar` / `Profundo`, diagramas `mermaid` e instrucciones de prueba paso a paso.
- **Auditoría segura multiplataforma de MCP de GitHub**: conservar `.mcp.json` y `.gitignore` si no existe MCP global verificado ni `gh auth status` autenticado.
- **Normalización `.gitattributes`**: asegurar `* text=auto eol=lf` en la raíz y advertir si hay archivos commiteados con CRLF que requieran `git add --renormalize .` (ver [base-ia.md](base-ia.md)).
- **Índice `docs/README.md` y formato de `docs/glosario.md`**: crear o verificar `docs/README.md` enlazado desde `README.md` y validar que `docs/glosario.md` no contenga detalles efímeros de implementación.
- **Copias locales obsoletas de skills**: detectar y proponer borrar duplicados locales de skills del plugin que eclipsen al plugin global (ver rutas y guardas en [base-ia.md](base-ia.md#4-limpieza-de-copias-locales-obsoletas-de-skills-del-plugin)).

### v1.2.0 — Directrices modulares (`.github/instructions/`) y orquestación ampliada

- **Directrices de desarrollo modulares**: verificar si existen archivos `.github/instructions/*.instructions.md` con frontmatter `description` y `applyTo`; si no existen, recomendar ejecutar la skill `revisar-directrices` para relevar las 6 dimensiones y definir `Criterios de simplificación` consumibles por `supervisor`.
- **Orquestación escalonada ampliada**: reflejar en `AGENTS.md` (cuando corresponda) el rol de los nuevos subagentes `revisor-fresco` y `verificador-qa` junto con `analista` y `supervisor`.
- **Copias locales obsoletas**: incluir `revisar-directrices` en la detección de copias locales de skills del plugin ([base-ia.md](base-ia.md#4-limpieza-de-copias-locales-obsoletas-de-skills-del-plugin)).
