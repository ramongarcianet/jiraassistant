# Manual de instalación de Jira Assistant en Chrome, Edge y Opera

Este manual explica cómo instalar manualmente en Windows o macOS la versión corporativa `3.0.7` de Jira Assistant alojada en Google Cloud Storage.

## Consideraciones previas

- La instalación manual requiere activar el modo de desarrollador del navegador.
- Si ya existe otra versión de Jira Assistant, desactívala o elimínala antes de continuar para evitar que ambas versiones se ejecuten al mismo tiempo.
- La carpeta donde se descomprima la extensión debe ser permanente. No debe moverse ni eliminarse después de instalarla.
- Si la organización bloquea el modo de desarrollador, TI deberá instalar la extensión mediante `ExtensionInstallForcelist`.
- Los mismos ZIP funcionan en Windows y macOS; no se necesita un paquete diferente para Mac.

## Google Chrome

### Descargar

[Descargar Jira Assistant 3.0.7 para Chrome](https://storage.googleapis.com/jirasynk-browser-extension/jira-assistant/chrome/jira-assistant-chrome-3.0.7.zip)

### Instalar

1. Crea una carpeta permanente. Ejemplos:

   Windows:

   ```text
   C:\Users\TU_USUARIO\Apps\JiraAssistant-Chrome
   ```

   macOS:

   ```text
   ~/Applications/JiraAssistant-Chrome
   ```

2. Descomprime dentro de esa carpeta todo el contenido del ZIP.
3. Comprueba que `manifest.json` se encuentre directamente dentro de `JiraAssistant-Chrome`.
4. Abre Chrome e ingresa esta dirección:

   ```text
   chrome://extensions
   ```

5. Activa **Modo de desarrollador**.
6. Selecciona **Cargar descomprimida**.
7. Selecciona la carpeta `JiraAssistant-Chrome`.
8. Comprueba que Jira Assistant aparezca con la versión `3.0.7`.

## Microsoft Edge

### Descargar

[Descargar Jira Assistant 3.0.7 para Edge](https://storage.googleapis.com/jirasynk-browser-extension/jira-assistant/edge/jira-assistant-edge-3.0.7.zip)

### Instalar

1. Crea una carpeta permanente. Ejemplos:

   Windows:

   ```text
   C:\Users\TU_USUARIO\Apps\JiraAssistant-Edge
   ```

   macOS:

   ```text
   ~/Applications/JiraAssistant-Edge
   ```

2. Descomprime dentro de esa carpeta todo el contenido del ZIP.
3. Comprueba que `manifest.json` se encuentre directamente dentro de `JiraAssistant-Edge`.
4. Abre Edge e ingresa esta dirección:

   ```text
   edge://extensions
   ```

5. Activa **Modo de desarrollador**.
6. Selecciona **Cargar desempaquetada**.
7. Selecciona la carpeta `JiraAssistant-Edge`.
8. Comprueba que Jira Assistant aparezca con la versión `3.0.7`.

## Opera

### Descargar

[Descargar Jira Assistant 3.0.7 para Opera](https://storage.googleapis.com/jirasynk-browser-extension/jira-assistant/opera/jira-assistant-opera-3.0.7.zip)

### Instalar

1. Crea una carpeta permanente. Ejemplos:

   Windows:

   ```text
   C:\Users\TU_USUARIO\Apps\JiraAssistant-Opera
   ```

   macOS:

   ```text
   ~/Applications/JiraAssistant-Opera
   ```

2. Descomprime dentro de esa carpeta todo el contenido del ZIP.
3. Comprueba que `manifest.json` se encuentre directamente dentro de `JiraAssistant-Opera`.
4. Abre Opera e ingresa esta dirección:

   ```text
   opera://extensions
   ```

5. Activa **Developer mode / Modo de desarrollador**.
6. Selecciona **Load unpacked / Cargar descomprimida**.
7. Selecciona la carpeta `JiraAssistant-Opera`.
8. Comprueba que Jira Assistant aparezca con la versión `3.0.7`.

## Actualización manual

Cuando se publique una versión nueva:

1. Descarga el ZIP correspondiente al navegador.
2. Cierra el navegador.
3. Sustituye el contenido de la carpeta permanente por el contenido del ZIP nuevo. Mantén la misma ruta de la carpeta.
4. Abre la página de extensiones del navegador.
5. Pulsa **Recargar / Reload** sobre Jira Assistant.
6. Confirma que se muestre la versión nueva.

Las extensiones cargadas de forma descomprimida no deben considerarse actualizadas automáticamente. La actualización automática requiere una instalación administrada por TI.

## Instalación corporativa automática

La extensión corporativa firmada tiene este identificador:

```text
oeadalbeekdobagmkahblalplgifojfh
```

Chrome debe utilizar esta dirección de actualización:

```text
https://storage.googleapis.com/jirasynk-browser-extension/jira-assistant/chrome/update.xml
```

Edge debe utilizar esta dirección de actualización:

```text
https://storage.googleapis.com/jirasynk-browser-extension/jira-assistant/edge/update.xml
```

En Windows, TI puede distribuir esos valores mediante Microsoft Intune, Active Directory/GPO o la política `ExtensionInstallForcelist`. Debe elegirse una entrada numérica libre para no sobrescribir otras extensiones corporativas.

En macOS, una extensión externa solo puede instalarse obligatoriamente en dispositivos administrados mediante MDM o MCX. Chrome puede recibir la política mediante Chrome Enterprise o un perfil de configuración. Edge utiliza la preferencia `ExtensionInstallForcelist` en el dominio `com.microsoft.Edge`, desplegada mediante Intune, Jamf u otro proveedor MDM. No se utilizan archivos `.reg` en macOS.

Opera admite la instalación manual descrita en este documento, pero no ofrece un mecanismo empresarial equivalente y confiable para forzar esta extensión mediante políticas.

## Solución de problemas

### No se encuentra `manifest.json`

Se seleccionó una carpeta incorrecta. Selecciona exactamente la carpeta que contiene el archivo `manifest.json`.

En macOS, Safari puede descomprimir automáticamente el ZIP. Si se creó una carpeta adicional dentro de otra, selecciona la carpeta interna que contiene `manifest.json`.

### La opción de modo de desarrollador está bloqueada

El navegador está administrado por la organización. Solicita a TI la instalación mediante la política corporativa.

### Aparecen dos versiones de Jira Assistant

Desactiva o elimina la versión anterior y conserva solamente la versión corporativa que se desea probar.

### La extensión desaparece después de reiniciar

Comprueba que la carpeta descomprimida no haya sido movida, renombrada o eliminada. Si la organización elimina extensiones cargadas manualmente, solicita la instalación administrada a TI.
