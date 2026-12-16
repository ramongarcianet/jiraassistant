# Axet Code en JiraSynk Capacity Report

La extensión no puede ejecutar procesos locales directamente. La integración utiliza un puente HTTP restringido a `127.0.0.1:4127`, que inicia `axet-code`, envía el pedido por `stdin` UTF-8 y devuelve el resultado JSON final.

## Preparación

1. Instalar Axet Code con el procedimiento autorizado del entorno.
2. Si el ejecutable no está en `PATH` ni en `%LOCALAPPDATA%\axet-code\bin\axet-code.exe`, definir `AXET_CODE_PATH` con su ruta completa.
3. Opcionalmente definir `AXET_CODE_MODEL`, `AXET_CODE_AGENT`, `AXET_CODE_TIMEOUT_MS` o `AXET_BRIDGE_PORT`.
4. Ejecutar el puente desde la raíz del proyecto:

   ```text
   npm run start:axet
   ```

5. Compilar la extensión con `npm run build`, cargar `dist/chrome` como extensión descomprimida y recargarla después de cada compilación.

La primera vez que se abre **Analizar con IA**, la interfaz muestra un asistente para:

1. Abrir `axet-code login` y completar la autenticación corporativa.
2. Abrir Axet Code en el workspace aislado y seleccionar el proyecto y el modelo autorizados.
3. Confirmar que ambos pasos terminaron para habilitar las preguntas.

Si Axet Code vuelve a indicar que falta autenticación, proyecto o modelo, el asistente reaparece automáticamente.

## Uso

Generar `jirasynk/capacity-report` y pulsar **Analizar con IA**. La primera petición envía un JSON normalizado con filtros, métricas, colaboradores y detalles. Las preguntas posteriores utilizan el `session_id` retornado por Axet Code.

El puente trabaja por defecto en una carpeta temporal aislada. El prompt prohíbe herramientas y cambios de archivos, pero esta indicación no sustituye los permisos o el aislamiento configurados para el CLI de Axet Code.
