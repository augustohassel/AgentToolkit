---
name: cerrar-issue
description: 'Asiste en el cierre y finalización de un issue: verificación de PR mergeado, actualización de changelog/versión y limpieza de ramas obsoletas.'
argument-hint: 'Número de issue o PR asociado'
---

# Cerrar un Issue

Esta skill acompaña el cierre de un issue una vez que los cambios han sido probados y validados.

## Pasos de Verificación

### 1. Estado del Pull Request / Integración en `dev`
- Verificar si el PR correspondiente ya fue mergeado a la rama de integración (`dev`).
- Comprobar que los checks o workflows de CI/CD hayan finalizado exitosamente.

### 2. Documentación y Versión
- Evaluar si el cambio amerita incremento de versión (SemVer):
  - `patch`: Corrección de errores (fixes).
  - `minor`: Nuevas características compatibles hacia atrás.
  - `major`: Cambios incompatibles.
- Verificar si existe `CHANGELOG.md` o documentación técnica que deba actualizarse.

### 3. Cierre del Issue y Limpieza de Rama `issue/<n>`
- Si el PR utilizó palabras clave (`Closes #X`, `Fixes #X`), GitHub cerrará el issue automáticamente tras el merge en `dev`. Si no, asistir en el cierre manual dejando un comentario de resumen.
- Tras el merge, retornar a `dev` y proponer la eliminación de la rama de trabajo `issue/<n>` local y remota:

  ```bash
  git checkout dev
  git pull origin dev
  git branch -d issue/<n>
  git push origin --delete issue/<n>
  ```

  *(Siempre con confirmación previa del usuario para el delete remoto).*

### 4. Propuesta de Pull Request hacia `master` (Promoción a Producción)
- Una vez verificado el merge en `dev` y completada la limpieza de la rama:
  - Evaluar si los cambios en `dev` están listos para pasar a producción o si el trabajo va directo (sin esperar más issues).
  - En caso afirmativo, **proponer la apertura del Pull Request de promoción**:
    - **Rama origen:** `dev`
    - **Rama destino (base):** `master` (o `main`)
    - **Título sugerido:** `release: integrar cambios de dev (vX.Y.Z)`
    - **Descripción:** Resumen de los cambios integrados y versión actualizada.
  - Recordar que en repositorios con CI/CD de release, el merge en `master` publica automáticamente la nueva versión.
