---
name: cerrar-issue
description: 'Asiste en el cierre y finalización de un issue: verificación de PR mergeado, actualización de changelog/versión y limpieza de ramas obsoletas.'
argument-hint: 'Número de issue o PR asociado'
---

# Cerrar un Issue

Esta skill acompaña el cierre de un issue una vez que los cambios han sido probados y validados.

## Pasos de Verificación

### 1. Estado del Pull Request / Código
- Verificar si el PR correspondiente ya fue mergeado a la rama principal (`master` o `main`).
- Comprobar que los checks o workflows de CI/CD hayan finalizado exitosamente.

### 2. Documentación y Versión
- Evaluar si el cambio amerita incremento de versión (SemVer):
  - `patch`: Corrección de errores (fixes).
  - `minor`: Nuevas características compatibles hacia atrás.
  - `major`: Cambios incompatibles.
- Verificar si existe `CHANGELOG.md` o documentación técnica que deba actualizarse.

### 3. Cierre del Issue y Limpieza
- Si el PR utilizó palabras clave (`Closes #X`, `Fixes #X`), GitHub cerrará el issue automáticamente tras el merge. Si no, asistir en el cierre manual dejando un comentario de resumen.
- Proponer la eliminación de ramas locales y remotas ya fusionadas para mantener el repositorio limpio:
  ```bash
  git branch -d <nombre-rama>
  git push origin --delete <nombre-rama>
  ```
  *(Siempre con confirmación previa del usuario).*
