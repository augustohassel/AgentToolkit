---
name: actualizar-toolkit
description: 'Verifica si hay nuevas versiones del bundle de Antigravity publicadas en GitHub Releases (master), compara la versión instalada con la versión disponible y asiste en la actualización tras confirmación del usuario.'
argument-hint: 'Opcional: versión específica o verificación de estado'
---

# Actualizar Toolkit (Exclusiva de Antigravity)

> **Nota de ámbito**: Esta skill es exclusiva del bundle distribuido para **Antigravity** (`skills-personales.zip`). En **Claude Code**, **Codex**, **GitHub Copilot** o instalaciones vía `npx skills`, la actualización se realiza mediante el gestor nativo de plugins de cada cliente o volviendo a ejecutar `npx skills@latest add augustohassel/AgentToolkit`.

## Cuándo activar este skill

Activar cuando el usuario pregunte o solicite:
- *"actualizar el toolkit"*
- *"actualizar las skills"*
- *"verificar si hay updates de skills"*
- *"qué versión de skills tengo instalada?"*
- *"hay alguna actualización disponible del toolkit?"*

---

## Flujo de Ejecución

### 1. Detección de la Versión Instalada Localmente

1. Comprobar si la instalación es un enlace directo (**Junction / Symlink**) al repositorio local o un entorno ensamblado localmente:
   - **En Windows / PowerShell**: Verificar si `(Get-Item "$HOME\.gemini\config\plugins\skills-personales").LinkType` no está vacío.
   - **En Linux / macOS / Bash**: Verificar si `[ -L "$HOME/.gemini/config/plugins/skills-personales" ]` es verdadero.
   - **Caso de falla / guarda de enlace local**: Si el plugin está enlazado por Junction o Symlink al repositorio local de `AgentToolkit`, **no descargar ni descomprimir el `.zip` encima** (ya que sobrescribiría archivos del repositorio local). Informar que está en modo desarrollo local y que se actualiza con `git pull origin dev` seguido de `node scripts/build-antigravity-plugin.mjs` dentro del repositorio `AgentToolkit`.
2. Si es una instalación estándar (copia de release), leer el archivo de versión:
   - **Ruta**: `$HOME/.gemini/config/plugins/skills-personales/installed_version.json`
   - Si no existe o no tiene formato JSON, leer `$HOME/.gemini/config/plugins/skills-personales/plugin.json` para obtener el campo `version`.
   - Si no existe ninguna instalación, reportar que el plugin aún no está instalado localmente y ofrecer instalar el último release.

### 2. Consulta de la Última Versión en GitHub

Consultar la API de GitHub para obtener la última versión oficial publicada en `master` (`/repos/augustohassel/AgentToolkit/releases/latest`):
- **En Windows / PowerShell**:

  ```powershell
  $headers = @{ "User-Agent" = "Antigravity-AgentToolkit"; "Accept" = "application/vnd.github+json" }
  Invoke-RestMethod -Uri "https://api.github.com/repos/augustohassel/AgentToolkit/releases/latest" -Headers $headers
  ```

- **En Linux / macOS / Bash**:

  ```bash
  curl -sL -H "Accept: application/vnd.github+json" -H "User-Agent: Antigravity-AgentToolkit" \
    "https://api.github.com/repos/augustohassel/AgentToolkit/releases/latest"
  ```

- Extraer:
  - `tag_name` (ej. `v1.0.0` -> versión `1.0.0`).
  - `body` (notas de la versión / changelog).
  - URL de descarga del asset `skills-personales.zip`.

### 3. Comparación y Dry-Run

#### Caso A: Ya está actualizado

Si la versión instalada es igual o mayor a la versión del release de GitHub:
> "El toolkit de skills ya está actualizado en su versión más reciente (`v<version>`). No hay actualizaciones pendientes."

#### Caso B: Hay una nueva versión disponible

Presentar siempre un reporte claro (dry-run) antes de realizar cualquier cambio en disco:

```markdown
### 🚀 Nueva versión de AgentToolkit disponible

* **Versión instalada actual:** `v<version_actual>`
* **Nueva versión disponible:** `v<version_nueva>`
* **Ruta de instalación destino:** `$HOME/.gemini/config/plugins/skills-personales/`

#### Cambios en esta versión:
<Resumen o notas del release de GitHub>

¿Deseas que proceda a descargar e instalar la actualización?
```

### 4. Instalación y Verificación (Sólo tras confirmación del usuario)

Una vez que el usuario confirme, ejecutar la descarga e instalación:

1. Descargar el archivo `skills-personales.zip` del release a un directorio temporal (`$env:TEMP` o `/tmp`).
2. Extraer primero el `.zip` en un directorio temporal de *staging* (ej. `/tmp/skills-personales-staging`) y verificar que contenga `plugin.json` antes de tocar la instalación existente (si falta `plugin.json`, abortar sin modificar el destino).
3. Eliminar los subdirectorios gestionados previos (`skills/`, `agents/`, `rules/`) dentro de `$HOME/.gemini/config/plugins/skills-personales/` para evitar que queden skills o reglas deprecadas de versiones anteriores (como `skills/actualizar-skill/`), y copiar el contenido nuevo desde el *staging*.
4. Actualizar o asegurar que `$HOME/.gemini/config/plugins/skills-personales/installed_version.json` contenga:

   ```json
   { "version": "<version_nueva>" }
   ```

5. Eliminar el archivo zip temporal y el directorio de *staging*.
6. Informar al usuario que el toolkit se actualizó a `v<version_nueva>` y entregar instrucciones de prueba paso a paso indicando:
   - **Dónde ejecutarlo**: Terminal local del usuario (PowerShell o Bash).
   - **Comando exacto**: Lectura de `$HOME/.gemini/config/plugins/skills-personales/installed_version.json` y `plugin.json`.
   - **Resultado esperado**: Ambos archivos muestran `"version": "<version_nueva>"`.
   - **Dónde mirar si falla**: Permisos de escritura en `$HOME/.gemini/config/plugins/skills-personales/` o conectividad contra `api.github.com`.
