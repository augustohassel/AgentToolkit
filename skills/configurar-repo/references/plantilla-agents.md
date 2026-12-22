# Plantilla Base de `AGENTS.md` Portable

Al generar o actualizar `AGENTS.md` en un repositorio destino, adaptar estas secciones con hechos verificados del proyecto (sin agregar URIs `file:///` ni rutas de un cliente específico):

```markdown
# Guía del Agente AI (AGENTS.md) - <Nombre del Proyecto>

## Ficha del Repositorio
- **Versión del plugin**: <semver>
- **Objetivo**: <descripción breve del proyecto>
- **Stack**: <lenguajes, frameworks y runtime verificados>
- **Rama base de desarrollo**: `dev`
- **Documentación**: [docs/README.md](docs/README.md) (glosario y decisiones de arquitectura)

## Comandos de Validación Local
- **Tests**: `<comando exacto>`
- **Lint**: `<comando exacto>`
- **Build**: `<comando exacto>`

## Flujo de Trabajo, Ramas y Seguridad
1. **Validación local primero**: Todo cambio debe compilar y pasar tests/linters locales antes de considerarse completo.
2. **Sin `git push` automático**: Prohibido ejecutar `git push` o escrituras remotas destructivas sin confirmación previa del usuario.
3. **Privacidad**: Nunca exponer credenciales, secretos, API keys ni tokens en código, issues o commits.
4. **Ramas e Issues**:
   - Rama base de desarrollo: `dev`.
   - Ramas de tareas: `issue/<n>` creadas siempre desde `dev` actualizado (`git checkout dev && git pull origin dev && git checkout -b issue/<n>`).
   - Pull Requests de tareas dirigidos hacia `dev`; promoción a producción mediante PR de `dev` hacia `master`.
   - Trabajo directo en `dev` sin issue solo bajo pedido explícito del usuario (manteniendo validación local y confirmación previa de push).
5. **Orquestación escalonada y prácticas transversales**:
   - Clasificar cada cambio en `Liviano` (1-2 archivos), `Estándar` (2-3 archivos o reglas abiertas) o `Profundo` (>3 archivos o alta complejidad), delegando relevamiento (`analista`), revisión en frío (`revisor-fresco`), verificación empírica QA (`verificador-qa`) y auditoría pre-PR (`supervisor`) en modo solo lectura cuando corresponda.
   - Incluir diagramas `mermaid` (`flowchart`) al bajar requerimientos con pasos o decisiones.
   - Mantener actualizado `docs/glosario.md` en tiempo real y registrar decisiones difíciles de revertir en `docs/decisiones/`.
   - Entregar instrucciones de prueba paso a paso (dónde ejecutarlo, comando exacto, resultado esperado y dónde mirar si falla).
```
