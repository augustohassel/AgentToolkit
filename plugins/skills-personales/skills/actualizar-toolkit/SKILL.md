---
name: actualizar-toolkit
description: Verifica si hay nuevas versiones del toolkit de skills publicadas en GitHub Releases (master), compara la versión instalada con la versión disponible y asiste en la actualización tras confirmación del usuario.
---

# Actualizar Toolkit

## Cuándo activar este skill
Activar cuando el usuario pregunte o solicite:
* *"actualizar el toolkit"*
* *"actualizar las skills"*
* *"verificar si hay updates de skills"*
* *"qué versión de skills tengo instalada?"*
* *"hay alguna actualización disponible del toolkit?"*

---

## Flujo de Ejecución

### 1. Detección de la Versión Instalada Localmente
1. Comprobar si la instalación es un enlace directo (**Junction / Symlink**) al repositorio local:
   * Si `(Get-Item "$HOME\.gemini\config\plugins\skills-personales").LinkType` no está vacío, el plugin está en modo desarrollo enlazado. En este caso, informar que está vinculado a la copia local de `AgentToolkit` y que las actualizaciones se gestionan directamente con `git pull origin dev` en el repositorio, sin sobreescribir con zip.
2. Si es una instalación estándar (copia de release), leer el archivo de versión:
   * **Ruta**: `$HOME/.gemini/config/plugins/skills-personales/installed_version.json`
   * Si no existe o no tiene formato JSON, leer `$HOME/.gemini/config/plugins/skills-personales/plugin.json` para obtener el campo `version`.
   * Si no existe ninguna instalación, reportar que el plugin aún no está instalado localmente.

### 2. Consulta de la Última Versión en GitHub
Consultar la API pública de GitHub para obtener la última versión oficial publicada en `master`:
* **Endpoint**: `https://api.github.com/repos/augustohassel/AgentToolkit/releases/latest`
* En Windows PowerShell, se puede consultar con:

  ```powershell
  Invoke-RestMethod -Uri "https://api.github.com/repos/augustohassel/AgentToolkit/releases/latest" -Headers @{ "User-Agent" = "Antigravity-AgentToolkit" }
  ```

* Extraer:
  * `tag_name` (ej. `v0.2.0` -> versión `0.2.0`).
  * `body` (notas de la versión / changelog).
  * URL de descarga del asset `skills-personales.zip`.

### 3. Comparación y Dry-Run

#### Caso A: Ya está actualizado
Si la versión instalada es igual o mayor a la versión del release de GitHub:
> "El toolkit de skills ya está actualizado en su versión más reciente (`v<version>`). No hay actualizaciones pendientes."

#### Caso B: Hay una nueva versión disponible
Presentar siempre un reporte claro antes de realizar cualquier cambio:

```markdown
### 🚀 Nueva versión de AgentToolkit disponible

* **Versión instalada actual:** `v<version_actual>`
* **Nueva versión disponible:** `v<version_nueva>`

#### Cambios en esta versión:
<Resumen o notas del release de GitHub>

¿Deseas que proceda a descargar e instalar la actualización?
```

### 4. Instalación (Sólo tras confirmación del usuario)
Una vez que el usuario confirme, ejecutar la descarga e instalación:

1. Descargar el archivo `skills-personales.zip` del release a un directorio temporal (`$env:TEMP`).
2. Extraer el contenido sobreescribiendo en:
   `$HOME/.gemini/config/plugins/skills-personales/`
3. Actualizar o asegurar que `$HOME/.gemini/config/plugins/skills-personales/installed_version.json` contenga:

   ```json
   { "version": "<version_nueva>" }
   ```

4. Eliminar el archivo zip temporal.
5. Informar al usuario:
   > "✅ El toolkit se actualizó exitosamente a la versión `v<version_nueva>`. Los cambios estarán disponibles para las próximas consultas (o puedes recargar la ventana para forzar la actualización inmediata)."
