# Regla de Diagramas de Flujo al Analizar y Bajar Requerimientos

Cuando se analiza un requerimiento, se diseña una propuesta de solución o se redacta/refina un issue (`crear-issue`, `actualizar-issue`, `trabajar-issue`), el agente debe representar visualmente el flujo para alinear el entendimiento con el usuario antes de escribir código o publicar cambios.

---

## 1. Cuándo Incluir un Diagrama de Flujo (`mermaid`)

Se incluye un bloque `mermaid` de tipo `flowchart` (`flowchart TD` o `flowchart LR`) siempre que el requerimiento o cambio involucre:
- Una **secuencia de pasos** con orden lógico.
- **Bifurcaciones o decisiones** condicionales (camino feliz vs. casos borde o de falla).
- **Cambios de estado** de una entidad o proceso.
- **Interacción entre componentes**, módulos, servicios o agentes.

### Cuándo Omitirlo
- **Cambios triviales sin flujo**: No forzar diagramas artificiales cuando el pedido consiste únicamente en corregir un texto fijo, cambiar una constante, actualizar una versión o ajustar estilos estáticos sin lógica condicional ni secuencia de pasos.

---

## 2. Reglas de Formato y Nodos Abiertos (`Por confirmar`)

1. **Tipo de diagrama**: Utilizar `flowchart TD` (de arriba hacia abajo) o `flowchart LR` (de izquierda a derecha).
2. **Sintaxis segura**: Envolver entre comillas dobles cualquier etiqueta de nodo que contenga paréntesis, corchetes, dos puntos o caracteres especiales, por ejemplo: `A["Validar entrada (JSON)"]`.
3. **Camino feliz y casos de falla**: El diagrama debe reflejar tanto el flujo principal como las salidas de error o guardas de seguridad relevantes.
4. **Nodos con decisiones aún abiertas (`Por confirmar`)**:
   - Si al presentar el análisis inicial o una ronda de preguntas todavía existe algún paso o bifurcación cuya definición depende de la respuesta del usuario, incluirlo en el diagrama marcándolo explícitamente con la etiqueta **`[Por confirmar]`** (por ejemplo: `D{"¿Reintentar o abortar? [Por confirmar]"}`).
   - Una vez que el usuario confirma la decisión, actualizar el diagrama en el borrador final del issue o plan reemplazando `[Por confirmar]` por la definición acordada.

---

## 3. Ejemplo de Uso

```mermaid
flowchart TD
    A["Recibir solicitud"] --> B{"¿Datos válidos?"}
    B -->|"No"| C["Retornar error de validación (Caso de falla)"]
    B -->|"Sí"| D{"¿Supera umbral de revisión? [Por confirmar]"}
    D -->|"No"| E["Procesar automáticamente"]
    D -->|"Sí"| F["Solicitar confirmación previa (Dry-Run)"]
```

