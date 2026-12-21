# Instrucciones de Prueba Paso a Paso

Al finalizar una implementación o presentar el dry-run previo al Pull Request, entregar instrucciones concretas y reproducibles con estos **4 elementos obligatorios**:

1. **Dónde ejecutarlo (Contexto / Ubicación)**: Directorio exacto, terminal (Bash / PowerShell), navegador (URL/puerto), chat del agente o entorno donde se ejecuta la prueba.
2. **Comando o acción exacta**: Comando listo para copiar y pegar o secuencia exacta de pasos/interacciones.
3. **Qué se debe observar si sale bien (Resultado esperado)**: Salida en consola, código de estado, archivo generado o comportamiento verificable que confirma el criterio de aceptación.
4. **Dónde mirar si falla (Diagnóstico rápido)**: Log, archivo, variable de entorno o comando de diagnóstico a revisar si el resultado difiere.

## Plantilla Recomendada

````markdown
### 🧪 Cómo Probar este Cambio

1. **Dónde ejecutarlo**: En una terminal ubicada en la raíz del repositorio (`<ruta-del-repo>`).
2. **Acción / Comando exacto**:
   ```bash
   <comando exacto listo para copiar>
   ```
3. **Resultado esperado (si sale bien)**:
   - Debe mostrarse `...` y finalizar con código de salida `0`.
4. **Dónde mirar si falla**:
   - Si aparece el error `...`, verificar `...` ejecutando `<comando de diagnóstico>` o revisando `<ruta/al/archivo>`.
````

- **Prohibido dar instrucciones vagas** (*"corré los tests"*, *"probá el endpoint"*).
- **Cobertura de caso borde**: Incluir un paso breve para comprobar manualmente el caso de falla principal cuando sea aplicable.
