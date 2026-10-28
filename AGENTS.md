# Guía del Agente AI (AGENTS.md) - AgentToolkit

Este repositorio alberga plugins, skills y configuraciones para agentes de IA de Augusto Hassel.

## Principios Fundamentales

1. **Agnóstico y Reutilizable**: Las skills deben funcionar en cualquier repositorio estándar de GitHub sin depender de infraestructura propietaria corporativa.
2. **Seguridad y Control de Cambios**:
   - NUNCA ejecutar escrituras remotas destructivas o `git push` sin confirmación previa del usuario.
   - En skills de creación o modificación (como `crear-issue` o `actualizar-issue`), presentar siempre un **dry-run** con el plan exacto antes de aplicar la acción.
3. **Flujo de Trabajo y Ramas Git**:
   - Cada tarea o funcionalidad se gestiona mediante un issue en GitHub con identificador `<n>`.
   - La rama de trabajo se denomina obligatoriamente `issue/<n>` (ejemplo: `issue/12`).
   - La rama `issue/<n>` se crea **siempre a partir de `dev`** (previa sincronización con `git pull origin dev`), nunca desde `master` ni de otras ramas.
   - Los Pull Requests de tareas se dirigen siempre hacia `dev`.
   - Una vez mergeado el PR en `dev`, se elimina la rama `issue/<n>`.
   - La promoción a producción se realiza mediante Pull Request desde `dev` hacia `master`.
   - Si el usuario pide explícitamente trabajar directo en `dev` sin issue, aplicar [trabajo-sin-issue.md](file:///plugins/skills-personales/rules/trabajo-sin-issue.md).
4. **Calidad y Simplicidad**:
   - Mantener las skills bien documentadas, con ejemplos claros y metadatos YAML consistentes.
   - Todo cambio de código debe compilarse y validarse localmente mediante tests o build antes de considerarse completo.
5. **Glosario de Dominio y Decisiones de Arquitectura**:
   - Mantener actualizado `docs/glosario.md` con las definiciones conceptuales del proyecto en el momento en que se aclaran o definen.
   - Documentar en `docs/decisiones/` (o `docs/`) toda elección arquitectónica difícil de revertir y surgida tras evaluar alternativas reales.
6. **Orquestación Escalonada y Reglas Transversales**:
   - Aplicar orquestación escalonada (`Liviano`, `Estándar`, `Profundo`) con subagentes de solo lectura `analista` y `supervisor` según [orquestacion.md](file:///plugins/skills-personales/rules/orquestacion.md).
   - Leer cada `SKILL.md` y sus referencias de principio a fin antes de ejecutar ([leer-skills-completas.md](file:///plugins/skills-personales/rules/leer-skills-completas.md)).
   - Incluir diagramas `mermaid` (`flowchart`) al bajar requerimientos con flujo o decisiones ([diagramas-de-flujo.md](file:///plugins/skills-personales/rules/diagramas-de-flujo.md)) y entregar instrucciones de prueba paso a paso ([instrucciones-de-prueba.md](file:///plugins/skills-personales/rules/instrucciones-de-prueba.md)).
