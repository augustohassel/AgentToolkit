# Auditoría Previa a Publicación de AgentToolkit

> **Dictamen actual:** **APTO (condicionado a promover `dev → master` antes de cambiar la visibilidad)** — **Mantener el repositorio privado hasta completar la promoción y la decisión manual del propietario.**
>
> **Aviso de gobernanza:** Este documento contiene únicamente metodología, alcance, evidencia agregada, decisiones de aceptación y conclusiones saneadas. **El cierre de esta reauditoría y del issue `#31` no autoriza el cambio automático de visibilidad del repositorio**; cualquier publicación requiere completar previamente el PR de promoción `dev → master` (para reflejar `LICENSE` y `README.md` saneado en la rama por defecto) y contar con la acción manual expresa del propietario.

---

## 1. Metadatos de la Ejecución

| Campo | Valor |
| :--- | :--- |
| **Issues de referencia** | `#30` (auditoría inicial, `NO APTO`) y `#31` (remediación y reauditoría) |
| **Fecha y hora (UTC)** | `2026-12-21T17:16Z` – `2026-12-21T17:18Z` |
| **Repositorio auditado** | `augustohassel/AgentToolkit` (`private: true`, rama por defecto: `master`) |
| **Revisión base auditada (`origin/dev`)** | `f56901da588d3ee2de6424273ce2770b910169c3` (`f56901d`, incluye remediaciones de Fase 1 vía PR `#34`) |
| **Revisión `origin/master`** | `ff1462b2ced59b4cc33a712938ee48632547e0f2` (`ff1462b`, pendiente de promoción `dev → master`) |
| **Estado del dictamen** | **APTO (condicionado a promoción `dev → master` previa al cambio de visibilidad)** |

### Referencias Git Cubiertas

- **Ramas**: `dev` (`f56901d`), `origin/dev` (`f56901d`), `issue/31` (`f56901d`), `origin/issue/31` (`3f5c14e`), `master` local (`9dd0b3c`), `origin/master` (`ff1462b`).
- **Etiquetas (9)**: `v0.1.0` (`c8dac98`), `v0.2.0` (`812fe0a`), `v0.3.0` (`2554554`), `v0.4.0` (`9cac37e`), `v0.5.0` (`4c6b6f2`), `v0.5.1` (`1286735`), `v0.5.2` (`294db5e`), `v0.5.3` (`3545969`), `v0.5.4` (`9dd0b3c`).
- **Volumen Git inspeccionado**: 46 commits totales (`git rev-list --all`), 126 blobs alcanzables (39 archivos en `origin/dev`, 38 archivos en `origin/master`, 0 archivos eliminados en todo el historial).

### Superficies de GitHub Cubiertas

| Superficie | Cobertura | Estado de acceso |
| :--- | :--- | :--- |
| Metadatos del repositorio | 1 repositorio (`private: true`, `default_branch: master`) | Completo (`HTTP 200`) |
| Issues y Pull Requests (abiertos y cerrados) | 34 ítems (15 issues + 19 PRs) | Completo (`HTTP 200`) |
| Comentarios en issues y PRs | 14 comentarios de issue, 0 comentarios de revisión de PR, 0 revisiones de PR | Completo (`HTTP 200`) |
| Comentarios en commits y milestones | 0 comentarios de commit, 0 milestones | Completo (`HTTP 200`) |
| Releases y archivos ZIP adjuntos | 9 releases (`v0.1.0` a `v0.5.4`) y 9 archivos `skills-personales.zip` (167 entradas internas inspeccionadas) | Completo (`HTTP 200`) |
| Ejecuciones y logs de GitHub Actions | 12 ejecuciones totales, 12 archivos ZIP de logs descargados e inspeccionados (24 archivos de log, 0 no disponibles) | Completo (`HTTP 200`) |
| Artefactos de GitHub Actions | 0 artefactos | Completo (`HTTP 200`) |
| Deployments, Environments y Projects v2 | 0 deployments, 0 environments, 0 Projects v2 (`GraphQL HTTP 200`) | Completo |
| Wiki, Pages y Discussions | Deshabilitados (`has_wiki: false`, `has_pages: false`, `has_discussions: false`; Wiki y Pages no disponibles en privado) | Verificado (API y web) |
| Superficies administrativas manuales (Fase 2.2) | Webhooks (`0`), Actions Secrets/Variables (`0`), Colaboradores (`0`), Protecciones de rama/Rulesets (`0`, rulesets no disponibles en plan privado actual) | Verificado manualmente por el propietario (`2026-12-21`) |

---

## 2. Herramientas, Versiones y Metodología

### Herramientas Utilizadas

| Herramienta | Versión | Función en la reauditoría |
| :--- | :--- | :--- |
| `git` | `2.51.1` | Inspección de referencias, historial completo (`--all`), metadatos de commits, blobs históricos y archivos eliminados |
| `Node.js` | `v22.23.4` | Ejecución del escáner efímero en solo lectura (fuera del repositorio) con reglas deterministas y salida estrictamente saneada (categoría, regla, ubicación y prefijo de hash, sin valores crudos) |
| `UnZip` (Info-ZIP) | `6.00` | Extracción temporal en `/tmp` de paquetes `skills-personales.zip` y logs de Actions para escaneo y borrado inmediato |
| `curl` | `8.5.0` | Verificación de entorno y conectividad con la API REST de GitHub |
| `jq` | `1.7` | Validación de sintaxis JSON en `.devcontainer/devcontainer.json` y `plugins/skills-personales/plugin.json` |
| `markdownlint-cli` | `0.50.1` | Validación de formato de `README.md` y de este documento |

> **Nota de tooling:** Las herramientas externas `gitleaks` y `trufflehog` no están instaladas en el Dev Container; el escaneo automatizado se realizó mediante reglas deterministas en `Node.js` sobre `git` y archivos extraídos, validando previamente su eficacia con señuelos sintéticos y complementando con revisión manual de los archivos remediados y las superficies de GitHub.

### Validación Previa de Controles (Prueba con Señuelos Sintéticos)

Antes de cerrar la reauditoría, se ejecutó nuevamente la autocomprobación en un directorio temporal aislado en `/tmp` (eliminado automáticamente al finalizar):

1. **Señuelo 1 (presente solo en un commit anterior)**: Repositorio temporal con una credencial sintética en el primer commit, reemplazada por un placeholder en el segundo commit para quedar ausente en `HEAD`.
   - **Resultado**: Detectado en el blob histórico (`git_decoy_detected_in_history: true`), ausente en `HEAD` (`git_decoy_absent_in_head: true`), sin imprimir el valor crudo en la salida (`leaked_git_decoy: false`).
2. **Señuelo 2 (presente dentro de un archivo ZIP)**: Archivo ZIP temporal con un documento interno conteniendo un identificador sintético de credencial.
   - **Resultado**: Detectado al descomprimir e inspeccionar la entrada interna del ZIP (`zip_decoy_detected: true`), sin imprimir el valor crudo en la salida (`leaked_zip_decoy: false`).

Ambas comprobaciones superaron la verificación de detección y saneamiento (`passed: true`).

### Flujo de Decisión Aplicado

```mermaid
flowchart TD
    A["Probar controles con 2 señuelos sintéticos (commit previo y ZIP)"] --> B["Revisar árbol, historial Git completo y superficies de GitHub"]
    B --> C["Verificar remediaciones (#31), checklist manual y aceptaciones expresas"]
    C --> D{"¿Cobertura 100% y 0 bloqueos no aceptados?"}
    D -->|"Sí"| E["Emitir APTO (condicionado a promoción dev -> master antes de publicar)"]
    D -->|"No"| F["Mantener NO APTO y repositorio privado"]
    F --> G["Remediar en canal privado y reauditar"]
    G --> B
```

---

## 3. Resultados Saneados por Categoría

| Categoría | Superficie evaluada | Resultado en reauditoría (`#31`) | Severidad / Estado |
| :--- | :--- | :--- | :--- |
| **Secretos y credenciales en Git y GitHub** | 39 archivos en `origin/dev`, 38 en `origin/master`, 126 blobs en 46 commits, 34 issues/PRs, 14 comentarios, 9 releases, 9 ZIPs (167 archivos), 12 runs de Actions (24 logs) | **0 hallazgos detectados** en todas las superficies versionadas y de GitHub | Sin hallazgos |
| **Configuración local del editor (`.vscode/`)** | Árbol local del workspace e historial Git | Carpeta `.vscode/` eliminada localmente (`0` archivos ignorados o sin seguimiento) y `0` commits históricos | **Resuelto** |
| **Rutas personales en documentación versionada (`HEAD`)** | `README.md` y árbol completo en `origin/dev` (`f56901d`) | **0 hallazgos en `origin/dev`** (`README.md` saneado con placeholder portable y sin referencia a `.vscode/`, supera `markdownlint`). En `origin/master` (`ff1462b`) aún figura la versión previa hasta promover `dev → master` | **Resuelto en `dev`** *(pendiente de promoción a `master`)* |
| **Rutas personales históricas en Git (`README.md`)** | 126 blobs alcanzables en 46 commits | 9 blobs históricos de `README.md` conservan el ejemplo anterior (`0` en otros archivos). **El propietario aceptó expresamente este rastro histórico** el `2026-12-21` (Opción B, omitiendo la reescritura de historial) | **Aceptado expresamente por el propietario** |
| **Metadatos de autoría en commits Git** | Metadatos de autor y committer en 46 commits (`--all`) | Presencia de correo personal en metadatos de commits (68 ocurrencias junto a 24 `noreply`). **El propietario aceptó expresamente esta exposición** el `2026-12-21` (Opción B, sin reescritura de historial) | **Aceptado expresamente por el propietario** |
| **Estado e historial del issue `#20`** | Código actual, historial Git y texto del issue `#20` en GitHub | Issue `#20` **saneado (`0` hallazgos) y cerrado** (`2026-12-21T16:33:19Z`), manteniendo `0` rastros en historial Git | **Resuelto** |
| **Licencia y permisos de redistribución** | Raíz del repo, `plugin.json`, `release-plugin.yml` y API de GitHub | `LICENSE` (MIT) presente en `origin/dev`, `"license": "MIT"` en `plugin.json` y `LICENSE` empaquetado en futuros ZIPs por `release-plugin.yml`. La API reporta aún `license: null` porque `master` todavía no recibió la promoción de `dev` | **Resuelto en `dev`** *(pendiente de promoción a `master`)* |
| **Superficies administrativas en GitHub Web** | Webhooks, Actions Secrets/Variables, Colaboradores, Wiki/Pages/Discussions y Protecciones de rama | Verificación manual del propietario (`2026-12-21`): `0` webhooks, `0` secretos/variables, `0` colaboradores, Discussions desactivado, Wiki/Pages no disponibles en privado, sin rulesets (no aplican en plan privado actual) | **Verificado** *(protecciones opcionales al publicar)* |
| **Materiales de terceros y referencias privadas** | Árbol completo, skills, reglas, ejemplos, scripts, issues, PRs, releases y logs de Actions | **0 materiales propietarios de terceros redistribuidos** y **0 referencias corporativas o a repositorios privados** | Sin bloqueos |

### Revisión de Archivos del Alcance (`origin/dev` + cierre `issue/31`)

- `LICENSE`: **Presente** en la raíz del repositorio con texto estándar de licencia MIT.
- `README.md`: **Saneado** (placeholder genérico portable sin rutas personales ni referencia a `.vscode/`, enlaces relativos portables para GitHub Web y listado de `docs/auditoria-publicacion.md`; supera `markdownlint`).
- `.devcontainer/devcontainer.json`: **Saneado y verificado** (sintaxis JSON validada con `jq`, sin `runArgs` ni `--security-opt seccomp=unconfined`, usa `${localWorkspaceFolder}/plugins` y propagación por variable de entorno; verificado en el Dev Container activo bajo `Seccomp: 2` con filtros activos y ejecución sin errores de `git`, `node`, `jq`, `markdownlint`, `shellcheck`, `pwsh`, `gh` y `unzip`).
- `.devcontainer/post-create.sh`: **Sin secretos ni rutas personales**; verifica presencia de variable de entorno sin imprimir su valor.
- `.github/workflows/release-plugin.yml`: **Actualizado y protegido**; empaqueta `plugins/skills-personales` junto con `LICENSE` dentro de `skills-personales.zip`, usa `permissions: contents: write` con acciones públicas estándar e incluye guarda defensiva (`git ls-remote`) que omite la publicación si el tag `v${VERSION}` ya existe en `origin` para evitar sobrescribir releases históricos.
- `plugins/skills-personales/mcp_config.json`: **Sin secretos ni rutas personales**; referencia únicamente paquetes y esquemas públicos.
- `plugins/skills-personales/plugin.json`: **Actualizado y válido** (sintaxis JSON validada con `jq`; declara `"license": "MIT"`, mantiene `"version": "0.5.4"`).

---

## 4. Evaluación Específica: Issue `#20`, Licencias, Historial y Terceros

### 4.1 Trazabilidad de Issue `#20` y Política de Releases Históricos

- **Issue `#20`**: Verificado como cerrado (`2026-12-21T16:33:19Z`) y saneado (`0` hallazgos) en GitHub, manteniendo `0` rastros históricos de rutas de host en todo `--all`.
- **Releases históricos (`v0.1.0`..`v0.5.4`)**: Por decisión del propietario, los **9 assets `skills-personales.zip`** publicados se conservan intactos sin reempaquetar (verificados con `0` secretos y `0` rutas personales; carecen únicamente de `LICENSE`).
- **Publicación de nuevo release con `LICENSE` (`0.5.5`)**: `.github/workflows/release-plugin.yml` ya cuenta con guarda defensiva que omite la publicación si `v0.5.4` existe en `origin`, por lo que promover `dev → master` no sobrescribirá los 9 ZIPs históricos. Cuando se desee emitir el primer release público con `LICENSE` incluido dentro de `skills-personales.zip`, bastará con incrementar `"version"` en `plugins/skills-personales/plugin.json` (p. ej. a `0.5.5`) antes de promover a `master`.

### 4.2 Decisión de Aceptación del Propietario sobre el Historial Git (Opción B)

El `2026-12-21`, durante la ejecución de `#31`, el propietario resolvió expresamente **omitir la Fase 3 (reescritura de historial Git con `git filter-repo` y `force-push`)** aceptando de forma consciente:

1. La presencia de su dirección de correo personal en metadatos de autor/committer del historial Git.
2. La presencia de la ruta local histórica en los 9 blobs previos de `README.md` (ya eliminada del `HEAD` de `dev` y próxima a eliminarse del `HEAD` de `master` con la promoción `dev → master`).

Esta decisión preserva intactos todos los hashes de commits, etiquetas (`v0.1.0`..`v0.5.4`), firmas GPG de GitHub y referencias históricas de PRs sin operaciones destructivas sobre el remoto.

### 4.3 Materiales y Referencias de Terceros

- **Contenido propio vs. terceros**: Todos los archivos versionados y las 167 entradas de los 9 ZIPs publicados son originales del proyecto; no hay archivos, binarios ni librerías vendored de terceros.
- **Dependencias referenciadas externamente** (no redistribuidas): imagen base de Dev Containers (`mcr.microsoft.com/devcontainers/base:ubuntu-24.04`), Features oficiales fijadas en `.devcontainer/devcontainer-lock.json`, extensiones públicas de VS Code, linters públicos (`shellcheck`, `markdownlint-cli`), `@modelcontextprotocol/server-github` vía `npx`, esquema público `agent-plugins.org` y GitHub Actions públicas (`actions/checkout@v4`, `softprops/action-gh-release@v2`).

---

## 5. Límites de Cobertura y Vigencia

1. **Asincronía actual entre `dev` y `master`**: Las remediaciones de Fase 1 (`LICENSE`, `README.md` saneado, `plugin.json`, `release-plugin.yml`, `devcontainer.json`) están integradas y verificadas en `origin/dev` (`f56901d`), pero aún **no** en `origin/master` (`ff1462b`). La visibilidad no debe cambiarse a pública hasta completar la promoción `dev → master`.
2. **Protecciones de rama en plan privado**: En la revisión manual del `2026-12-21`, GitHub advirtió que los *rulesets* no aplican en el repositorio privado con el plan actual. La activación de reglas de protección sobre `master` (y opcionalmente `dev`) queda como acción recomendada al momento de cambiar la visibilidad a pública.
3. **Motor de escaneo**: Al no contar con `gitleaks` ni `trufflehog` instalados en el contenedor, la detección automatizada dependió de reglas deterministas en `Node.js` (validadas con los 2 señuelos sintéticos) más revisión manual.
4. **Regla de caducidad**: Esta fotografía es válida para `origin/dev` (`f56901d`), los ajustes de cierre de `#31` verificados en `issue/31` (`README.md`, `.github/workflows/release-plugin.yml` y este documento) y el estado de GitHub verificado el `2026-12-21T17:16Z–17:18Z`. Ante nuevos cambios de código, workflows o documentación distintos de la promoción prevista de `dev → master` (y el eventual bump de versión del plugin), se debe repetir la validación antes de publicar.

---

## 6. Dictamen Final y Precondiciones para Publicación

- **Dictamen**: **APTO (condicionado a promover `dev → master` antes de cambiar la visibilidad)**.
- **Acción inmediata**: **Mantener `augustohassel/AgentToolkit` privado** hasta completar el cierre de `#31` y las precondiciones listadas abajo.
- **Precondiciones obligatorias antes de cambiar manualmente la visibilidad a pública**:
  1. Integrar este PR de cierre de `#31` en `dev`.
  2. Abrir y mergear el PR de promoción **`dev → master`** *(opcionalmente incrementando `"version"` en `plugins/skills-personales/plugin.json` a `0.5.5` si se desea emitir de inmediato el primer release con `LICENSE` en el ZIP; si se mantiene `0.5.4`, la guarda de `.github/workflows/release-plugin.yml` omitirá de forma segura la publicación sin sobrescribir `v0.5.4`)*.
  3. Verificar en GitHub que `master` contiene `README.md` saneado y que la portada / API del repositorio detecta la licencia **`MIT`**.
  4. *(Recomendado tras pasar a público)* Configurar protecciones de rama / *rulesets* en `master` (bloquear `force-push`, borrado de rama y requerir PR), que pasan a estar disponibles en repositorios públicos.
  5. Ejecutar el cambio de visibilidad únicamente por decisión y acción manual del propietario en `Settings → General → Danger Zone`.
