# Clasificación y Plantillas Estándar de Issues

## Tabla de Tipos

| Tipo | Prefijo | Etiquetas sugeridas | Cuándo usarlo |
| :--- | :--- | :--- | :--- |
| **Bug** | `[Bug]:` | `bug` | Falla o comportamiento inesperado. |
| **Feature** | `[Feature]:` | `enhancement` | Funcionalidad nueva o mejora aún por evaluar/diseñar. |
| **Tarea** | `[Tarea]:` | `task` | Trabajo priorizado y refinado, listo para implementar. |
| **Deuda Técnica** | `[Deuda]:` | `refactor`, `maintenance` | Refactorización, limpieza o mejora interna sin cambio funcional externo. |
| **Documentación** | `[Docs]:` | `documentation` | Documentación externa del proyecto (`README.md`, guías en `docs/`). Modificar `AGENTS.md`, reglas o `SKILL.md` corresponde a `[Feature]:`, `[Tarea]:` o `[Bug]:`. |

## Estructura Canónica de `[Tarea]:` / `[Feature]:` / `[Deuda]:` / `[Docs]:`

```markdown
## Objetivo y Motivación
Descripción del problema o valor que aporta el cambio.

## Alcance / Propuesta de Solución

<!-- version-alcance: YYYY-MM-DDTHH:MM:SSZ -->
### Archivos del alcance
- `ruta/al/archivo1`
- `ruta/al/archivo2` (nuevo)

### Fuera de alcance
- Elementos explícitamente excluidos.

### Flujo o detalle de implementación
Detalle y diagrama `mermaid` (`flowchart`) si hay pasos o decisiones.

## Criterios de Aceptación
- [ ] Criterio funcional verificable.
- [ ] **Caso de falla / borde**: Manejo seguro ante condición inválida o de error.
- [ ] Validación local ejecutada en verde.

## Contexto y supuestos
(Opcional: antecedentes, `Supuestos:` con confianza `alta`/`media`/`baja` y relaciones `Padre: #...`, `Bloqueado por: #...`, `Bloquea a: #...`).
```
