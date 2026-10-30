# Regla de Trabajo Directo en `dev` sin Issue

Aunque el flujo estándar del repositorio gestiona cada cambio mediante un issue de GitHub y una rama `issue/<n>` creada desde `dev`, existen situaciones puntuales donde el usuario solicita **explícitamente** trabajar directo sobre `dev` sin abrir un issue (por ejemplo: *"hacelo directo en dev sin issue"*, *"ajuste rápido en dev"*).

Esta regla define cómo proceder de forma segura sin romper las guardas de calidad ni de control de cambios.

---

## 1. Condición de Activación

- Esta modalidad **solo se activa por pedido explícito del usuario**.
- Si el usuario no pide saltear el issue ni trabajar directo en `dev`, rige siempre el flujo estándar con rama `issue/<n>` e issue en GitHub.

---

## 2. Reglas de Ejecución Directa en `dev`

1. **Sincronización previa de `dev`**:
   - Verificar que el árbol de trabajo esté limpio (`git status`).
   - Posicionarse en `dev` y actualizar desde el remoto antes de editar:

     ```bash
     git checkout dev
     git pull origin dev
     ```

2. **Mismas guardas de calidad e higiene**:
   - Trabajar sin issue **no exime** de las reglas de calidad:
     - Actualizar `docs/glosario.md` o `docs/decisiones/` si se introducen conceptos o decisiones arquitectónicas.
     - Compilar y validar localmente los cambios (tests, linter, build o verificación de scripts).
     - Revisar `git status` y `git diff` para asegurar que no queden archivos temporales (`.tmp`, `.new`, `.bak`) ni credenciales expuestas.
3. **Commits atómicos en `dev`**:
   - Realizar los commits directamente sobre la rama local `dev` respetando el formato Conventional Commits (`feat:`, `fix:`, `refactor:`, `docs:`, `chore:`), sin sufijo `(#<n>)` ni palabra clave `Closes`.
4. **Confirmación previa obligatoria para `git push`**:
   - **Prohibido ejecutar `git push origin dev` automáticamente**.
   - Presentar un **dry-run** resumiendo los commits locales en `dev` y los archivos modificados, e incluir las [instrucciones de prueba](file:///plugins/skills-personales/rules/instrucciones-de-prueba.md) para el usuario antes de pedir confirmación para pushear a `origin/dev`.

---

## 3. Promoción Condicional de `dev` hacia `master`

Una vez confirmado y ejecutado el `git push origin dev`:

1. **Inspeccionar el historial pendiente entre `master` y `dev`**:

   ```bash
   git log origin/master..origin/dev --first-parent --format='%H %s'
   ```

2. **Evaluar si `dev` viene limpio**:
   - **Caso A — `dev` contiene únicamente los commits de este cambio directo (viene limpio)**:
     - Ofrecer al usuario abrir el Pull Request de promoción desde `dev` hacia `master` mostrando el dry-run del PR (`head: dev` $\rightarrow$ `base: master`, título y resumen de commits).
   - **Caso B — `dev` contiene además commits previos de otros issues o trabajos en curso**:
     - **No abrir el PR hacia `master` automáticamente**.
     - Informar detalladamente al usuario qué otros commits están acumulados en `origin/dev` y consultarle si desea promover todo junto hacia `master` o dejar el cambio en `dev` hasta cerrar el resto de las tareas.
