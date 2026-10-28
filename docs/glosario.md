# Glosario de Conceptos - AgentToolkit

Este documento define la jerga, entidades y conceptos fundamentales utilizados en el desarrollo y mantenimiento de AgentToolkit. Se actualiza de manera continua en tiempo real según lo estipulado en las reglas de dominio.

---

## Términos del Dominio

### Plugin
- **Definición**: Paquete modular y autocontenido que agrupa skills, reglas, configuraciones de MCP y metadatos para extender las capacidades operativas de los agentes de IA en el entorno local o global.
- **Alcance / Propósito**: Permite versionar, empaquetar y distribuir herramientas de forma centralizada mediante releases y scripts de actualización.
- **Lo que NO es**: No es un servicio backend en ejecución ni una librería binaria instalada en el sistema operativo.

### Skill
- **Definición**: Unidad funcional de especialización para agentes, compuesta por un directorio con su archivo `SKILL.md` (metadatos YAML y guía operativa en Markdown) y opcionalmente scripts y recursos de soporte.
- **Alcance / Propósito**: Enseña al agente cómo ejecutar un procedimiento concreto de principio a fin (ej. auditoría de repositorio, inicio de tarea, creación de issues).
- **Lo que NO es**: No es un script aislado; requiere estructura, documentación y límites claros de interacción con el usuario.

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
