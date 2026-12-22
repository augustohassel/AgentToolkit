# Directrices de Desarrollo y Catálogo de 6 Dimensiones

Referencia autocontenida de la skill `revisar-directrices`. Define el formato estándar de `.github/instructions/<tema>.instructions.md`, el catálogo de las 6 dimensiones de auditoría y plantillas base agnósticas por stack.

---

## 1. Formato Estándar (`.github/instructions/<tema>.instructions.md`)

Cada archivo de directrices reside en `.github/instructions/<tema>.instructions.md` (por ejemplo, `desarrollo-ts.instructions.md`, `desarrollo-python.instructions.md` o `desarrollo.instructions.md`).

### Frontmatter YAML Obligatorio

```yaml
---
description: 'Directrices de desarrollo de <tema> para <repo>: arquitectura, estilo, manejo de errores, pruebas y criterios de simplificación.'
applyTo: '<glob1>, <glob2>'
---
```

- `description`: resumen conciso de qué cubre la directriz y a qué stack o área aplica.
- `applyTo`: uno o más patrones glob separados por coma que delimitan los archivos alcanzados (por ejemplo `src/**/*.ts, src/**/*.tsx`, `**/*.py` o `**/*.md, **/*.sh`). Tanto `supervisor` como las revisiones automáticas en GitHub filtran las directrices según este campo.

### Estructura Recomendada del Cuerpo

```markdown
# Directrices de desarrollo: <Tema / Stack>

Convenciones técnicas y criterios de calidad para este repositorio.

## Arquitectura y diseño

- <Separación de capas, modularidad y responsabilidades.>

## Patrones esperados (Do / Don't)

- **Hacer (Do):** <práctica idiomática y recomendada>.
- **Evitar (Don't):** <antipatrón desaconsejado>.
- **Comentarios:** comentar solo el porqué (una decisión, restricción o riesgo); evitar código comentado, banners o comentarios que repiten lo obvio.

## Manejo de errores y casos borde

- <Validaciones de entrada, manejo de errores y casos borde frecuentes.>

## Datos, consultas y librerías compartidas

- <Parametrización de consultas, manejo seguro de credenciales y reuso de utilidades internas.>

## Pruebas y validación

- <Ubicación de tests y comandos exactos de validación local.>

## Criterios de simplificación

- <Qué simplificar activamente en el `git diff` (anidamientos profundos, duplicación, código muerto).>
- <Qué NO hacer al simplificar (evitar abstracciones especulativas o refactors fuera de alcance).>
```

---

## 2. Catálogo de las 6 Dimensiones de Auditoría

| # | Dimensión | Foco de auditoría |
| :--- | :--- | :--- |
| 1 | **Arquitectura y diseño** | Separación de capas, modularidad, ubicación de componentes, responsabilidades únicas y ausencia de dependencias circulares. |
| 2 | **Estilo y tipado** | Nomenclatura, tipado estricto / firmas, consistencia de imports, linters/formatters y comentarios enfocados en el porqué. |
| 3 | **Manejo de errores y casos borde** | Excepciones o códigos de error claros, validaciones tempranas (*guard clauses*), valores nulos/vacíos y timeouts. |
| 4 | **Datos, consultas y librerías compartidas** | Consultas parametrizadas, manejo seguro de secretos por variables de entorno y reutilización de utilidades compartidas del repo. |
| 5 | **Pruebas y validación local** | Ubicación y alcance de tests unitarios/integración, mocks de dependencias externas y comandos rápidos de validación local. |
| 6 | **Criterios de simplificación** | Directrices concretas para `supervisor` en modo `profundo`: qué simplificar dentro del diff y qué abstracciones prematuras evitar. |

---

## 3. Plantillas Base Agnósticas por Stack

### A. TypeScript / React / Node.js (`desarrollo-ts.instructions.md`)

```markdown
---
description: 'Directrices de desarrollo en TypeScript/Node para el repositorio: arquitectura, tipado, errores, pruebas y simplificación.'
applyTo: 'src/**/*.ts, src/**/*.tsx, scripts/**/*.mjs'
---

# Directrices de desarrollo: TypeScript / Node.js

## Arquitectura y diseño

- Mantener separación clara entre lógica de dominio pura, adaptadores de E/S y capa de interfaz o CLI.
- Preferir módulos pequeños y cohesivos con exportaciones explícitas.

## Patrones esperados (Do / Don't)

- **Hacer (Do):** usar tipado estricto (evitar `any`), `const` por defecto y funciones puras cuando no haya E/S.
- **Evitar (Don't):** silenciar excepciones con `catch` vacíos o acoplar lógica de negocio a detalles de transporte/UI.
- **Comentarios:** explicar solo decisiones no obvias, restricciones externas o riesgos; evitar banners y código comentado.

## Manejo de errores y casos borde

- Validar entradas en los bordes del sistema con mensajes accionables.
- Contemplar respuestas vacías, `null`/`undefined` y fallos de red/timeouts.

## Datos, consultas y librerías compartidas

- Leer secretos y configuración únicamente desde variables de entorno sin valores sensibles hardcodeados.
- Reutilizar utilidades existentes del repositorio antes de duplicar lógica auxiliar.

## Pruebas y validación

- Ejecutar `npm test`, linter y build local antes de abrir Pull Request.

## Criterios de simplificación

- Reducir anidamientos mediante retornos anticipados (*guard clauses*) y eliminar duplicación introducida en el diff.
- No crear abstracciones genéricas ni helpers para un único punto de uso.
```

### B. Python (`desarrollo-python.instructions.md`)

```markdown
---
description: 'Directrices de desarrollo en Python para el repositorio: tipado, estilo, manejo de errores, pruebas y simplificación.'
applyTo: '**/*.py'
---

# Directrices de desarrollo: Python

## Arquitectura y diseño

- Delimitar responsabilidades por módulo separando acceso a datos, lógica de negocio y puntos de entrada (API/CLI).
- Diseñar funciones puras y testeables para transformaciones de datos.

## Patrones esperados (Do / Don't)

- **Hacer (Do):** incluir *type hints* en firmas públicas y aplicar formato consistente (`ruff` / `black`).
- **Evitar (Don't):** capturar `except Exception:` genérico sin contexto ni usar estructuras mutables como argumentos por defecto.
- **Comentarios:** comentar únicamente el porqué de decisiones o restricciones; no repetir lo que expresa el código.

## Manejo de errores y casos borde

- Lanzar excepciones específicas y liberar recursos con *context managers* (`with`).
- Cubrir entradas vacías, tipos inválidos y timeouts de red o base de datos.

## Datos, consultas y librerías compartidas

- Usar siempre consultas parametrizadas y configuración mediante variables de entorno.
- Reutilizar clientes y utilidades compartidas del proyecto.

## Pruebas y validación

- Tests automatizados con `pytest` y chequeos estáticos (`ruff check`, `python3 -m py_compile`).

## Criterios de simplificación

- Simplificar condicionales complejos con *guard clauses* y comprensiones legibles.
- No introducir jerarquías de clases donde alcanza una función simple.
```

### C. Bash / PowerShell / Markdown (`desarrollo-scripts-docs.instructions.md`)

```markdown
---
description: 'Directrices de desarrollo para scripts y documentación Markdown: portabilidad, manejo de errores y simplificación.'
applyTo: '**/*.sh, **/*.ps1, **/*.md, **/*.json'
---

# Directrices de desarrollo: Scripts y Documentación

## Arquitectura y diseño

- Mantener scripts idempotentes, con modo dry-run por defecto ante acciones destructivas y sin rutas locales dependientes de una sola máquina.
- Preservar una única fuente de verdad en documentación y enlazar referencias en lugar de duplicarlas sin necesidad.

## Patrones esperados (Do / Don't)

- **Hacer (Do):** usar `set -euo pipefail` en Bash, entrecomillar variables (`"$var"`) y validar JSON/Markdown con linters.
- **Evitar (Don't):** crear archivos temporales sueltos en el árbol versionado o relajar guardas de confirmación.
- **Comentarios:** explicar únicamente supuestos de entorno, compatibilidad o guardas no obvias.

## Manejo de errores y casos borde

- Verificar códigos de salida, dependencias faltantes y parámetros vacíos devolviendo mensajes claros en `stderr`.

## Pruebas y validación

- Ejecutar `shellcheck`, `markdownlint` y validadores estructurales del repositorio antes del PR.

## Criterios de simplificación

- Reducir redundancia en scripts y documentación manteniendo redacción concisa y determinística.
- No introducir capas de indirección que dificulten leer el flujo real de un script corto.
```
