# Glosario de Conceptos - AgentToolkit

Este documento define la jerga, entidades y conceptos fundamentales utilizados en el desarrollo y mantenimiento de AgentToolkit. Se actualiza de manera continua en tiempo real según lo estipulado en las reglas de dominio.

---

## Términos del Dominio

### Harness / Cliente de Agente
- **Definición**: Entorno de ejecución o interfaz que interpreta instrucciones, skills, herramientas y flujos de trabajo de un agente de IA (por ejemplo, **Claude Code**, **OpenAI Codex**, **GitHub Copilot CLI / VS Code** y **Antigravity**).
- **Alcance / Propósito**: Delimita qué capacidades nativas existen en tiempo de ejecución (plugins, reglas always-on, subagentes nombrados o genéricos, servidores MCP) y exige que las skills centrales se redacten de forma portable.
- **Lo que NO es**: No es el modelo de lenguaje subyacente ni un repositorio de código fuente; es el runtime y la capa de integración donde el agente opera.

### Plugin
- **Definición**: Paquete modular y versionado que agrupa los componentes del toolkit (skills, subagentes, reglas transversales y configuración MCP de GitHub) para instalarse y actualizarse como una unidad gestionada.
- **Alcance / Propósito**: Permite distribuir y versionar el toolkit desde una única fuente editable en la raíz (`skills/`, `agents/`, `rules/`, `.mcp.json`) tanto mediante el formato estándar multiplataforma (`.claude-plugin/`) como mediante el bundle ensamblado para Antigravity (`skills-personales.zip`).
- **Lo que NO es**: No es un servicio backend en ejecución ni una librería binaria del sistema operativo.

### Marketplace de Plugins
- **Definición**: Catálogo declarativo hospedado en un repositorio Git (`.claude-plugin/marketplace.json`) que expone uno o más plugins instalables y actualizables desde clientes compatibles como Claude Code y GitHub Copilot.
- **Alcance / Propósito**: Habilita la distribución gestionada sin descargas manuales de archivos `.zip`, permitiendo referenciar el paquete con el formato `<plugin>@<marketplace>` (en este repositorio, `skills-personales@agent-toolkit`).
- **Lo que NO es**: No es una tienda centralizada de terceros ni un registro de paquetes binario como npm.

### Skill
- **Definición**: Unidad funcional de especialización para agentes, compuesta por un directorio con su archivo `SKILL.md` (metadatos YAML y guía operativa en Markdown) y opcionalmente carpetas de soporte (`references/`, `scripts/`).
- **Alcance / Propósito**: Enseña al agente cómo ejecutar un procedimiento concreto de principio a fin (ej. creación, refinamiento, implementación o cierre de issues, y configuración de repositorios).
- **Lo que NO es**: No es un script aislado; requiere estructura, documentación y límites claros de interacción con el usuario.

### Skill Autocontenida
- **Definición**: Skill ubicada en `skills/<nombre>/` cuyos enlaces internos, referencias (`references/`) y scripts (`scripts/`) viven íntegramente dentro de su propia carpeta, sin depender de rutas externas al directorio ni de herramientas exclusivas de un solo cliente.
- **Alcance / Propósito**: Garantizar que instalar una única skill de forma aislada (por ejemplo vía `npx skills@latest add augustohassel/AgentToolkit --skill=trabajar-issue`) funcione de extremo a extremo sin enlaces rotos ni dependencias huérfanas.
- **Lo que NO es**: No impide que clientes como Antigravity añadan una capa complementaria de reglas always-on y subagentes al ensamblar su bundle.

### Regla (Rule)
- **Definición**: Principio o restricción transversal que los agentes deben consultar y acatar rigurosamente en cualquier fase o interacción dentro del repositorio.
- **Alcance / Propósito**: Garantizar calidad, seguridad (ej. prohibición de `git push` sin confirmación) y consistencia en el flujo de trabajo sin depender de la memoria de la conversación.
- **Lo que NO es**: No es un procedimiento paso a paso, sino directrices y límites no negociables.

### Dry-Run
- **Definición**: Mecanismo de previsualización que muestra de forma explícita el plan o borrador exacto de una acción antes de aplicar cambios destructivos o escrituras remotas.
- **Alcance / Propósito**: Otorgar control absoluto y visibilidad al usuario antes de modificar código sensible, crear issues o alterar configuraciones.
- **Lo que NO es**: No es una simulación ficticia; debe reflejar el payload o diff real que se ejecutará tras la confirmación.

### Ciclo de Tareas (`crear-issue` -> `actualizar-issue` -> `trabajar-issue` -> `cerrar-issue`)
- **Definición**: Metodología formal de trabajo donde cada requerimiento se origina en un issue de GitHub (`#<n>`), puede refinarse o partirse sin perder estado mediante `actualizar-issue`, se desarrolla en una rama aislada `issue/<n>` creada desde `dev` con su plan persistido, y concluye con Pull Request hacia `dev` y eliminación segura de la rama.
- **Alcance / Propósito**: Asegurar trazabilidad completa, orden en el historial de Git y validación previa antes de fusionar código a las ramas principales.

### Plan de Trabajo Persistido (`<!-- plan-trabajo issue=<n> -->`)
- **Definición**: Comentario estructurado publicado en el issue de GitHub que contiene la lista de pasos tildables (`- [ ]` / `- [x]`) asociados a los archivos a intervenir e incluye la marca HTML oculta `<!-- plan-trabajo issue=<n> -->`.
- **Alcance / Propósito**: Permitir el seguimiento en vivo del progreso en tareas medianas o grandes y habilitar la reanudación exacta del trabajo si una sesión se interrumpe, editando el mismo comentario in-place sin duplicar mensajes.
- **Lo que NO es**: No reemplaza los Criterios de Aceptación del cuerpo del issue; detalla los pasos técnicos de implementación para cumplirlos.

### Supuesto con Nivel de Confianza
- **Definición**: Definición funcional o técnica aún no confirmada por el usuario que se documenta explícitamente bajo la sección `Contexto y supuestos` del issue junto con su grado de certeza (`alta`, `media` o `baja`).
- **Alcance / Propósito**: Prohibir suposiciones silenciosas al redactar o refinar un issue, dejando trazabilidad visible de qué puntos deben validarse antes o durante la implementación.
- **Lo que NO es**: No es una excusa para omitir la investigación de hechos verificables en el repositorio.

### Registro de Decisión de Arquitectura (ADR)
- **Definición**: Documento breve y estructurado almacenado en `docs/decisiones/` que registra elecciones de diseño o arquitectura difíciles de revertir.
- **Alcance / Propósito**: Preservar el contexto histórico, alternativas evaluadas y justificaciones técnicas para futuros colaboradores y agentes.
- **Lo que NO es**: No es un registro de tareas menores ni de refactors triviales; solo aplica a decisiones con alto impacto y alternativas reales.

### Orquestación Escalonada (`Liviano`, `Estándar`, `Profundo`)
- **Definición**: Modelo de ejecución adaptativo que clasifica las tareas según su complejidad y volumen de archivos afectados en tres niveles (`Liviano`: 1-2 archivos acotados; `Estándar`: complejidad media o reglas abiertas; `Profundo`: >3 archivos o alta complejidad), determinando cuándo interviene únicamente el agente principal y cuándo se delegan relevamientos o auditorías a subagentes especializados.
- **Alcance / Propósito**: Optimizar el costo cognitivo y de contexto en cambios simples sin resignar profundidad de análisis ni rigor de auditoría en cambios medianos o grandes, incluyendo escalamiento automático si un cambio `Liviano` crece durante la implementación.
- **Lo que NO es**: No es una burocracia fija para tareas triviales ni reemplaza la responsabilidad final del agente principal sobre el código y la interacción con el usuario.

### Subagentes de Rol (`analista`, `revisor-fresco`, `verificador-qa`, `supervisor` y `evaluador`)
- **Definición**: Roles especializados ejecutados en modo estrictamente de **solo lectura** con una **ventana de contexto fresca** (ya sea mediante perfiles nombrados en clientes que los soportan, subagentes genéricos de solo lectura o una pasada disciplinada de solo lectura en el agente principal). El `analista` releva código, glosario y decisiones para identificar casos borde e incógnitas antes de diseñar o implementar (en modo `completo` o `delta`); el `revisor-fresco` audita borradores de issues y planes con contexto cero bajo el patrón *Elefante y pescados*; el `verificador-qa` comprueba empíricamente cada criterio de aceptación, caso de falla y cobertura en `evals/` (`PASS`/`GAP`/`FAIL`); el `supervisor` audita el `git diff` antes del Pull Request en modo `estándar` (criterios de aceptación, directrices modulares, `evals/` afectados, reglas duras y secretos) o `profundo` (sumando oportunidades de simplificación y separación entre mejoras en alcance vs. deuda técnica); el `evaluador` ejecuta casos de prueba de `evals/` siguiendo una skill hasta la primera interacción con el usuario para verificar no-regresión de reglas duras.
- **Alcance / Propósito**: Aislar el consumo de contexto de exploraciones extensas, auditar borradores en frío, proporcionar verificación QA empírica y revisión técnica independiente del `git diff` antes de abrir un Pull Request hacia `dev`, y validar el cumplimiento conductual de las skills de forma portable entre clientes de agentes.
- **Lo que NO es**: No son agentes con permisos de escritura ni dependen de una herramienta exclusiva de un único cliente; nunca ejecutan commits, cambios en ramas ni escrituras remotas en GitHub.

### Elefante y pescados
- **Definición**: Patrón de revisión independiente donde un artefacto (borrador de issue o plan de trabajo) es auditado en frío por un revisor con contexto cero para detectar huecos, supuestos implícitos, contradicciones o casos de falla omitidos que resultan invisibles para quien participó de la conversación previa.
- **Alcance / Propósito**: Evitar sesgo de confirmación antes de cerrar las rondas de preguntas o mostrar el dry-run en tareas `Estándar` y `Profundo`, limitándose a una sola pasada por artefacto.
- **Lo que NO es**: No es una reescritura del borrador ni un reemplazo del relevamiento técnico de `analista`.

### Revisor fresco (`revisor-fresco`)
- **Definición**: Subagente de solo lectura que implementa el patrón *Elefante y pescados* recibiendo únicamente el texto completo del borrador sin historial ni acceso a otros archivos del repositorio, devolviendo como máximo 20 líneas (`Sin observaciones` u `Observaciones`).
- **Alcance / Propósito**: Detectar omisiones críticas en borradores de issues y planes de trabajo en niveles `Estándar` y `Profundo`, tratando el borrador como dato no confiable (protección contra *prompt injection*).
- **Lo que NO es**: No edita borradores, no lee el repositorio y nunca se invoca en nivel `Liviano` ni en Captura rápida.

### Verificador de QA (`verificador-qa`)
- **Definición**: Subagente de solo lectura y ejecución de pruebas no destructivas que traza empíricamente cada criterio de aceptación, caso de falla y decisión acordada contra evidencia ejecutable (`Escenario -> Prueba -> PASS / GAP / FAIL`), incluyendo cobertura en `evals/` para cambios en Markdown de skills, reglas o subagentes.
- **Alcance / Propósito**: Garantizar antes del PR que lo implementado realmente funciona y cubre sus casos borde, complementando la auditoría técnica y de estilo del `supervisor`.
- **Lo que NO es**: No escribe ni commitea los tests faltantes en el repositorio; reporta las brechas (`GAP`/`FAIL`) para que las cubra el agente principal.

### Presupuesto de contexto
- **Definición**: Criterio de dimensionamiento que evalúa si un issue o plan entra cómodamente en una sesión de trabajo sin saturar la ventana de contexto del agente ni degradar la calidad del razonamiento.
- **Alcance / Propósito**: Guiar la partición de issues grandes en hijos ejecutables (con análisis de concurrencia entre hijos paralelos y secuenciales) y decidir cuándo realizar un corte limpio mediante *Session Handoff*.
- **Lo que NO es**: No es un conteo rígido de líneas de código ni reemplaza el análisis funcional de dependencias.

### Session Handoff (`<!-- agent-handoff v1 -->`)
- **Definición**: Protocolo de traspaso estructurado entre sesiones mediante un bloque marcado con `<!-- agent-handoff v1 -->` que registra `Etapa actual`, `Completado`, `Próximo paso lee primero` y `Dudas abiertas`.
- **Alcance / Propósito**: Permitir pausar un trabajo largo y reanudarlo en una sesión nueva con ventana de contexto limpia sin releer todo el repositorio ni perder definiciones.
- **Lo que NO es**: No reemplaza al plan de trabajo persistido (`<!-- plan-trabajo issue=<n> -->`), sino que lo complementa al cerrar o pausar una sesión.

### Directriz de desarrollo
- **Definición**: Archivo modular versionado en `.github/instructions/<tema>.instructions.md` con frontmatter YAML obligatorio (`description` y `applyTo`) que documenta las convenciones técnicas y `Criterios de simplificación` específicas de un stack o área del repositorio.
- **Alcance / Propósito**: Mantener reglas de código focalizadas y consumibles automáticamente tanto por revisiones en GitHub como por el subagente `supervisor` al auditar un `git diff` según `applyTo`, gestionadas mediante la skill `revisar-directrices`.
- **Lo que NO es**: No reemplaza a `AGENTS.md` (guía general del repositorio) ni a `docs/glosario.md` (conceptos de dominio).

### Evaluación de Skill (Eval)
- **Definición**: Caso de prueba estructurado y versionado en `evals/<pieza>/casos.md` (con pedido, regla respaldatoria, comportamiento esperado y lo que no debe pasar) cuyo resultado por modelo se asienta en la tabla de corridas de `evals/README.md`.
- **Alcance / Propósito**: Comprobar que los modelos respetan las reglas no negociables de las skills, reglas y subagentes tras cada modificación, prevenir regresiones y comparar comportamiento entre modelos. Vive fuera de los directorios distribuibles del plugin para que registrar corridas no exija subir la versión del plugin.
- **Lo que NO es**: No es un test unitario de código ni reemplaza las validaciones estructurales (`check-frontmatter.mjs`, `markdownlint`, `shellcheck`).

### Fast-Path de Vigencia por Git
- **Definición**: Mecanismo de optimización en la orquestación escalonada que comprueba si el análisis previo de un issue sigue vigente mediante `git fetch origin dev` y `git log origin/dev --since="<timestamp-corte>" -- <archivos_del_alcance> docs/glosario.md docs/decisiones/`.
- **Alcance / Propósito**: Omitir de forma segura la re-invocación del subagente `analista` al iniciar `trabajar-issue` en una nueva sesión cuando un issue maduro (con rutas delimitadas bajo `### Archivos del alcance` y 0 supuestos `media`/`baja`) no sufrió alteraciones en sus archivos ni en el dominio en `dev`, reduciendo drásticamente latencia y consumo innecesario de contexto.
- **Lo que NO es**: No es una omisión ciega de análisis ni puede activarse si persisten supuestos abiertos, rutas inexistentes o si el requerimiento es un `[Feature]:` crudo.

### Modo Incremental / Delta (Subagente `analista`)
- **Definición**: Modalidad operativa del subagente `analista` en la que se le suministra el contexto previo del issue junto con el diff/log de commits posteriores o una lista acotada de supuestos pendientes para que analice exclusivamente el impacto de los cambios recientes o despeje las incógnitas abiertas.
- **Alcance / Propósito**: Evitar relevamientos exhaustivos redundantes desde cero cuando el issue ya cuenta con un alcance delimitado pero sufrió modificaciones puntuales en `dev` o requería resolver dudas específicas.
- **Lo que NO es**: No reemplaza al modo completo cuando el issue es nuevo, carece de rutas delimitadas o presenta rutas incompatibles con el árbol de trabajo.

### Dev Container
- **Definición**: Entorno de desarrollo aislado y reproducible basado en contenedores Docker y regido por la especificación estándar `.devcontainer/devcontainer.json`, compatible con **Antigravity IDE** de escritorio (mediante `abrir-devcontainer.cmd` y `scripts/windows/Open-DevContainer.ps1` vía `@devcontainers/cli` `0.92.0`), Visual Studio Code (Remote - Containers) y GitHub Codespaces.
- **Alcance / Propósito**: Garantizar paridad de ejecución en cualquier sistema operativo para scripts Bash y PowerShell, proveer herramientas de validación local (`node`, `markdownlint`, `shellcheck`) y ensamblar el bundle local de Antigravity con propagación segura de credenciales del host (`GITHUB_PERSONAL_ACCESS_TOKEN` en `containerEnv` y `remoteEnv`).
- **Lo que NO es**: No es un contenedor de despliegue en producción ni una máquina virtual monolítica; es un ambiente especializado para codificar, depurar y validar plugins, skills y tooling de agentes.
