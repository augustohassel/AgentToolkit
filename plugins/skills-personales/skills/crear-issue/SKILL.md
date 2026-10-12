---
name: crear-issue
description: 'Crea un issue estructurado en GitHub (Bug, Feature, Tarea o Deuda Técnica) con criterios de aceptación y etiquetas estándar. Siempre presenta un dry-run antes de escribir.'
argument-hint: 'Descripción de la tarea, bug o funcionalidad a registrar'
---

# Crear un Issue en GitHub

Esta skill permite redactar y publicar un issue en GitHub de forma estandarizada y profesional, asegurando que cuente con contexto suficiente, pasos de reproducción o criterios de aceptación claros.

## Reglas Obligatorias

1. **Dry-Run Previo**: Antes de crear el issue en GitHub, presentar el borrador completo (Título, Tipo, Etiquetas y Cuerpo Markdown) al usuario y solicitar confirmación expresa.
2. **Uso de GitHub MCP o API**: Utilizar las herramientas oficiales de GitHub para la creación.
3. **No crear issues vacíos o genéricos**: Cada issue debe tener un propósito bien delimitado.
4. **Hechos vs. Decisiones y Rondas de Preguntas**:
   - Los hechos del repositorio o entorno los investiga el agente autónomamente.
   - Si faltan definiciones de producto, alcance o comportamiento, consultar siguiendo la guía de [Rondas de Preguntas y Respuestas Recomendadas](file:///plugins/skills-personales/rules/rondas-de-preguntas.md) (preguntas numeradas, en árbol, con respuesta recomendada y redactadas para aceptar con un "sí").
   - No redactar el borrador definitivo ni crear el issue hasta que no haya consenso.

---

## 1. Clasificación del Issue

Identificar el tipo según la necesidad:

| Tipo | Prefijo de Título | Etiquetas sugeridas |
| :--- | :--- | :--- |
| **Bug** | `[Bug]: ` | `bug` |
| **Feature** | `[Feature]: ` | `enhancement` |
| **Tarea** | `[Tarea]: ` | `task` |
| **Deuda Técnica / Refactor** | `[Deuda]: ` | `refactor`, `maintenance` |

---

## 2. Estructura del Cuerpo del Issue

### Para un Bug:
```markdown
## Descripción del Problema
Explicación clara y concisa de la falla observada.

## Pasos para Reproducir
1. Ir a '...'
2. Hacer clic en '....'
3. Ver el error

## Comportamiento Esperado vs. Actual
- **Esperado:** ...
- **Actual:** ...

## Criterios de Aceptación
- [ ] El bug queda corregido sin regresiones.
- [ ] Se añaden tests unitarios o validación manual si aplica.
```

### Para una Feature o Tarea:
```markdown
## Objetivo y Motivación
¿Qué problema resuelve o qué valor aporta esta funcionalidad?

## Alcance / Propuesta de Solución
Detalle de la implementación sugerida.

## Criterios de Aceptación
- [ ] Criterio 1
- [ ] Criterio 2
- [ ] Documentación / Tests actualizados
```

---

## 3. Flujo de Ejecución

1. Analizar el pedido del usuario y determinar el repositorio de destino (del workspace actual si no se especifica otro).
2. Generar el borrador con la plantilla correspondiente.
3. Mostrar el **Dry-Run** al usuario:
   - **Repositorio:** `<owner>/<repo>`
   - **Título:** `[Tipo]: Título descriptivo`
   - **Etiquetas:** `etiqueta-1, etiqueta-2`
   - **Rama asociada planeada:** `issue/<n>` (a crearse desde `dev`)
   - **Cuerpo:** (texto completo)
4. Solicitar confirmación. Al recibir el visto bueno, publicar el issue mediante:
   - **Herramienta MCP de GitHub**: `create_issue` (proporcionada por el plugin).
   - **Fallback API/CLI**: Si el MCP no estuviera disponible, utilizar la API REST de GitHub vía token (`$env:GITHUB_PERSONAL_ACCESS_TOKEN`) o `gh issue create`.
   - **Enlace directo Web**: Si no hay conectividad de API, proporcionar el enlace web directo pre-cargado: `https://github.com/<owner>/<repo>/issues/new?title=<titulo_url_encoded>&body=<cuerpo_url_encoded>`.
   - Devolver el enlace al issue recién creado (ej. `#14`).
5. Indicar al usuario los siguientes pasos:
   - Rama a utilizar: `issue/<n>`
   - Comando sugerido: `git checkout dev && git pull origin dev && git checkout -b issue/<n>`
   - Para iniciar el desarrollo, sugerir ejecutar la skill `trabajar-issue <n>`.


