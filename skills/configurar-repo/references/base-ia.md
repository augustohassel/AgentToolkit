# Auditoría de Base para IA y Recorrido en Frío

Esta referencia define las verificaciones de base que `configurar-repo` audita en un repositorio (en Modo **Inicial**, Modo **Revisión** o cuando una versión en [actualizaciones.md](actualizaciones.md) las introduce) y el protocolo del **recorrido en frío** opcional.

---

## 1. Ficha de Datos del Repositorio (`AGENTS.md`)

Comprobar que `AGENTS.md` incluya una ficha sintética con hechos verificados del proyecto (ver [plantilla-agents.md](plantilla-agents.md)):

- **Versión del plugin**: línea explícita `- **Versión del plugin**: <semver>` (ej. `1.1.0`) que indica con qué versión de `skills-personales` se configuró o actualizó el repositorio.
- **Stack y runtime verificados**: lenguajes, frameworks, gestor de paquetes y entorno (incluyendo `.devcontainer/` si existe).
- **Comandos reales de validación local**: tests, lint y build comprobados en manifiestos o scripts del repo (nunca inventados).
- **Rama base de desarrollo**: `dev` (o la convención verificada del proyecto) y enlaces relativos válidos hacia `docs/README.md`.

---

## 2. Normalización de Fines de Línea (`.gitattributes`)

Evitar diffs masivos o falsos positivos entre Windows (CRLF), Linux y Dev Containers (LF):

1. Verificar si existe `.gitattributes` en la raíz del repositorio y si incluye la regla:

   ```gitattributes
   * text=auto eol=lf
   ```

2. Si el archivo no existe o no normaliza a `eol=lf`, proponer en el dry-run su creación o actualización.
3. **Detección de archivos CRLF ya commiteados**:
   - Ejecutar `git ls-files --eol` y verificar si existen archivos de texto indexados con `i/crlf`.
   - Si se detectan archivos con `i/crlf`, advertir explícitamente en el dry-run que, tras aplicar `.gitattributes`, conviene ejecutar `git add --renormalize .` en un commit dedicado para normalizar el índice sin mezclar cambios funcionales.
   - Si no hay archivos `i/crlf`, indicarlo como verificado sin requerir pasos extra.

---

## 3. Índice de Documentación (`docs/README.md`) y Formato de `docs/glosario.md`

1. **Índice `docs/README.md`**:
   - Verificar que `docs/` cuente con un índice `docs/README.md` que liste y enlace la documentación disponible (`glosario.md`, `decisiones/`, guías técnicas o funcionales).
   - Verificar que el `README.md` principal en la raíz enlace hacia `docs/README.md` (por ejemplo en una sección de documentación).
   - Si falta `docs/README.md` o el enlace desde `README.md`, proponerlo en el dry-run.
2. **Formato de `docs/glosario.md`**:
   - Si `docs/glosario.md` existe, revisar que cada concepto siga el formato estándar (`### [Nombre]` con **Definición**, **Alcance / Propósito** y opcionalmente **Lo que NO es**, según [glosario-y-decisiones.md](glosario-y-decisiones.md)).
   - Señalar si contiene detalles efímeros de implementación (variables internas, archivos temporales, TODOs transitorios o rutas de una máquina local) y proponer limpiarlos en el dry-run.

---

## 4. Limpieza de Copias Locales Obsoletas de Skills del Plugin

Cuando un repositorio conserva copias manuales de skills que ya provee el plugin `skills-personales`, los clientes pueden cargar la copia local desactualizada y eclipsar silenciosamente la versión instalada del plugin.

1. Inspeccionar si existen carpetas locales con nombres de skills del plugin (`crear-issue`, `actualizar-issue`, `trabajar-issue`, `cerrar-issue`, `configurar-repo`, `revisar-directrices`, `actualizar-toolkit`, `actualizar-skill`) dentro de:
   - `.github/skills/`
   - `.agents/skills/`
   - `.claude/skills/`
   - `.gemini/skills/` o `.agent/skills/`
2. **Guarda de seguridad**:
   - No marcar como copia obsoleta la carpeta `skills/` en la raíz si el repositorio actual es el propio origen del plugin (`AgentToolkit`).
   - Nunca eliminar archivos automáticamente: listar en el dry-run las rutas exactas encontradas, explicar por qué eclipsan al plugin global y pedir confirmación explícita para borrarlas.
   - No proponer eliminar skills propias y específicas del repositorio que no pertenezcan al plugin `skills-personales`.

---

## 5. Recorrido en Frío (Opcional — Solo a Pedido Explícito)

El **recorrido en frío** es una auditoría complementaria para detectar fricciones de onboarding que un agente o colaborador nuevo encontraría al abrir el repositorio por primera vez.

- **Activación estricta**: Ejecutarlo **únicamente** cuando el usuario lo solicita de forma explícita en el pedido (por ejemplo: *"recorrido en frío"*). **Nunca activarlo por defecto** en corridas normales.
- **Límite de ejecución**: Ejecutarlo **una sola vez** por corrida, leyendo de forma acotada `README.md`, `AGENTS.md`, `docs/`, manifiestos de dependencias, scripts y workflows de CI.
- **Qué detectar**:
  - Comandos documentados que no coinciden con `package.json`, `Makefile`, `pyproject.toml` o scripts reales.
  - Enlaces rotos o referencias a archivos inexistentes en `README.md`, `AGENTS.md` o `docs/`.
  - Contradicciones entre `README.md`, `AGENTS.md` y el CI (ej. versión de runtime, rama base o pasos de build).
  - Documentación crítica faltante para levantar el proyecto o correr pruebas localmente.
- **Integración con el Dry-Run**: Presentar los hallazgos priorizados y sumar al dry-run únicamente las mejoras que el usuario confirme incluir.
