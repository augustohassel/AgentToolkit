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

### Ciclo de Tareas (`crear-issue` -> `trabajar-issue` -> `cerrar-issue`)
- **Definición**: Metodología formal de trabajo donde cada requerimiento se origina en un issue de GitHub (`#<n>`), se desarrolla en una rama aislada `issue/<n>` creada desde `dev`, y concluye con Pull Request hacia `dev` y eliminación posterior de la rama.
- **Alcance / Propósito**: Asegurar trazabilidad completa, orden en el historial de Git y validación previa antes de fusionar código a las ramas principales.

### Registro de Decisión de Arquitectura (ADR)
- **Definición**: Documento breve y estructurado almacenado en `docs/decisiones/` que registra elecciones de diseño o arquitectura difíciles de revertir.
- **Alcance / Propósito**: Preservar el contexto histórico, alternativas evaluadas y justificaciones técnicas para futuros colaboradores y agentes.
- **Lo que NO es**: No es un registro de tareas menores ni de refactors triviales; solo aplica a decisiones con alto impacto y alternativas reales.
