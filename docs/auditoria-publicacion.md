# Auditoría Previa a Publicación de AgentToolkit

> **Dictamen actual:** **NO APTO** — **Mantener el repositorio privado.**
>
> **Aviso de gobernanza:** Este documento contiene únicamente metodología, alcance, evidencia agregada y conclusiones saneadas. **El cierre de esta auditoría no autoriza el cambio de visibilidad del repositorio**; cualquier publicación futura requiere completar la remediación por separado, ejecutar una reauditoría integral y contar con la decisión expresa del propietario.

---

## 1. Metadatos de la Ejecución

| Campo | Valor |
| :--- | :--- |
| **Issue de referencia** | `#30` |
| **Fecha y hora (UTC)** | `2026-12-20T22:55Z` – `2026-12-20T22:56Z` |
| **Repositorio auditado** | `augustohassel/AgentToolkit` (`private: true`) |
| **Revisión base auditada (`origin/dev`)** | `f93565bafb441df3d5a8a5fe82ae509023792127` (`f93565b`) |
| **Revisión `origin/master`** | `86927efbf5abb6929811f94890490409d0f08121` (`86927ef`, sin diferencias de contenido en árbol respecto de `origin/dev`) |
| **Estado del dictamen** | **NO APTO** (mantener privado) |

### Referencias Git Cubiertas

- **Ramas**: `dev` (`f93565b`), `origin/dev` (`f93565b`), `master` local (`9dd0b3c`), `origin/master` (`86927ef`).
- **Etiquetas (9)**: `v0.1.0` (`c8dac98`), `v0.2.0` (`812fe0a`), `v0.3.0` (`2554554`), `v0.4.0` (`9cac37e`), `v0.5.0` (`4c6b6f2`), `v0.5.1` (`1286735`), `v0.5.2` (`294db5e`), `v0.5.3` (`3545969`), `v0.5.4` (`9dd0b3c`).
- **Volumen Git inspeccionado**: 40 commits totales (`git rev-list --all`), 119 blobs alcanzables (37 archivos en `HEAD`, 0 archivos eliminados en todo el historial).

### Superficies de GitHub Cubiertas

| Superficie | Cobertura | Estado de acceso |
| :--- | :--- | :--- |
| Metadatos del repositorio | 1 repositorio | Completo (`HTTP 200`) |
| Issues y Pull Requests (abiertos y cerrados) | 30 ítems (14 issues + 16 PRs) | Completo (`HTTP 200`) |
| Comentarios en issues y PRs | 11 comentarios de issue, 0 comentarios de revisión de PR, 0 revisiones de PR | Completo (`HTTP 200`) |
| Comentarios en commits y milestones | 0 comentarios de commit, 0 milestones | Completo (`HTTP 200`) |
| Releases y archivos ZIP adjuntos | 9 releases (`v0.1.0` a `v0.5.4`) y 9 archivos `skills-personales.zip` (167 entradas internas inspeccionadas) | Completo (`HTTP 200`) |
| Ejecuciones y logs de GitHub Actions | 12 ejecuciones totales, 12 archivos ZIP de logs descargados e inspeccionados (24 archivos de log, 0 no disponibles) | Completo (`HTTP 200`) |
| Artefactos de GitHub Actions | 0 artefactos | Completo (`HTTP 200`) |
| Deployments, Environments y Projects v2 | 0 deployments, 0 environments, 0 Projects v2 (`GraphQL HTTP 200`) | Completo |
| Wiki, Pages y Discussions | Deshabilitados (`has_wiki: false`, `has_pages: false`, `has_discussions: false`) | Verificado |

---

## 2. Herramientas, Versiones y Metodología

### Herramientas Utilizadas

| Herramienta | Versión | Función en la auditoría |
| :--- | :--- | :--- |
| `git` | `2.51.1` | Inspección de referencias, historial completo (`--all`), metadatos de commits, blobs históricos y archivos eliminados |
| `Node.js` | `v22.23.4` | Ejecución del escáner efímero de auditoría en solo lectura (fuera del repositorio) con reglas deterministas y salida estrictamente saneada (solo categoría, regla, ubicación y prefijo de hash, sin valores crudos) |
| `UnZip` (Info-ZIP) | `6.00` | Extracción temporal en `/tmp` de paquetes `skills-personales.zip` y logs de Actions para escaneo y borrado inmediato |
| `curl` | `8.5.0` | Verificación de conectividad de endpoints de la API REST de GitHub |
| `jq` | `1.7` | Inspección estructurada de respuestas JSON sin persistir informes crudos |
| `markdownlint-cli` | `0.50.0` | Validación de formato de este documento |

> **Nota de tooling:** Las herramientas externas `gitleaks` y `trufflehog` no estaban instaladas en el Dev Container al momento de la ejecución; el escaneo se realizó mediante reglas deterministas en `Node.js` sobre `git` y archivos extraídos, validando previamente su efectividad con señuelos sintéticos y complementando con revisión manual de los 37 archivos versionados y los 30 issues/PRs.

### Validación Previa de Controles (Prueba con Señuelos Sintéticos)

Antes de auditar el repositorio real, se ejecutó una autocomprobación en un directorio temporal aislado fuera del workspace (eliminado automáticamente al finalizar):

1. **Señuelo 1 (presente solo en un commit anterior)**: Se creó un repositorio temporal con una credencial sintética en el primer commit, reemplazada en el segundo commit para que no existiera en `HEAD`.
   - **Resultado**: Detectado en el blob histórico (`git:history-blob`), ausente en `HEAD`, sin imprimir el valor crudo en la salida (`leaked_git_decoy: false`).
2. **Señuelo 2 (presente dentro de un archivo ZIP)**: Se generó un archivo ZIP con un documento interno conteniendo un identificador sintético de credencial.
   - **Resultado**: Detectado al descomprimir e inspeccionar la entrada interna del ZIP, sin imprimir el valor crudo en la salida (`leaked_zip_decoy: false`).

Ambas comprobaciones superaron la verificación de detección y saneamiento (`passed: true`).

### Flujo de Decisión Aplicado

```mermaid
flowchart TD
    A["Probar controles con 2 señuelos sintéticos (commit previo y ZIP)"] --> B["Revisar árbol, historial Git completo y superficies de GitHub"]
    B --> C["Evaluar #20, licencias y materiales de terceros"]
    C --> D{"¿Cobertura 100% y sin hallazgos bloqueantes?"}
    D -->|"Sí"| E["Registrar aptitud para decisión posterior del propietario"]
    D -->|"No"| F["Emitir NO APTO y mantener repositorio privado"]
    F --> G["Remediar en canal privado y reauditar antes de publicar"]
    G --> B
```

---

## 3. Resultados Saneados por Categoría

| Categoría | Superficie evaluada | Resultado | Severidad / Estado |
| :--- | :--- | :--- | :--- |
| **Secretos y credenciales en Git y GitHub** | 37 archivos en `HEAD`, 119 blobs en 40 commits, 30 issues/PRs, 11 comentarios, 9 releases, 9 ZIPs (167 archivos), 12 runs de Actions (24 logs) | **0 hallazgos detectados** en superficies versionadas y publicadas en GitHub | Sin hallazgos |
| **Configuración local del editor (`.vscode/`)** | Árbol local no versionado (`.vscode/*` en `.gitignore`) e historial Git | **0 commits en historial Git**; sin embargo, existe un archivo local ignorado en el workspace que coincide con patrón de secreto | **Advertencia de higiene local** (no expuesto en Git/GitHub; remediar localmente antes de compartir entorno) |
| **Rutas personales en documentación versionada e historial Git** | `README.md` en `HEAD` (`dev` y `master`) y 8 blobs históricos de `README.md` | Detectada **ruta absoluta personal de usuario de sistema operativo** en un ejemplo de configuración local (presente en `HEAD` y en el historial Git; ausente en los 9 ZIPs de release) | **Bloqueante** |
| **Metadatos de autoría en commits Git** | Metadatos de autor y committer en los 40 commits (`--all`) | Detectada **dirección de correo electrónico personal** (dominio externo) en metadatos de commits del historial Git (junto a la dirección `noreply` de GitHub en merges) | **Bloqueante** (requiere decisión expresa de aceptación o saneamiento de historial por separado) |
| **Estado e historial del issue #20** | Código actual (`dev`/`master`), historial Git y texto del issue #20 en GitHub | Ver detalle saneado en la Sección 4: código ya portable y sin rastros en commits Git, pero el issue #20 permanece abierto y su descripción conserva referencias a la estructura local de carpetas del host | **Bloqueante** |
| **Licencia y permisos de redistribución** | Raíz del repo, metadatos GitHub (`license: null`), `plugin.json` y ZIPs de release | **Sin licencia declarada** en repositorio, manifiesto ni paquetes publicados | **Bloqueante** |
| **Materiales de terceros y referencias privadas** | Árbol completo, skills, reglas, ejemplos, scripts, issues, PRs, releases y logs de Actions | **0 materiales propietarios de terceros redistribuidos** y **0 referencias corporativas o a repositorios privados** detectadas | Sin bloqueos |

### Revisión de Archivos Prioritarios del Alcance (Solo Lectura)

- `README.md`: **Con hallazgo bloqueante** (contiene ejemplo con ruta personal absoluta del host en `HEAD` y en 8 versiones históricas; además menciona `.vscode/` en el árbol ilustrativo).
- `.devcontainer/devcontainer.json`: **Sin secretos ni rutas personales** (usa `${localWorkspaceFolder}/plugins` y propaga el token de GitHub mediante variable de entorno del host). Como nota técnica no bloqueante para futuros consumidores públicos, declara `runArgs` con perfil de seguridad relajado (`seccomp=unconfined`).
- `.devcontainer/post-create.sh`: **Sin secretos ni rutas personales**; instala únicamente herramientas públicas estándar y verifica presencia de variable de entorno sin imprimir su valor.
- `.github/workflows/release-plugin.yml`: **Sin secretos ni rutas personales**; empaqueta únicamente `plugins/skills-personales` y usa `permissions: contents: write` con acciones públicas conocidas.
- `plugins/skills-personales/mcp_config.json`: **Sin secretos ni rutas personales**; configura el servidor MCP oficial por referencia de paquete público.
- `plugins/skills-personales/plugin.json`: **Sin secretos ni rutas personales**; carece de campo de licencia (alineado con el bloqueo general de licencia).

---

## 4. Evaluación Específica: Issue #20, Licencias y Materiales de Terceros

### 4.1 Estado e Historial del Issue #20

- **Estado en GitHub**: El issue `#20` permanece **abierto**.
- **Estado del código en `dev` y `master`**: `.devcontainer/devcontainer.json` ya utiliza la variable portable `${localWorkspaceFolder}/plugins` desde el primer commit en que el archivo ingresó al repositorio (`3b73910`, PR `#21` / `#22`). No existen diferencias entre `origin/dev` y `origin/master`.
- **Rastros históricos en Git**: La búsqueda sobre todo el historial Git (`--all`) confirmó **0 commits** con referencias a la variable de entorno local de Windows ni a la ruta anterior en `.devcontainer/devcontainer.json`.
- **Bloqueo remanente**: El cuerpo del issue `#20` en GitHub conserva la referencia textual a la ruta local previa del host. Dado que al pasar un repositorio a público los issues existentes (abiertos o cerrados) también pasan a ser visibles, corresponde sanear y cerrar `#20` antes de una publicación.

### 4.2 Licencias y Permisos de Redistribución

- No existe archivo `LICENSE` en el repositorio ni dentro de los paquetes `skills-personales.zip`.
- La API de GitHub reporta `license: null` y `plugins/skills-personales/plugin.json` no declara identificador SPDX.
- En ausencia de una licencia explícita rige *todos los derechos reservados*, lo que impide a terceros saber bajo qué condiciones pueden usar, modificar o redistribuir el toolkit. La elección de licencia corresponde exclusivamente al propietario (fuera del alcance de esta auditoría).

### 4.3 Materiales y Referencias de Terceros

- **Contenido propio vs. terceros**: Todos los archivos versionados (documentación, ADRs, glosario, reglas, skills, subagentes y scripts) son originales del proyecto; no se incluyen archivos, binarios ni librerías vendored de terceros en el repositorio ni en los 9 archivos `skills-personales.zip`.
- **Dependencias referenciadas externamente** (descargadas o invocadas en tiempo de ejecución/construcción, no redistribuidas):
  - Imagen base oficial de Dev Containers (`mcr.microsoft.com/devcontainers/base:ubuntu-24.04`) y Features oficiales fijadas por digest en `.devcontainer/devcontainer-lock.json` (`node:1`, `powershell:1`, `github-cli:1`).
  - Extensiones públicas de VS Code declaradas por identificador en `.devcontainer/devcontainer.json`.
  - Linters públicos instalados dinámicamente por `.devcontainer/post-create.sh` (`shellcheck`, `markdownlint-cli`).
  - Servidor MCP público `@modelcontextprotocol/server-github` invocado vía `npx` y esquema público `agent-plugins.org` en `plugins/skills-personales/mcp_config.json`.
  - GitHub Actions públicas en `.github/workflows/release-plugin.yml` (`actions/checkout@v4`, `softprops/action-gh-release@v2`).
- **Falsos positivos descartados tras verificación**:
  - Referencias externas detectadas en logs de GitHub Actions correspondieron exclusivamente al repositorio público estándar de imágenes de runners de GitHub (`actions/runner-images`).
  - Coincidencias con formato tipo correo en dos versiones históricas iniciales de `README.md` correspondieron únicamente a una URL de clonado SSH estándar de GitHub.

---

## 5. Límites de Cobertura y Vigencia

1. **Superficies administrativas fuera de lectura estándar**: Esta auditoría no inspeccionó configuraciones administrativas de GitHub que requieren permisos de administrador o interfaz web (webhooks, listado/configuración de secretos y variables de Actions, reglas de protección de ramas, logs de auditoría de la cuenta ni posibles objetos Git no alcanzables retenidos en los servidores de GitHub fuera de las ramas y etiquetas publicadas).
2. **Endpoints no habilitados**: Los endpoints REST de Projects clásicos (`/projects`) y avisos de seguridad (`/security-advisories`) devolvieron `HTTP 404` por no aplicar o no estar habilitados en el estado privado actual; Projects v2 se verificó vía GraphQL con 0 proyectos asociados.
3. **Motor de escaneo**: Al no contar con `gitleaks` ni `trufflehog` instalados, la detección automatizada dependió de reglas deterministas propias (validadas con señuelos sintéticos) más inspección manual. Para máxima garantía en una reauditoría futura puede complementarse con un escáner dedicado de entropía/secretos.
4. **Regla de caducidad**: Los resultados son válidos únicamente para la fotografía tomada el `2026-12-20` sobre `f93565b` (`dev`) / `86927ef` (`master`). **Ante cualquier remediación o nuevo cambio en código, historial, issues, comentarios, workflows o releases, esta auditoría debe repetirse integralmente antes de reconsiderar la visibilidad.**

---

## 6. Dictamen Final y Condiciones para Reauditoría

- **Dictamen**: **NO APTO** para cambio de visibilidad a pública en el estado actual.
- **Acción inmediata**: **Mantener `augustohassel/AgentToolkit` en estado privado.**
- **Bloqueos a tratar por separado (fuera del alcance de `#30`, en canal privado)**:
  1. Eliminar la ruta personal en `README.md` y evaluar el tratamiento de las 8 versiones históricas en Git donde dicha ruta quedó registrada.
  2. Revisar la exposición de la dirección de correo personal presente en los metadatos de commits del historial Git (decidir aceptación explícita o saneamiento de historial por separado).
  3. Sanear la descripción y cerrar el issue `#20` (cuyo cambio en `.devcontainer/devcontainer.json` ya está integrado en `dev` y `master`).
  4. Definir e incorporar una licencia explícita por decisión del propietario (archivo `LICENSE` y metadatos correspondientes).
  5. Limpiar o migrar a variables de entorno el archivo local no versionado bajo `.vscode/` como buena práctica de higiene del entorno local.
  6. Revisar manualmente en la configuración web de GitHub las superficies administrativas fuera de cobertura (webhooks, secretos/variables y protecciones de rama).
  7. Ejecutar una **reauditoría completa** tras completar los pasos anteriores y verificar que no existan nuevos hallazgos ni evidencia inaccesible antes de que el propietario tome la decisión final de publicación.
