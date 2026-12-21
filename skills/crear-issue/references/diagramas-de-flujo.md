# Diagramas de Flujo (`mermaid`)

Incluir un bloque `mermaid` de tipo `flowchart` (`flowchart TD` o `flowchart LR`) siempre que el requerimiento involucre secuencia de pasos, bifurcaciones condicionales, cambios de estado o interacción entre componentes. Omitirlo en cambios triviales sin flujo (textos fijos, constantes, versiones o estilos estáticos).

## Reglas de Formato

1. **Tipo**: `flowchart TD` o `flowchart LR`.
2. **Sintaxis segura**: Envolver entre comillas dobles cualquier etiqueta con paréntesis, corchetes, dos puntos o caracteres especiales (ej. `A["Validar entrada (JSON)"]`).
3. **Camino feliz y casos de falla**: Reflejar tanto el flujo principal como las guardas de seguridad o salidas de error relevantes.
4. **Nodos abiertos (`[Por confirmar]`)**:
   - Marcar con `[Por confirmar]` cualquier bifurcación o paso cuya definición dependa de la ronda de preguntas (ej. `D{"¿Reintentar o abortar? [Por confirmar]"}`).
   - Al confirmarse la decisión, reemplazar `[Por confirmar]` por la definición acordada antes del dry-run final.
