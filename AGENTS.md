# Guía del Agente AI (AGENTS.md) - AgentToolkit

Este repositorio alberga plugins, skills y configuraciones para agentes de IA de Augusto Hassel.

## Principios Fundamentales

1. **Agnóstico y Reutilizable**: Las skills deben funcionar en cualquier repositorio estándar de GitHub sin depender de infraestructura propietaria corporativa.
2. **Seguridad y Control de Cambios**:
   - NUNCA ejecutar escrituras remotas destructivas o `git push` sin confirmación previa del usuario.
   - En skills de creación o modificación (como `crear-issue`), presentar siempre un **dry-run** con el plan exacto antes de aplicar la acción.
3. **Calidad y Simplicidad**:
   - Mantener las skills bien documentadas, con ejemplos claros y metadatos YAML consistentes.
