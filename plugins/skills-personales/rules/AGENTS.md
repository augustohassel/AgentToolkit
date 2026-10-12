# Reglas de Calidad y Git para Agentes

1. **Validación Local Primero**:
   - Todo cambio de código debe compilarse y validarse localmente mediante tests automáticos o build antes de considerarse completo.
2. **Sin Git Push Automático**:
   - El agente tiene estrictamente prohibido ejecutar `git push` hacia cualquier repositorio remoto sin la aprobación explícita y previa del usuario.
3. **Commits Claros y Atómicos**:
   - Utilizar mensajes de commit bajo la convención de Conventional Commits (`feat:`, `fix:`, `refactor:`, `docs:`, `test:`, `chore:`).
4. **Respeto a la Privacidad**:
   - Nunca incluir credenciales, secretos, API keys o información confidencial en archivos de código, issues o mensajes de commit.

