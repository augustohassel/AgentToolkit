# Regla de Instrucciones de Prueba Paso a Paso para el Usuario

Siempre que el agente finalice una implementación o presente el resumen previo al Pull Request (o tras un cambio directo en `dev`), debe entregar al usuario **instrucciones de prueba concretas y reproducibles** para que pueda verificar el cambio por su cuenta sin adivinar comandos ni rutas.

---

## 1. Estructura Obligatoria de las Instrucciones de Prueba

Cada bloque de prueba entregado al usuario debe especificar claramente estos **4 elementos**:

1. **Dónde ejecutarlo (Contexto / Ubicación)**:
   - Directorio de trabajo exacto, terminal (PowerShell, Bash), navegador (URL/puerto), ventana de Antigravity o entorno donde se realiza la prueba.
2. **Comando o acción exacta a realizar**:
   - El comando listo para copiar y pegar, o la secuencia exacta de clics/interacciones en la interfaz o chat del agente.
3. **Qué se debe observar si sale bien (Resultado esperado)**:
   - La salida en consola, código de estado, archivo generado, cambio visual o comportamiento exacto que confirma que el criterio de aceptación se cumple.
4. **Dónde mirar si falla (Diagnóstico rápido)**:
   - Qué log, archivo, comando de diagnóstico, variable de entorno o mensaje de error revisar en caso de que el resultado no coincida con lo esperado.

---

## 2. Plantilla Recomendada

```markdown
### 🧪 Cómo Probar este Cambio

1. **Dónde ejecutarlo**: En una terminal PowerShell ubicada en la raíz del repositorio (`<ruta-del-repo>`).
2. **Acción / Comando exacto**:
   ```powershell
   <comando exacto listo para copiar>
   ```
3. **Resultado esperado (si sale bien)**:
   - Debe mostrarse `...` y finalizar con código de salida `0`.
4. **Dónde mirar si falla**:
   - Si aparece el error `...`, verificar `...` ejecutando `<comando de diagnóstico>` o revisando el archivo `<ruta/al/log-o-config>`.
```

---

## 3. Reglas de Calidad de las Instrucciones

- **Prohibido dar instrucciones vagas**: Frases como *"probá que funcione el endpoint"*, *"corré los tests"* o *"verificá la pantalla"* sin indicar el comando o paso exacto incumplen esta regla.
- **Cobertura del caso borde**: Cuando el issue incluya un caso de falla o guarda de seguridad comprobable manualmente, incluir un paso breve que permita verificar también ese caso borde si el usuario desea probarlo.

