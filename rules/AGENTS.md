# Reglas de Calidad y Git para Agentes

1. **Validación Local Primero**:
   - Todo cambio de código debe compilarse y validarse localmente mediante tests automáticos o build antes de considerarse completo.
2. **Sin Git Push Automático**:
   - El agente tiene estrictamente prohibido ejecutar `git push` hacia cualquier repositorio remoto sin la aprobación explícita y previa del usuario.
3. **Commits Claros y Atómicos**:
   - Utilizar mensajes de commit bajo la convención de Conventional Commits (`feat:`, `fix:`, `refactor:`, `docs:`, `test:`, `chore:`).
4. **Respeto a la Privacidad**:
   - Nunca incluir credenciales, secretos, API keys o información confidencial en archivos de código, issues o mensajes de commit.
5. **Estrategia de Ramas e Issues**:
   - Todo desarrollo o corrección se realiza en una rama nombrada `issue/<n>`, donde `<n>` es el número del issue.
   - La rama `issue/<n>` se crea **siempre a partir de `dev`** (`git checkout dev && git pull origin dev && git checkout -b issue/<n>`), nunca desde `master` ni de otras ramas.
   - Los Pull Requests de tareas se integran hacia `dev`. Al completarse el merge, la rama `issue/<n>` se elimina.
   - La promoción a producción se realiza mediante Pull Request desde `dev` hacia `master`.
   - Si el usuario solicita **explícitamente** trabajar directo en `dev` sin abrir un issue, regirse por [trabajo-sin-issue.md](./trabajo-sin-issue.md).
6. **Glosario de Dominio y Decisiones de Arquitectura**:
   - Registrar la jerga y entidades en `docs/glosario.md` en el momento en que se aclaran o definen (ver [glosario-y-decisiones.md](./glosario-y-decisiones.md)).
   - Documentar en `docs/decisiones/` (o `docs/`) toda elección arquitectónica difícil de revertir y surgida de evaluar alternativas reales.
7. **Orquestación Escalonada con Subagentes (`analista`, `revisor-fresco`, `verificador-qa` y `supervisor`)**:
   - Dimensionar cada tarea en nivel **`Liviano`** (1-2 archivos, directo), **`Estándar`** (complejidad media o reglas abiertas) o **`Profundo`** (>3 archivos o alta complejidad) según [orquestacion.md](./orquestacion.md), escalando automáticamente si un cambio `Liviano` crece durante el desarrollo.
   - Los subagentes `analista`, `revisor-fresco`, `verificador-qa` y `supervisor` operan siempre en modo **solo lectura** con ventana de contexto fresca; toda edición y diálogo con el usuario permanece en el agente principal.
   - Ante 3 fallos seguidos o bloqueo de un criterio aprobado, detenerse y emitir el bloque `<!-- agent-deviation v1 -->`; al pausar una sesión larga, emitir `<!-- agent-handoff v1 -->`.
8. **Reglas Transversales de Interacción, Lectura y Pruebas**:
   - **Lectura completa de skills**: Leer cada `SKILL.md` y sus referencias de principio a fin antes de ejecutar cualquier paso (ver [leer-skills-completas.md](./leer-skills-completas.md)).
   - **Diagramas de flujo**: Incluir un bloque `mermaid` (`flowchart`) al analizar o bajar requerimientos con pasos, decisiones o cambios de estado, marcando nodos abiertos como `[Por confirmar]` y omitiéndolo en cambios triviales (ver [diagramas-de-flujo.md](./diagramas-de-flujo.md)).
   - **Instrucciones de prueba paso a paso**: Entregar siempre pasos reproducibles indicando dónde ejecutarlo, comando o acción exacta, qué se ve si sale bien y dónde mirar si falla (ver [instrucciones-de-prueba.md](./instrucciones-de-prueba.md)).
