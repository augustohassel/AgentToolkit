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

## Criterios de Aceptación (DoD Estricto)
- [ ] Criterio funcional verificable (entrada/salida esperada, archivo o componente afectado y validación concreta).
- [ ] **Caso de falla / borde**: Manejo seguro ante condición inválida o de error.
- [ ] Validación local ejecutada en verde.

## Contexto y supuestos
(Opcional: antecedentes, `Información pendiente:` solo si proviene de Captura rápida, `Supuestos:` con confianza `alta`/`media`/`baja` y relaciones `Originado en el relevamiento #...`, `Padre: #...`, `Bloqueado por: #...`, `Bloquea a: #...`).
```

## Modalidades y Concurrencia

- **Captura rápida (Borrador)**: Usa nivel `Liviano` (sin `analista` ni `revisor-fresco`) y registra `Información pendiente:` bajo `## Contexto y supuestos`. Debe refinarse con `actualizar-issue` antes de ejecutarse en `trabajar-issue`.
- **Refinamiento exhaustivo (*Shovel-ready*)**: Aplica DoD estricto, delimitación bajo `### Archivos del alcance`, análisis de concurrencia al partir en hijos (archivos disjuntos paralelizables vs. `Bloqueado por: #<hermano>`) y 1 pasada de `revisor-fresco` en niveles `Estándar`/`Profundo`.
