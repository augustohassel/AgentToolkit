---
name: cerrar-issue
description: 'Asiste en el cierre y finalización de un issue una vez mergeado en dev: verifica el merge real, limpia ramas ya integradas de forma segura, actualiza checkboxes cumplidos (- [x]) y comentario de resumen en el issue, y verifica si dev contiene solo commits de ese issue antes de proponer el PR de promoción a master. Admite modo expeditivo ("expeditivo" o "rapido") para cierre ágil en dev.'
argument-hint: 'Número de issue o PR asociado (por defecto, el de la rama actual), opcionalmente "expeditivo" o "rapido"'
---

# Cerrar un Issue

Esta skill acompaña el cierre ordenado de un issue una vez que su Pull Request hacia `dev` fue mergeado.

> **Regla de Oro**: El aviso del usuario dispara la verificación, no la reemplaza. Antes de borrar cualquier rama o proponer el PR hacia `master`, se verifica el estado real del repositorio y del PR. Si alguna guarda de seguridad falla (PR aún abierto/cerrado sin merge, commits locales sin pushear o cambios sin commitear), **se aborta el borrado de esa rama y la apertura del PR a `master` informando el motivo exacto**.

## Modo Expeditivo (`expeditivo` / `rapido`)

Si el usuario solicita un cierre ágil o pasa el argumento `expeditivo` o `rapido` (nivel **`Liviano`** por definición):

- **Se ejecutan obligatoriamente sin relajar guardas**: Paso 1 (verificación real del merge en `dev`), Paso 2 (limpieza segura de ramas integradas con todas sus guardas de seguridad), Paso 3.2 (actualización de checkboxes `- [x]` cumplidos y comentario de resumen en el issue) y Paso 5 (informe final).
- **Se saltean para agilizar el cierre de issues intermedios en `dev`**: Paso 3.1 (evaluación de versión SemVer y documentación externa) y Paso 4 (verificación y propuesta de PR de promoción `dev -> master`).

---

## Flujo de Verificación y Cierre

### 1. Verificación del Merge en `dev`

1. **Identificar repositorio, issue y PR**:
   - Obtener `<owner>/<repo>` con `git remote get-url origin`.
   - Identificar el número de issue `<n>` indicado por el usuario o deducido de la rama actual (`issue/<n>`).
   - Consultar el Pull Request asociado a la rama `issue/<n>` (vía MCP `list_pull_requests` / `get_pull_request`, `gh pr list --state all --head issue/<n>` o API REST `/repos/<owner>/<repo>/pulls?state=all&head=<owner>:issue/<n>`).
2. **Comprobar integración efectiva en `dev`**:
   - Confirmar que el PR de `issue/<n>` hacia `dev` está **efectivamente mergeado** (`merged: true`) y que los checks de CI/CD hayan finalizado con éxito.
   - **Guarda de aborto**: Si el PR sigue abierto o fue cerrado sin mergear, **detenerse de inmediato**: informar el motivo exacto al usuario, no borrar la rama `issue/<n>` y no proponer el PR de `dev` hacia `master`.

---

### 2. Limpieza Segura de Ramas Obsoletas (`issue/<n>`)

1. **Ejecutar el script de limpieza en modo listado (dry-run)**:
   - Esta skill incluye scripts seguros en su carpeta `scripts/` (`scripts/limpiar-ramas.sh` y `scripts/limpiar-ramas.ps1`) que hacen `git fetch --prune origin` y detectan qué ramas `issue/<n>` ya entraron a `origin/dev` (tanto por merge commit como por squash merge `(#<n>)` sin commits posteriores):
     - **En Windows / PowerShell**:

       ```powershell
       pwsh -NoProfile -File "<carpeta-de-esta-skill>/scripts/limpiar-ramas.ps1" "issue/<n>"
       ```

     - **En Linux / macOS / Git Bash**:

       ```bash
       bash "<carpeta-de-esta-skill>/scripts/limpiar-ramas.sh" 'issue/<n>'
       ```

2. **Guardas de Seguridad del Script (No se saltean)**:
   - El script **conserva y se niega a borrar**:
     - Las ramas principales (`master`, `main`, `dev`).
     - Cualquier rama `issue/<n>` **no integrada** en `origin/dev`.
     - Cualquier rama que tenga **commits locales sin pushear** (`origin/issue/<n>..issue/<n>` o rama local no subida ni ancestro de `origin/dev`).
     - La **rama actual si tiene cambios sin commitear** (árbol sucio en `git status --porcelain`).
   - Si la rama del issue cae en cualquiera de estos casos de falla, **abortar el borrado de esa rama e informar al usuario el motivo exacto** reportado por el script.
3. **Aplicar borrado de ramas integradas**:
   - Mostrar al usuario las ramas detectadas como `integrada: se borra` y, con su confirmación para el borrado remoto (`git push origin --delete`), ejecutar el script con `-Aplicar` (en PowerShell) o `--aplicar` (en Bash).
   - Si la rama actual era la que se iba a borrar (y estaba limpia e integrada), el script cambia automáticamente a `dev` y hace `git merge --ff-only origin/dev` antes de eliminarla en local y en `origin`.

---

### 3. Documentación, Versión y Actualización del Issue

1. **Evaluar versión (SemVer) y documentación** *(en modo `expeditivo` / `rapido`, este subpaso se saltea)*:
   - Verificar si el cambio amerita incremento de versión (`patch`, `minor`, `major`) en los manifiestos del proyecto (`plugin.json`, `marketplace.json`, `package.json`, etc.) o actualización de `README.md` / `CHANGELOG.md`.
   - Si faltó actualizar documentación en el repositorio, advertirlo para resolverlo en su propio commit/PR hacia `dev` antes de pasar a `master`.
2. **Actualizar checkboxes cumplidos (`- [x]`) y comentario de cierre en el Issue**:
   - Leer el cuerpo actual del issue `#<n>` y contrastar cada Criterio de Aceptación contra lo mergeado en `dev`:
     - Actualizar el cuerpo del issue (vía MCP `update_issue`, `gh issue edit` o API REST `PATCH /repos/<owner>/<repo>/issues/<n>`) pasando de `- [ ]` a `- [x]` **únicamente los criterios efectivamente cumplidos**, sin alterar ningún otro texto del cuerpo.
     - Si existe un comentario de plan de trabajo (`<!-- plan-trabajo issue=<n> -->`), asegurar que las tareas completadas figuren tildadas (`- [x]`).
   - Publicar un **comentario de resumen de cierre** en el issue (vía MCP `add_issue_comment`, `gh issue comment` o API REST) indicando:
     - Enlace al PR mergeado en `dev`.
     - Resumen de lo implementado y ramas limpiadas.
     - Criterios cumplidos y qué quedó pendiente (si aplica).
3. **Revisar palabra clave de cierre automático**:
   - Comprobar si los commits integrados en `origin/dev` incluyen `Closes #<n>` / `Fixes #<n>`:

     ```bash
     git log origin/dev -E -i --grep="(close[sd]?|fix(e[sd])?|resolve[sd]?):? #<n>([^0-9]|$)" --format='%h %s'
     ```

   - Si todos los criterios están cumplidos y el commit en `dev` aún no tenía `Closes #<n>`, incluir `Closes #<n>` en la descripción del PR de promoción `dev` -> `master` (Paso 4) para que GitHub cierre el issue automáticamente al mergear en `master` (o cerrarlo con confirmación del usuario si el flujo no requiere esperar otros issues).

---

### 4. Verificación y Propuesta de Pull Request de `dev` hacia `master`

> En modo **`expeditivo` / `rapido`**, este paso completo se saltea (la promoción `dev -> master` queda para un cierre normal posterior).

Antes de proponer o abrir el Pull Request de promoción desde `dev` hacia `master`, ejecutar las siguientes verificaciones obligatorias:

1. **¿Ya llegó a `master`?**:
   - Ejecutar `git log origin/master..origin/dev --oneline`.
   - Si la salida está vacía (o el commit de merge del PR ya es ancestro de `origin/master`), los cambios ya están en `master`: informar al usuario y omitir la creación del PR.
2. **¿Ya existe un PR abierto de `dev` a `master`?**:
   - Consultar PRs abiertos con `base: master` y `head: dev`. Si ya existe uno abierto, no abrir otro duplicado (informar su enlace y actualizar su descripción con `Closes #<n>` si corresponde).
3. **¿`dev` contiene commits de otros issues o trabajo ajeno?**:
   - Auditar todos los commits que están en `origin/dev` y todavía no en `origin/master`:

     ```bash
     git log origin/master..origin/dev --first-parent --format='%H %s'
     ```

   - **Guarda de seguridad**: Si en `origin/master..origin/dev` aparecen commits pertenecientes a **otros issues** o commits directos ajenos al issue `#<n>`, **no abrir el PR a `master` automáticamente**. Informar detalladamente al usuario qué commits adicionales contiene `dev` y consultarle si desea incluirlos en el release o esperar a que se cierren esos otros issues.
4. **Proponer y abrir el PR `dev` -> `master`**:
   - Si `dev` trae únicamente los cambios listos de este issue (o el usuario confirma promover todo lo acumulado en `dev`), presentar el resumen del PR de promoción:
     - **Rama origen (`head`)**: `dev`
     - **Rama destino (`base`)**: `master` (o `main`)
     - **Título sugerido**: `release: integrar cambios de dev (#<n>)` (o `release: integrar cambios de dev (vX.Y.Z)`)
     - **Descripción**: Lista de commits integrados desde `dev` y `Closes #<n>` (si todos los criterios del issue se cumplieron).
   - Con la confirmación del usuario, crear el PR hacia `master` (sin mergearlo automáticamente: el merge final a `master` queda siempre a cargo del usuario).

---

### 5. Informe Final e Issues de Seguimiento (`[Deuda]:` o Pendientes)

1. Presentar un resumen consolidado (`antes -> después`) con:
   - Estado del PR en `dev`.
   - Resultado de la limpieza de ramas (ramas borradas o motivo por el cual se conservaron).
   - Checkboxes `- [x]` actualizados y enlace al comentario de resumen en `#<n>`.
   - Enlace al PR de `dev` -> `master` (o motivo por el que no se abrió).
2. **Ofrecer Issue de Seguimiento o `[Deuda]:`**:
   - Si al cerrar el issue quedó algún criterio de aceptación pendiente, o si durante la auditoría pre-PR del `supervisor` en modo `profundo` se detectaron simplificaciones o mejoras **fuera de alcance**, **preguntar al usuario al final si desea crear un issue de seguimiento o `[Deuda]:`** utilizando la skill `crear-issue`.
