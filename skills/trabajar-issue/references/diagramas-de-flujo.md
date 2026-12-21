# Diagramas de Flujo (`mermaid`)

Incluir un bloque `mermaid` (`flowchart TD` o `flowchart LR`) al analizar o acordar un requerimiento con secuencia de pasos, bifurcaciones, cambios de estado o interacción entre componentes. Omitirlo en cambios triviales sin flujo.

- Envolver entre comillas dobles etiquetas con paréntesis, corchetes, dos puntos o caracteres especiales (ej. `A["Validar entrada (JSON)"]`).
- Reflejar camino feliz y casos borde o guardas de seguridad.
- Marcar con `[Por confirmar]` cualquier nodo aún abierto durante las rondas y actualizarlo al cerrarse la definición.
