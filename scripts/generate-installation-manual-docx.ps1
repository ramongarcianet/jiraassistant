[CmdletBinding()]
param(
    [string]$TemplatePath = 'docs\Procedimiento_Instalacion_Jira_Assistant_NTT_DATA.docx',
    [string]$OutputPath = 'docs\Procedimiento_Instalacion_JiraSynk_NTT_DATA_Chrome_Edge_Opera.docx'
)

$ErrorActionPreference = 'Stop'
$repoRoot = Split-Path -Parent $PSScriptRoot
$template = [System.IO.Path]::GetFullPath((Join-Path $repoRoot $TemplatePath))
$output = [System.IO.Path]::GetFullPath((Join-Path $repoRoot $OutputPath))

if (-not (Test-Path -LiteralPath $template -PathType Leaf)) {
    throw "Template not found: $template"
}

Copy-Item -LiteralPath $template -Destination $output -Force

$word = $null
$doc = $null

function Set-ParagraphText {
    param([int]$Index, [string]$Text)
    $range = $doc.Paragraphs.Item($Index).Range
    $range.End = $range.End - 1
    $range.Text = $Text
}

function Add-Paragraph {
    param([string]$Text, [string]$Style = 'Normal')
    $selection.Style = $Style
    $selection.Font.Bold = 0
    $selection.Font.Italic = 0
    $selection.Font.Name = 'Aptos'
    $selection.Font.Size = 11
    $selection.TypeText($Text)
    $selection.TypeParagraph()
}

function Add-Bullet {
    param([string]$Text)
    Add-Paragraph -Text $Text -Style 'Lista con viñetas'
}

function Add-Step {
    param([int]$Number, [string]$Title, [string]$Description)
    $selection.Style = 'Normal'
    $selection.Font.Name = 'Aptos'
    $selection.Font.Size = 11
    $selection.Font.Bold = 1
    $selection.TypeText(('{0:D2}  {1}. ' -f $Number, $Title))
    $selection.Font.Bold = 0
    $selection.TypeText($Description)
    $selection.TypeParagraph()
}

function Add-CodeBlock {
    param([string]$Text)
    $selection.Style = 'Normal'
    $selection.Font.Bold = 0
    $selection.Font.Name = 'Consolas'
    $selection.Font.Size = 9
    $selection.ParagraphFormat.LeftIndent = $word.CentimetersToPoints(0.7)
    $selection.ParagraphFormat.RightIndent = $word.CentimetersToPoints(0.4)
    $selection.ParagraphFormat.SpaceBefore = 3
    $selection.ParagraphFormat.SpaceAfter = 6
    $selection.TypeText($Text)
    $selection.TypeParagraph()
    $selection.ParagraphFormat.LeftIndent = 0
    $selection.ParagraphFormat.RightIndent = 0
}

function Add-HyperlinkParagraph {
    param([string]$Label, [string]$Url)
    $selection.Style = 'Normal'
    $selection.Font.Name = 'Aptos'
    $selection.Font.Size = 11
    $start = $selection.Start
    $selection.TypeText($Label)
    $end = $selection.End
    $range = $doc.Range($start, $end)
    [void]$doc.Hyperlinks.Add($range, $Url)
    $selection.SetRange($doc.Content.End - 1, $doc.Content.End - 1)
    $selection.TypeParagraph()
}

function Add-PageBreak {
    $selection.InsertBreak(7)
}

try {
    $word = New-Object -ComObject Word.Application
    $word.Visible = $false
    $word.DisplayAlerts = 0
    $doc = $word.Documents.Open($output, $false, $false)

    Set-ParagraphText 1 'Instalación local de JiraSynk'
    Set-ParagraphText 2 'Google Chrome  ·  Microsoft Edge  ·  Opera  ·  Versión 3.0.9'

    $metadata = $doc.Tables.Item(1)
    $metadata.Cell(1, 1).Range.Text = 'Tipo de documento'
    $metadata.Cell(1, 2).Range.Text = 'Procedimiento técnico de instalación'
    $metadata.Cell(2, 1).Range.Text = 'Herramienta'
    $metadata.Cell(2, 2).Range.Text = 'JiraSynk 3.0.9'
    $metadata.Cell(3, 1).Range.Text = 'Desarrollador'
    $metadata.Cell(3, 2).Range.Text = 'Ramón García'
    $metadata.Cell(4, 1).Range.Text = 'Plataformas'
    $metadata.Cell(4, 2).Range.Text = 'Windows y macOS'
    $metadata.Cell(5, 1).Range.Text = 'Navegadores'
    $metadata.Cell(5, 2).Range.Text = 'Google Chrome, Microsoft Edge y Opera'
    $metadata.Cell(6, 1).Range.Text = 'Versión del documento'
    $metadata.Cell(6, 2).Range.Text = '2.2  |  16/12/2026'

    $footer = $doc.Sections.Item(1).Footers.Item(1).Range
    $footer.Text = 'NTT DATA  •  Uso interno  |  JiraSynk 3.0.9'
    $footer.Font.Name = 'Aptos'
    $footer.Font.Size = 8
    $footer.ParagraphFormat.Alignment = 1

    $bodyStart = $doc.Paragraphs.Item(21).Range.Start
    $bodyEnd = $doc.Content.End - 1
    $doc.Range($bodyStart, $bodyEnd).Delete()

    $selection = $word.Selection
    $selection.SetRange($doc.Content.End - 1, $doc.Content.End - 1)

    Add-Paragraph '1. Objetivo' 'Título 1'
    Add-Paragraph 'Establecer los pasos para descargar, instalar manualmente, actualizar y verificar JiraSynk 3.0.9 en Google Chrome, Microsoft Edge y Opera sobre Windows y macOS.'

    Add-Paragraph '2. Alcance' 'Título 1'
    Add-Paragraph 'Este procedimiento cubre la instalación local mediante paquetes ZIP alojados en Google Cloud Storage. También incluye las referencias necesarias para una distribución corporativa administrada.'

    Add-Paragraph '3. Requisitos y consideraciones comunes' 'Título 1'
    Add-Bullet 'Tener instalado uno de los navegadores compatibles: Google Chrome, Microsoft Edge u Opera.'
    Add-Bullet 'Contar con permisos para administrar extensiones y activar el modo de desarrollador.'
    Add-Bullet 'Disponer de una carpeta local permanente para la extensión. No moverla ni eliminarla después de instalar.'
    Add-Bullet 'Desactivar o eliminar cualquier versión anterior de JiraSynk para evitar que dos versiones se ejecuten simultáneamente.'
    Add-Bullet 'Los mismos archivos ZIP son válidos para Windows y macOS.'
    Add-Bullet 'Si la organización bloquea el modo de desarrollador, solicitar a TI una instalación administrada.'

    Add-PageBreak
    Add-Paragraph '4. Google Chrome' 'Título 1'
    Add-Paragraph '4.1 Descarga' 'Título 2'
    Add-Paragraph 'Descargar JiraSynk 3.0.9 para Google Chrome desde el repositorio corporativo:'
    Add-HyperlinkParagraph 'Descargar JiraSynk 3.0.9 para Chrome' 'https://storage.googleapis.com/jirasynk-browser-extension/JiraSynk/chrome/jirasynk-chrome-3.0.9.zip'

    Add-Paragraph '4.2 Carpetas recomendadas' 'Título 2'
    Add-Paragraph 'Windows:'
    Add-CodeBlock 'C:\Users\TU_USUARIO\Apps\JiraSynk-Chrome'
    Add-Paragraph 'macOS:'
    Add-CodeBlock '~/Applications/JiraSynk-Chrome'

    Add-Paragraph '4.3 Procedimiento de instalación' 'Título 2'
    Add-Step 1 'Crear la carpeta permanente' 'Crear la carpeta correspondiente a Windows o macOS usando una ruta estable.'
    Add-Step 2 'Descomprimir el archivo' 'Extraer todo el contenido del ZIP directamente dentro de la carpeta permanente.'
    Add-Step 3 'Verificar la estructura' 'Comprobar que manifest.json se encuentre directamente en JiraSynk-Chrome y no dentro de otra subcarpeta.'
    Add-Step 4 'Abrir la administración de extensiones' 'Ingresar chrome://extensions en la barra de direcciones.'
    Add-Step 5 'Activar el modo de desarrollador' 'Habilitar «Modo de desarrollador».'
    Add-Step 6 'Cargar la extensión' 'Seleccionar «Cargar descomprimida».'
    Add-Step 7 'Seleccionar la carpeta' 'Elegir la carpeta permanente JiraSynk-Chrome.'
    Add-Step 8 'Verificar' 'Confirmar que JiraSynk aparezca como instalada y muestre la versión 3.0.9.'

    Add-Paragraph '4.4 Criterios de aceptación' 'Título 2'
    Add-Bullet 'JiraSynk aparece en chrome://extensions.'
    Add-Bullet 'La versión indicada es 3.0.9.'
    Add-Bullet 'Chrome no muestra errores asociados a manifest.json.'

    Add-PageBreak
    Add-Paragraph '5. Microsoft Edge' 'Título 1'
    Add-Paragraph '5.1 Descarga' 'Título 2'
    Add-Paragraph 'Descargar JiraSynk 3.0.9 para Microsoft Edge desde el repositorio corporativo:'
    Add-HyperlinkParagraph 'Descargar JiraSynk 3.0.9 para Edge' 'https://storage.googleapis.com/jirasynk-browser-extension/JiraSynk/edge/jirasynk-edge-3.0.9.zip'

    Add-Paragraph '5.2 Carpetas recomendadas' 'Título 2'
    Add-Paragraph 'Windows:'
    Add-CodeBlock 'C:\Users\TU_USUARIO\Apps\JiraSynk-Edge'
    Add-Paragraph 'macOS:'
    Add-CodeBlock '~/Applications/JiraSynk-Edge'

    Add-Paragraph '5.3 Procedimiento de instalación' 'Título 2'
    Add-Step 1 'Crear la carpeta permanente' 'Crear la carpeta correspondiente a Windows o macOS usando una ruta estable.'
    Add-Step 2 'Descomprimir el archivo' 'Extraer todo el contenido del ZIP directamente dentro de la carpeta permanente.'
    Add-Step 3 'Verificar la estructura' 'Comprobar que manifest.json se encuentre directamente en JiraSynk-Edge y no dentro de otra subcarpeta.'
    Add-Step 4 'Abrir la administración de extensiones' 'Ingresar edge://extensions en la barra de direcciones.'
    Add-Step 5 'Activar el modo de desarrollador' 'Habilitar «Modo de desarrollador».'
    Add-Step 6 'Cargar la extensión' 'Seleccionar «Cargar desempaquetada».'
    Add-Step 7 'Seleccionar la carpeta' 'Elegir la carpeta permanente JiraSynk-Edge.'
    Add-Step 8 'Verificar' 'Confirmar que JiraSynk aparezca como instalada y muestre la versión 3.0.9.'

    Add-Paragraph '5.4 Criterios de aceptación' 'Título 2'
    Add-Bullet 'JiraSynk aparece en edge://extensions.'
    Add-Bullet 'La versión indicada es 3.0.9.'
    Add-Bullet 'Edge no muestra errores asociados a manifest.json.'

    Add-PageBreak
    Add-Paragraph '6. Opera' 'Título 1'
    Add-Paragraph '6.1 Descarga' 'Título 2'
    Add-Paragraph 'Descargar JiraSynk 3.0.9 para Opera desde el repositorio corporativo:'
    Add-HyperlinkParagraph 'Descargar JiraSynk 3.0.9 para Opera' 'https://storage.googleapis.com/jirasynk-browser-extension/JiraSynk/opera/jirasynk-opera-3.0.9.zip'

    Add-Paragraph '6.2 Carpetas recomendadas' 'Título 2'
    Add-Paragraph 'Windows:'
    Add-CodeBlock 'C:\Users\TU_USUARIO\Apps\JiraSynk-Opera'
    Add-Paragraph 'macOS:'
    Add-CodeBlock '~/Applications/JiraSynk-Opera'

    Add-Paragraph '6.3 Procedimiento de instalación' 'Título 2'
    Add-Step 1 'Crear la carpeta permanente' 'Crear la carpeta correspondiente a Windows o macOS usando una ruta estable.'
    Add-Step 2 'Descomprimir el archivo' 'Extraer todo el contenido del ZIP directamente dentro de la carpeta permanente.'
    Add-Step 3 'Verificar la estructura' 'Comprobar que manifest.json se encuentre directamente en JiraSynk-Opera y no dentro de otra subcarpeta.'
    Add-Step 4 'Abrir la administración de extensiones' 'Ingresar opera://extensions en la barra de direcciones.'
    Add-Step 5 'Activar el modo de desarrollador' 'Habilitar «Developer mode / Modo de desarrollador».'
    Add-Step 6 'Cargar la extensión' 'Seleccionar «Load unpacked / Cargar descomprimida».'
    Add-Step 7 'Seleccionar la carpeta' 'Elegir la carpeta permanente JiraSynk-Opera.'
    Add-Step 8 'Verificar' 'Confirmar que JiraSynk aparezca como instalada y muestre la versión 3.0.9.'

    Add-Paragraph '6.4 Criterios de aceptación' 'Título 2'
    Add-Bullet 'JiraSynk aparece en opera://extensions.'
    Add-Bullet 'La versión indicada es 3.0.9.'
    Add-Bullet 'Opera no muestra errores asociados a manifest.json.'

    Add-PageBreak
    Add-Paragraph '7. Actualización manual' 'Título 1'
    Add-Step 1 'Descargar la nueva versión' 'Usar el enlace correspondiente al navegador.'
    Add-Step 2 'Cerrar el navegador' 'Cerrar todas las ventanas antes de sustituir los archivos.'
    Add-Step 3 'Sustituir el contenido' 'Reemplazar el contenido de la carpeta permanente sin cambiar su ruta.'
    Add-Step 4 'Recargar la extensión' 'Abrir la página de extensiones y pulsar «Recargar / Reload» sobre JiraSynk.'
    Add-Step 5 'Verificar la versión' 'Confirmar que se muestre la versión nueva.'
    Add-Paragraph 'Las extensiones cargadas de forma descomprimida no deben considerarse actualizadas automáticamente. La actualización automática requiere una instalación administrada por TI.'

    Add-Paragraph '8. Instalación corporativa automática' 'Título 1'
    Add-Paragraph 'Identificador de la extensión corporativa firmada:'
    Add-CodeBlock 'oeadalbeekdobagmkahblalplgifojfh'
    Add-Paragraph 'URL de actualización para Chrome:'
    Add-CodeBlock 'https://storage.googleapis.com/jirasynk-browser-extension/JiraSynk/chrome/update.xml'
    Add-Paragraph 'URL de actualización para Edge:'
    Add-CodeBlock 'https://storage.googleapis.com/jirasynk-browser-extension/JiraSynk/edge/update.xml'
    Add-Bullet 'Windows: TI puede distribuir la extensión mediante Microsoft Intune, Active Directory/GPO o ExtensionInstallForcelist. Se debe elegir una entrada numérica libre.'
    Add-Bullet 'macOS: Chrome puede administrarse mediante Chrome Enterprise o perfiles de configuración. Edge utiliza ExtensionInstallForcelist en el dominio com.microsoft.Edge, desplegado mediante Intune, Jamf u otro MDM.'
    Add-Bullet 'Opera admite la instalación manual, pero no ofrece un mecanismo empresarial equivalente y confiable para forzar esta extensión mediante políticas.'

    Add-Paragraph '9. Solución de problemas' 'Título 1'
    Add-Paragraph 'No se encuentra manifest.json: seleccionar exactamente la carpeta que contiene manifest.json. En macOS, Safari puede crear una carpeta adicional al descomprimir; seleccionar la carpeta interna correcta.'
    Add-Paragraph 'El modo de desarrollador está bloqueado: el navegador está administrado por la organización. Solicitar a TI la instalación mediante política corporativa.'
    Add-Paragraph 'Aparecen dos versiones de JiraSynk: desactivar o eliminar la versión anterior y conservar únicamente la versión que se desea validar.'
    Add-Paragraph 'La extensión desaparece al reiniciar: comprobar que la carpeta permanente no haya sido movida, renombrada o eliminada.'
    Add-Paragraph 'Seguridad: instalar solamente paquetes autorizados por la organización y no modificar manualmente sus archivos.'

    Add-Paragraph '10. Alcance de la validación' 'Título 1'
    Add-Paragraph 'Este procedimiento valida la instalación local y la versión visible en cada navegador. La autenticación, configuración funcional, permisos de Jira y pruebas de negocio deben validarse por separado cuando correspondan.'

    $doc.Save()
    $doc.Close($true)
    $doc = $null
    $word.Quit()
    $word = $null

    Write-Output $output
} finally {
    if ($doc) { $doc.Close($false) }
    if ($word) { $word.Quit() }
    if ($doc) { [void][System.Runtime.InteropServices.Marshal]::ReleaseComObject($doc) }
    if ($word) { [void][System.Runtime.InteropServices.Marshal]::ReleaseComObject($word) }
    [GC]::Collect()
    [GC]::WaitForPendingFinalizers()
}
