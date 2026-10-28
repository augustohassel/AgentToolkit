# Regla de Lectura Completa de Skills y Referencias

Cuando una tarea del usuario activa una skill del catálogo (`crear-issue`, `actualizar-issue`, `trabajar-issue`, `cerrar-issue`, `configurar-repo`, `actualizar-skill`, `actualizar-toolkit` o cualquier otra skill instalada), el agente tiene la **obligación estricta de leer la skill completa y sus archivos referenciados antes de iniciar el flujo**.

---

## 1. Principios No Negociables

1. **Lectura íntegra de principio a fin (`SKILL.md`)**:
   - Leer el archivo `SKILL.md` completo desde la primera hasta la última línea antes de ejecutar el primer paso.
   - **Prohibido operar de memoria**: Aunque una skill se haya utilizado en turnos anteriores o su descripción en el listado parezca autosuficiente, nunca asumir sus pasos, plantillas ni guardas de seguridad sin haber leído `SKILL.md`.
   - **Prohibido truncar la lectura**: No leer únicamente las primeras líneas o el encabezado YAML; las guardas de aborto, casos de falla y formatos de dry-run suelen ubicarse en las secciones intermedias y finales del documento.
2. **Lectura de reglas, scripts y plantillas enlazadas**:
   - Si el archivo `SKILL.md` enlaza a reglas complementarias en `rules/` (por ejemplo, [orquestacion.md](file:///plugins/skills-personales/rules/orquestacion.md), [rondas-de-preguntas.md](file:///plugins/skills-personales/rules/rondas-de-preguntas.md), [diagramas-de-flujo.md](file:///plugins/skills-personales/rules/diagramas-de-flujo.md), [glosario-y-decisiones.md](file:///plugins/skills-personales/rules/glosario-y-decisiones.md) o [instrucciones-de-prueba.md](file:///plugins/skills-personales/rules/instrucciones-de-prueba.md)) o a recursos en `scripts/` / `references/`, el agente debe leer también esos archivos cuando el flujo los involucre.
3. **Respeto del orden y las guardas de detención**:
   - Seguir la secuencia exacta definida en `SKILL.md`. Si una guarda de seguridad indica detenerse antes de editar archivos, crear ramas o escribir en GitHub, respetarla sin excepción.

