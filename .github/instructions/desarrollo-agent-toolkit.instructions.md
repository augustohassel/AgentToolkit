---
description: 'Directrices de desarrollo para AgentToolkit: arquitectura multiplataforma, Node ESM, Bash/PowerShell, Markdown, validación local y criterios de simplificación.'
applyTo: '**/*.mjs, **/*.sh, **/*.ps1, **/*.md, **/*.json'
---

# Directrices de Desarrollo: AgentToolkit

Convenciones técnicas y criterios de calidad para scripts, skills, subagentes, reglas y manifiestos de `AgentToolkit`.

## Arquitectura y diseño

- Mantener una **única fuente de verdad** en la raíz (`skills/`, `agents/`, `rules/`, `.mcp.json`); nunca duplicar archivos editables dentro de `plugins/skills-personales/`.
- Preservar la **autocontención estricta** dentro de cada `skills/<nombre>/`: sin enlaces que escapen de la carpeta (`../../rules/...`, `file:///...`) ni symlinks internos.
- Mantener la suite `evals/` fuera de los directorios distribuibles del plugin para que registrar corridas no obligue a subir la versión SemVer.

## Patrones esperados (Do / Don't)

- **Hacer (Do):** usar Node.js ESM sin dependencias externas innecesarias en `scripts/*.mjs`, `set -euo pipefail` y variables entrecomilladas (`"$var"`) en scripts Bash, frontmatter YAML estricto en skills/agentes/directrices y lenguaje imperativo y agnóstico en Markdown.
- **Evitar (Don't):** introducir referencias corporativas o acoplamiento exclusivo a un único cliente de agente, crear archivos temporales (`.tmp`, `.new`, `.bak`) en el árbol de trabajo o relajar guardas de dry-run y confirmación de `git push`.
- **Comentarios:** explicar únicamente el porqué (decisiones no obvias, restricciones de portabilidad o guardas de seguridad); evitar banners, código comentado o comentarios que repiten lo que ya expresa el código.

## Manejo de errores y casos borde

- Todo script destructivo o de limpieza (como `limpiar-ramas.sh` / `.ps1`) debe operar en modo dry-run por defecto y abortar con mensaje claro en `stderr` ante árbol sucio, commits sin pushear o ramas protegidas (`dev`, `master`, `main`).
- En `scripts/*.mjs`, fallar con código de salida distinto de `0` reportando el archivo y motivo exacto de cada error antes de terminar.

## Datos, configuración y manifiestos compartidos

- Nunca almacenar tokens, API keys ni credenciales en `.mcp.json`, scripts, issues ni `evals/`; referenciar únicamente variables de entorno (`GITHUB_PERSONAL_ACCESS_TOKEN`).
- Sincronizar siempre la versión SemVer en los 4 manifiestos mediante `node scripts/version-plugin.mjs --bump patch|minor|major`.

## Pruebas y validación

- Ejecutar en verde antes de cualquier PR:
  - `node scripts/check-frontmatter.mjs`
  - `node scripts/build-antigravity-plugin.mjs`
  - `node scripts/version-plugin.mjs --check-evals --base origin/dev`
  - `markdownlint "**/*.md" --ignore dist --ignore node_modules`
  - `shellcheck .devcontainer/post-create.sh scripts/link-skills.sh skills/cerrar-issue/scripts/limpiar-ramas.sh`
- Registrar corridas reales de `evaluador` en `evals/README.md` para toda skill, regla o subagente modificado.

## Criterios de simplificación

- Reducir anidamientos innecesarios con retornos anticipados (*guard clauses*) y eliminar duplicación introducida dentro del `git diff`.
- Mantener la redacción de skills, reglas y agentes concisa y determinística sin repetir reglas ya enlazadas dentro de la misma carpeta.
- **No** crear abstracciones genéricas ni helpers para un único punto de uso, y **no** refactorizar archivos fuera del alcance acordado del issue (reportarlos para evaluar un issue `[Deuda]:`).
