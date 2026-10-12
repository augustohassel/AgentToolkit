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
6. **Glosario de Dominio y Decisiones de Arquitectura**:
   - Registrar la jerga y entidades en `docs/glosario.md` en el momento en que se aclaran o definen (ver [glosario-y-decisiones.md](file:///plugins/skills-personales/rules/glosario-y-decisiones.md)).
   - Documentar en `docs/decisiones/` (o `docs/`) toda elección arquitectónica difícil de revertir y surgida de evaluar alternativas reales.
