# Diagramas de Flujo (`mermaid`)

Incluir o actualizar un bloque `mermaid` (`flowchart TD` o `flowchart LR`) cuando el issue refinado involucre secuencia de pasos, bifurcaciones, cambios de estado o interacción entre componentes. Omitirlo en cambios triviales sin flujo.

- Envolver entre comillas dobles etiquetas con caracteres especiales (ej. `A["Validar entrada (JSON)"]`).
- Reflejar camino feliz y salidas de error / casos de falla.
- Marcar decisiones aún abiertas con `[Por confirmar]` durante las rondas y resolverlas antes del dry-run definitivo.
