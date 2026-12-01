import { useEffect, type ReactNode } from 'react';

const translations: Record<string, string> = {
    'Report Builder': 'Constructor de reportes',
    'Design reports with tables, charts and sub-reports from Jira issues, sprints, worklogs, files and more. Open one of your reports, create a new one or start from a sample.': 'Diseña reportes con tablas, gráficos y subreportes usando incidencias, sprints, registros de trabajo, archivos y más. Abre uno de tus reportes, crea uno nuevo o comienza con un ejemplo.',
    'Samples work with any Jira. They ask for the projects, sprints, boards or period when they run. A sample is saved as your own report only when you save it.': 'Los ejemplos funcionan con cualquier Jira. Al ejecutarlos solicitan proyectos, sprints, tableros o periodos. Solo se guardan como reportes propios cuando eliges Guardar.',
    'Create new report': 'Crear reporte',
    'My reports': 'Mis reportes',
    'Sample reports': 'Reportes de ejemplo',
    'All reports': 'Todos los reportes',
    'Save as my report': 'Guardar como mi reporte',
    'Loading report…': 'Cargando reporte…',
    'Unsaved changes': 'Cambios sin guardar',
    'You have unsaved changes in this report. Do you want to discard them?': 'Hay cambios sin guardar en este reporte. ¿Deseas descartarlos?',
    'Create a new report': 'Crear un reporte nuevo',
    'View the report': 'Ver el reporte',
    'Edit the report design': 'Editar el diseño del reporte',
    'Save report': 'Guardar reporte',
    'Save as / rename': 'Guardar como / cambiar nombre',
    'Delete report': 'Eliminar reporte',
    'All report builder reports': 'Todos los reportes del constructor',
    'Select a report to edit': 'Selecciona un reporte para editar',
    'Report saved successfully': 'Reporte guardado correctamente',
    'Report deleted successfully': 'Reporte eliminado correctamente',
    'Unable to save the report': 'No se pudo guardar el reporte',
    'Save failed': 'Error al guardar',
    'Save Report As': 'Guardar reporte como',
    'Report Name': 'Nombre del reporte',
    'Enter report name': 'Ingresa el nombre del reporte',
    'Save as new report': 'Guardar como reporte nuevo',
    'Save': 'Guardar',
    'Cancel': 'Cancelar',
    'Delete': 'Eliminar',
    'Edit': 'Editar',
    'Add': 'Agregar',
    'Remove': 'Quitar',
    'Duplicate': 'Duplicar',
    'Configure…': 'Configurar…',
    'Parameters': 'Parámetros',
    'Print': 'Imprimir',
    'Export PDF': 'Exportar PDF',
    'PDF': 'PDF',
    'Reload': 'Recargar',
    'Toolbox': 'Herramientas',
    'Design Area': 'Área de diseño',
    'Properties': 'Propiedades',
    'Styles': 'Estilos',
    'Console': 'Consola',
    'Datasources': 'Fuentes de datos',
    'Datasource': 'Fuente de datos',
    'Datasource Explorer': 'Explorador de fuentes de datos',
    'Add datasource': 'Agregar fuente de datos',
    'Remove datasource': 'Eliminar fuente de datos',
    'Duplicate datasource': 'Duplicar fuente de datos',
    'Create a derived datasource from this one': 'Crear una fuente derivada de esta',
    'Datasource name': 'Nombre de la fuente de datos',
    'Datasource not found': 'No se encontró la fuente de datos',
    'Datasource not found.': 'No se encontró la fuente de datos.',
    'Add parameter': 'Agregar parámetro',
    'Parameter not found.': 'No se encontró el parámetro.',
    'Variables': 'Variables',
    'Add variable': 'Agregar variable',
    'Remove variable': 'Eliminar variable',
    'Global Fields': 'Campos globales',
    'Global Styles': 'Estilos globales',
    'Report Settings': 'Configuración del reporte',
    'Report title': 'Título del reporte',
    'Metadata': 'Metadatos',
    'Title': 'Título',
    'Subtitle': 'Subtítulo',
    'Description': 'Descripción',
    'Name': 'Nombre',
    'Name (identifier)': 'Nombre (identificador)',
    'Type': 'Tipo',
    'Value': 'Valor',
    'Label': 'Etiqueta',
    'Default Value': 'Valor predeterminado',
    'Default text': 'Texto predeterminado',
    'Placeholder': 'Marcador de posición',
    'Mandatory': 'Obligatorio',
    'Read Only': 'Solo lectura',
    'Hidden': 'Oculto',
    'Visible': 'Visible',
    'Allow Multiple': 'Permitir varios',
    'Searchable': 'Permitir búsqueda',
    'Text': 'Texto',
    'Number': 'Número',
    'Numeric': 'Numérico',
    'Checkbox': 'Casilla',
    'Dropdown': 'Lista desplegable',
    'Multi-select': 'Selección múltiple',
    'Radio Button': 'Botón de opción',
    'Date Range': 'Rango de fechas',
    'File': 'Archivo',
    'Table': 'Tabla',
    'Chart title': 'Título del gráfico',
    'Bar Chart': 'Gráfico de barras',
    'Horizontal Bar': 'Barras horizontales',
    'Line Chart': 'Gráfico de líneas',
    'Area Chart': 'Gráfico de área',
    'Pie Chart': 'Gráfico circular',
    'Donut Chart': 'Gráfico de dona',
    'Radar Chart': 'Gráfico radial',
    'Scatter Plot': 'Gráfico de dispersión',
    'Bubble Chart': 'Gráfico de burbujas',
    'Polar Area Chart': 'Gráfico de área polar',
    'Columns': 'Columnas',
    'Add column': 'Agregar columna',
    'Remove column': 'Eliminar columna',
    'Add all fields': 'Agregar todos los campos',
    'Column name': 'Nombre de columna',
    'Column field': 'Campo de columna',
    'Rows': 'Filas',
    'Add row': 'Agregar fila',
    'Remove row': 'Eliminar fila',
    'Headers': 'Encabezados',
    'Header': 'Encabezado',
    'Footer text': 'Texto del pie',
    'Format': 'Formato',
    'Expression': 'Expresión',
    'Result': 'Resultado',
    'Functions': 'Funciones',
    'Search functions': 'Buscar funciones',
    'Examples': 'Ejemplos',
    'Fields': 'Campos',
    'Field': 'Campo',
    'Add field': 'Agregar campo',
    'No fields available.': 'No hay campos disponibles.',
    'No fields known yet.': 'Aún no se conocen campos.',
    'Filter': 'Filtrar',
    'Filter rows': 'Filtrar filas',
    'Sort': 'Ordenar',
    'Sort by': 'Ordenar por',
    'Ascending': 'Ascendente',
    'Descending': 'Descendente',
    'Group by': 'Agrupar por',
    'Group & aggregate': 'Agrupar y agregar',
    'Aggregates': 'Agregaciones',
    'Aggregation': 'Agregación',
    'Sum': 'Suma',
    'Count': 'Conteo',
    'Count distinct': 'Conteo distinto',
    'Average': 'Promedio',
    'Minimum': 'Mínimo',
    'Maximum': 'Máximo',
    'Median': 'Mediana',
    'First': 'Primero',
    'Last': 'Último',
    'None': 'Ninguno',
    'Default': 'Predeterminado',
    'Custom': 'Personalizado',
    'Source datasource': 'Fuente de datos de origen',
    'Choose datasource': 'Seleccionar fuente de datos',
    'Select datasource': 'Seleccionar fuente de datos',
    'Load fields': 'Cargar campos',
    'Reading schema…': 'Leyendo estructura…',
    'Reading file…': 'Leyendo archivo…',
    'No problems found in the report.': 'No se encontraron problemas en el reporte.',
    'Drag components from the Toolbox to start building your report.': 'Arrastra componentes desde Herramientas para comenzar a construir el reporte.',
    'Drop components here': 'Suelta los componentes aquí',
    'Drop here': 'Suelta aquí',
    'Empty state': 'Estado vacío',
    'Empty message': 'Mensaje cuando no hay datos',
    'No items to display.': 'No hay elementos para mostrar.',
    'Layout': 'Diseño',
    'Grid': 'Cuadrícula',
    'Canvas': 'Lienzo',
    'Width': 'Ancho',
    'Height': 'Alto',
    'Background': 'Fondo',
    'Background color': 'Color de fondo',
    'Text color': 'Color del texto',
    'Font family': 'Familia tipográfica',
    'Font size (px)': 'Tamaño de fuente (px)',
    'Font weight': 'Grosor de fuente',
    'Bold': 'Negrita',
    'Italic': 'Cursiva',
    'Border': 'Borde',
    'Border Color': 'Color del borde',
    'Border Width': 'Ancho del borde',
    'Alignment': 'Alineación',
    'Align left': 'Alinear a la izquierda',
    'Align center horizontally': 'Centrar horizontalmente',
    'Align right': 'Alinear a la derecha',
    'Top': 'Arriba',
    'Bottom': 'Abajo',
    'Left': 'Izquierda',
    'Right': 'Derecha',
    'Page Setup': 'Configuración de página',
    'Page Size': 'Tamaño de página',
    'Page orientation': 'Orientación de página',
    'Portrait': 'Vertical',
    'Landscape': 'Horizontal',
    'Undo (Ctrl+Z)': 'Deshacer (Ctrl+Z)',
    'Redo (Ctrl+Y)': 'Rehacer (Ctrl+Y)',
    'Move up': 'Mover arriba',
    'Move down': 'Mover abajo',
    'Search components...': 'Buscar componentes...',
    'Search templates...': 'Buscar plantillas...',
    'Save as Template': 'Guardar como plantilla',
    'Load from Template': 'Cargar desde plantilla',
    'Delete template': 'Eliminar plantilla',
    'Sub-report': 'Subreporte',
    'New sub-report': 'Nuevo subreporte',
    'Edit sub-report': 'Editar subreporte',
    'Loading sub-report…': 'Cargando subreporte…',
    'JQL query': 'Consulta JQL',
    'Maximum issues': 'Máximo de incidencias',
    'All': 'Todos',
    'From': 'Desde',
    'To': 'Hasta',
    'Me': 'Yo',
    'User groups': 'Grupos de usuarios',
    'Everyone': 'Todos los usuarios',
    'Parameter': 'Parámetro',
    'Worklogs of': 'Registros de trabajo de',
    'Users expression': 'Expresión de usuarios',
    'Additional JQL filter (optional)': 'Filtro JQL adicional (opcional)',
    'Issue fields to include on each worklog row (optional)': 'Campos de la incidencia que se incluirán en cada registro de trabajo (opcional)',
    'Choose user groups': 'Selecciona grupos de usuarios',
    'Loading user groups…': 'Cargando grupos de usuarios…',
    'Apply': 'Aplicar',
    'Create': 'Crear',
    'Update': 'Actualizar',
    'Settings': 'Configuración',
    'Preview Report': 'Vista previa del reporte',
    'Back to Design': 'Volver al diseño',
    'Close Preview': 'Cerrar vista previa',
    'Preview': 'Vista previa',
    'Undo': 'Deshacer',
    'Redo': 'Rehacer',
    'Save Template': 'Guardar plantilla',
    'Templates': 'Plantillas',
    'No templates match your search.': 'Ninguna plantilla coincide con la búsqueda.',
    'Add Datasource': 'Agregar fuente de datos',
    'Pick a Type': 'Selecciona un tipo',
    'From parent report': 'Del reporte padre',
    'This report': 'Este reporte',
    'Supplied by the parent report': 'Proporcionado por el reporte padre',
    'Values you can use': 'Valores disponibles',
    'Operators': 'Operadores',
    'Parameter types': 'Tipos de parámetros',
    'Returns': 'Devuelve',
    'Takes no parameters.': 'No recibe parámetros.',
    'Loads data, so it can take a moment to give its result.': 'Carga datos, por lo que puede tardar un momento en mostrar el resultado.',
    'Every function you can use in an expression. Open a function to see its parameters and examples, or use the book button inside any expression field to insert one where you are typing.':
        'Todas las funciones disponibles en una expresión. Abre una función para ver sus parámetros y ejemplos, o usa el botón del libro dentro del campo de expresión para insertarla.',
    'Add computed columns': 'Agregar columnas calculadas',
    'Select / rename fields': 'Seleccionar / renombrar campos',
    'Join datasource': 'Unir fuente de datos',
    'Append datasources': 'Anexar fuentes de datos',
    'Flatten nested list': 'Expandir lista anidada',
    'Remove duplicates': 'Eliminar duplicados',
    'Top N / paging': 'Primeros N / paginación',
    'Running totals & ranking': 'Totales acumulados y clasificación',
    'Concatenate': 'Concatenar',
    'Row number': 'Número de fila',
    'Rank': 'Clasificación',
    'Dense rank': 'Clasificación densa',
    'Running sum': 'Suma acumulada',
    'Running count': 'Conteo acumulado',
    'Running average': 'Promedio acumulado',
    'Percent of total': 'Porcentaje del total',
    'Previous row value': 'Valor de la fila anterior',
    'Next row value': 'Valor de la fila siguiente',
    'Data binding': 'Vinculación de datos',
    'Dataset expression': 'Expresión del conjunto de datos',
    'Sort direction': 'Dirección de ordenamiento',
    'Direction': 'Dirección',
    'Grid columns': 'Columnas de la cuadrícula',
    'Gap (px)': 'Espacio (px)',
    'Separator': 'Separador',
    'Offset': 'Desplazamiento',
    'Limit': 'Límite',
    'Wrap when overflowing': 'Ajustar al desbordar',
    'Alternate row background': 'Alternar fondo de filas',
    'Hide entire repeater when empty': 'Ocultar todo el repetidor cuando esté vacío',
    'Typography': 'Tipografía',
    'Content': 'Contenido',
    'Visibility': 'Visibilidad',
    'Style': 'Estilo',
    'Styling': 'Estilo',
    'Jira issues (JQL)': 'Incidencias de Jira (JQL)',
    'Sprint issues': 'Incidencias del sprint',
    'Agile boards': 'Tableros ágiles',
    'Select agile boards': 'Selecciona tableros ágiles',
    'Select an agile board': 'Selecciona un tablero ágil',
    'Choose boards now': 'Elegir tableros ahora',
    'Choose sprints now': 'Elegir sprints ahora',
    'Use a parameter': 'Usar un parámetro',
    'Boards expression': 'Expresión de tableros',
    'Sprints expression': 'Expresión de sprints',
    'Sprint states': 'Estados del sprint',
    'Active': 'Activo',
    'Closed': 'Cerrado',
    'Future': 'Futuro',
    'Only the latest sprints of each board': 'Solo los sprints más recientes de cada tablero',
    'Sprints of the boards': 'Sprints de los tableros',
    'Choose at least one field.': 'Selecciona al menos un campo.',
    'Enter the JQL query.': 'Ingresa la consulta JQL.',
    'Enter a whole number of issues, or leave it empty.': 'Ingresa un número entero de incidencias o deja el campo vacío.',
    'Leave empty to load every matching issue.': 'Déjalo vacío para cargar todas las incidencias coincidentes.',
    'Choose at least one board.': 'Selecciona al menos un tablero.',
    'Choose at least one sprint state.': 'Selecciona al menos un estado del sprint.',
    'Choose the boards and sprints.': 'Selecciona los tableros y sprints.',
    'Leave empty to include every sprint.': 'Déjalo vacío para incluir todos los sprints.',
    'Choose the Jira fields to include': 'Selecciona los campos de Jira que se incluirán',
    'Jira fields': 'Campos de Jira',
    'Each field is available in the report as Field.<name>. Rename fields to make expressions easier to read.':
        'Cada campo está disponible en el reporte como Field.<nombre>. Renombra los campos para facilitar la lectura de las expresiones.',
    'Used in expressions as Datasources.Name. Letters, digits and underscores only.':
        'Se usa en expresiones como Datasources.Nombre. Solo se permiten letras, dígitos y guiones bajos.',
    'Start from an empty report and design it yourself': 'Comienza con un reporte vacío y diséñalo',
    'Search my reports': 'Buscar en mis reportes',
    'You have not saved any report yet. Create a new report or start from one of the sample reports below.':
        'Aún no has guardado ningún reporte. Crea uno nuevo o comienza con uno de los reportes de ejemplo.',
    'Sample categories': 'Categorías de ejemplos',
    'Error': 'Error',
    'Warning': 'Advertencia',
    'Copied': 'Copiado',
    'Copy this example': 'Copiar este ejemplo',
    'Function category': 'Categoría de función',
    'Function reference: every function you can use, with its parameters': 'Referencia de funciones: todas las funciones disponibles y sus parámetros',
    'Conditional formatting': 'Formato condicional',
    'Add formatting rule': 'Agregar regla de formato',
    'Component Variables': 'Variables del componente',
    'Visible (expression)': 'Visible (expresión)',
    'Hidden (advanced, overrides visible when truthy)': 'Oculto (avanzado; prevalece sobre visible cuando es verdadero)',
    'Series': 'Series',
    'Add series': 'Agregar serie',
    'Axes': 'Ejes',
    'Show legend': 'Mostrar leyenda',
    'Legend Position': 'Posición de la leyenda',
    'Begin at zero': 'Comenzar en cero',
    'Show grid lines': 'Mostrar líneas de cuadrícula',
    'Show data points': 'Mostrar puntos de datos',
    'Enable tooltip on hover': 'Mostrar información al pasar el cursor',
    'Interaction Mode': 'Modo de interacción',
    'Animate on render': 'Animar al mostrar',
    'Image': 'Imagen',
    'Horizontal Line': 'Línea horizontal',
    'Tab Component': 'Componente de pestañas',
    'Columns Layout': 'Diseño en columnas',
    'Repeater': 'Repetidor',
    'Stacked Bar': 'Barras apiladas',
    'Polar Area': 'Área polar',
    'Insert parameter values with {{ expression }}, e.g. project in ({{ Parameters.projects }}). Text values are quoted for you.':
        'Inserta valores de parámetros con {{ expresión }}, por ejemplo project in ({{ Parameters.projects }}). Los valores de texto se colocan entre comillas automáticamente.',
    'Returns boards or board ids, e.g. Parameters.boards.': 'Devuelve tableros o identificadores de tablero, por ejemplo Parameters.boards.',
    'Returns sprints, sprint ids or the value of a Sprints parameter, e.g. Parameters.sprints.':
        'Devuelve sprints, identificadores de sprint o el valor de un parámetro Sprints, por ejemplo Parameters.sprints.',
    'Choose a range of recent sprints or pick specific sprints. A range such as the last 3 sprints moves forward automatically.':
        'Selecciona un rango de sprints recientes o sprints específicos. Un rango como los últimos 3 sprints avanza automáticamente.',
    'Select one or more agile boards above.': 'Selecciona uno o más tableros ágiles arriba.',
    'How the boards are chosen': 'Cómo se seleccionan los tableros',
    'How the sprints are chosen': 'Cómo se seleccionan los sprints',
    'Enter the expression returning the boards.': 'Ingresa la expresión que devuelve los tableros.',
    'Enter the expression returning the sprints.': 'Ingresa la expresión que devuelve los sprints.',
    'Enter the expression of the start date.': 'Ingresa la expresión de la fecha inicial.',
    'Enter the expression of the end date.': 'Ingresa la expresión de la fecha final.',
    'Enter the expression returning the users.': 'Ingresa la expresión que devuelve los usuarios.',
    'Another datasource already uses this name.': 'Otra fuente de datos ya usa este nombre.',
    'Enter a name using letters, digits and underscores, starting with a letter.':
        'Ingresa un nombre que comience con una letra y use solo letras, dígitos y guiones bajos.',
    'Every {{ must be closed with }}.': 'Cada {{ debe cerrarse con }}.',
    'A {{ }} placeholder is empty.': 'Hay un marcador {{ }} vacío.',
    'Date format': 'Formato de fecha',
    'Time format': 'Formato de hora',
    'Working days': 'Días laborables',
    'Max hours per day': 'Máximo de horas por día',
    'Account id': 'Id. de cuenta',
    'Email': 'Correo electrónico',
    'User': 'Usuario',
    'Display name of the signed-in user': 'Nombre visible del usuario conectado',
    'Jira account id (or user name on Jira Server)': 'Id. de cuenta de Jira (o nombre de usuario en Jira Server)',
    'Email address of the signed-in user': 'Correo electrónico del usuario conectado',
    'Jira user object of the signed-in user': 'Objeto de usuario de Jira del usuario conectado',
    'Root URL of the connected Jira': 'URL raíz del Jira conectado',
    'Your preferred date format': 'Tu formato de fecha preferido',
    'Your preferred time format': 'Tu formato de hora preferido',
    'Your working week days (0 = Sunday)': 'Tus días laborables de la semana (0 = domingo)',
    'Maximum hours you log per day': 'Máximo de horas que registras por día',
    'Jira issues': 'Incidencias de Jira',
    'Worklogs': 'Registros de trabajo',
    'Sprints of agile boards with their dates and state.': 'Sprints de tableros ágiles con sus fechas y estado.',
    'Worklogs of a date range for you, your user groups or chosen users, one row per worklog.':
        'Registros de trabajo de un rango de fechas para ti, tus grupos o los usuarios seleccionados; una fila por registro.',
    'Call any Jira REST API path (e.g. /rest/api/3/project) with your current Jira sign-in.':
        'Consulta cualquier ruta de la API REST de Jira (por ejemplo, /rest/api/3/project) usando tu sesión actual.',
    'Expression returning a list of rows': 'Expresión que devuelve una lista de filas',
    'A list of values becomes rows with a single "value" field.': 'Una lista de valores se convierte en filas con un único campo "value".',
    'Build rows from an expression over parameters and other datasources.': 'Crea filas mediante una expresión basada en parámetros y otras fuentes de datos.',
    'Table / sheet': 'Tabla / hoja',
    'Or paste CSV / JSON': 'O pega CSV / JSON',
    'Use pasted data': 'Usar datos pegados',
    'Method': 'Método',
    'Query parameters': 'Parámetros de consulta',
    'Query parameter': 'Parámetro de consulta',
    'Body': 'Cuerpo',
    'Rows are at path (optional)': 'Las filas están en la ruta (opcional)',
    'Use {{ expression }} anywhere to insert parameter values, e.g. {{ Parameters.project }}.':
        'Usa {{ expresión }} en cualquier lugar para insertar parámetros, por ejemplo {{ Parameters.project }}.',
    'Type rows in by hand: lookup tables, targets, labels and other fixed values.':
        'Ingresa filas manualmente: tablas de consulta, objetivos, etiquetas y otros valores fijos.',
    'Sprints & agile': 'Sprints y agilidad',
    'Issue tracking': 'Seguimiento de incidencias',
    'Time tracking': 'Registro de tiempo',
    'Releases & epics': 'Versiones y épicas',
    'Progress of parent issues': 'Progreso de incidencias padre',
    'For each epic or parent issue of the chosen projects: how many child issues and story points are done.': 'Para cada épica o incidencia padre de los proyectos seleccionados: cuántas incidencias hijas y puntos de historia están terminados.',
    'Percent of children done': 'Porcentaje de incidencias hijas terminadas',
    'Parent': 'Padre',
    'Summary': 'Resumen',
    'Status': 'Estado',
    'Children': 'Hijas',
    'Done': 'Terminadas',
    'Points': 'Puntos',
    'Done points': 'Puntos terminados',
    'Done %': '% terminado',
    'Comments': 'Comentarios',
    'Projects': 'Proyectos',
    'Sprints': 'Sprints',
    'Boards': 'Tableros',
    'Period': 'Periodo',
    'The open issues of the chosen projects counted by assignee, with a sub-report under each person that lists their issues.': 'Las incidencias abiertas de los proyectos seleccionados, contadas por responsable, con un subreporte por persona que enumera sus incidencias.',
    'The recent, active and upcoming sprints of the chosen boards with their dates and length in days.': 'Los sprints recientes, activos y próximos de los tableros seleccionados, con sus fechas y duración en días.',
    'Open bugs of the chosen projects by priority and component, with the high priority bugs listed first.': 'Errores abiertos de los proyectos seleccionados por prioridad y componente, mostrando primero los de prioridad alta.',
    'Open issues and bugs of each component of the chosen projects, with their average age and the share of unassigned work.': 'Incidencias y errores abiertos de cada componente, con su antigüedad promedio y la proporción de trabajo sin asignar.',
    'Issues created and resolved in each of the last weeks in the chosen projects, and how the open backlog grows or shrinks.': 'Incidencias creadas y resueltas durante las últimas semanas, y cómo aumenta o disminuye el trabajo pendiente.',
    'Open issues of the chosen projects that are overdue or due in the next days, grouped by assignee.': 'Incidencias abiertas vencidas o próximas a vencer, agrupadas por responsable.',
    'Where the hours of the chosen user groups went in the period (this month by default), split by project and issue type.': 'Distribución de las horas de los grupos seleccionados durante el periodo, separadas por proyecto y tipo de incidencia.',
    'Original estimate compared with the time logged on the issues resolved recently in the chosen projects, per assignee and per issue.': 'Estimación original comparada con el tiempo registrado en incidencias resueltas recientemente, por responsable e incidencia.',
    'How long the open issues of the chosen projects have been waiting, bucketed by age, with the 25 oldest issues.': 'Tiempo que llevan esperando las incidencias abiertas, agrupadas por antigüedad, mostrando las 25 más antiguas.',
    'How often each label was used on the issues created recently in the chosen projects, and how many of them are still open.': 'Frecuencia de uso de cada etiqueta en incidencias creadas recientemente y cuántas siguen abiertas.',
    'The open issues assigned to you, with the days of work left at your daily hours and the issues waiting too long highlighted.': 'Tus incidencias abiertas, con los días de trabajo restantes y las que llevan demasiado tiempo esperando resaltadas.',
    'The time you logged each day of the chosen period (this week by default), with every worklog grouped by day.': 'El tiempo registrado cada día del periodo seleccionado, con los registros de trabajo agrupados por día.',
    'Every open issue of the chosen projects counted by project and status, with the full list grouped the same way.': 'Todas las incidencias abiertas, contadas y agrupadas por proyecto y estado.',
    'Progress of every unreleased version of the chosen projects: issues to do, in progress and done, with the release date.': 'Progreso de cada versión no publicada: incidencias pendientes, en curso y terminadas, con su fecha de publicación.',
    'Issues of the chosen sprints that are not done yet, oldest first, with the story points and hours still remaining.': 'Incidencias no terminadas de los sprints seleccionados, primero las más antiguas, con puntos e incidencias restantes.',
    'How the chosen sprints split between stories, bugs and other issue types, and how much of each type is done.': 'Distribución de historias, errores y otros tipos en los sprints seleccionados, y cuánto se ha terminado de cada tipo.',
    'Issues and story points of the chosen sprints by status, with the issue list grouped by status.': 'Incidencias y puntos de historia de los sprints seleccionados por estado, con la lista agrupada por estado.',
    'Issues, story points, logged and remaining hours of each assignee in the chosen sprints, highlighting the busiest people.': 'Incidencias, puntos, horas registradas y restantes por responsable en los sprints seleccionados.',
    'The issues of the chosen projects counted by status. Click a status to list only its issues, and click it again to list them all.': 'Incidencias contadas por estado. Pulsa un estado para ver solo sus incidencias y vuelve a pulsarlo para verlas todas.',
    'Hours logged by every member of the chosen user groups on each day of the period, with daily totals per person.': 'Horas registradas por cada miembro de los grupos seleccionados en cada día del periodo, con totales diarios por persona.',
    'Open issues of the chosen projects that nobody is working on, most important and oldest first.': 'Incidencias abiertas sin responsable, mostrando primero las más importantes y antiguas.',
    'What you worked on each day of the last seven days, with your worklog comments. Handy for stand-ups and status mails.': 'Trabajo realizado cada día durante los últimos siete días, con los comentarios de tus registros de trabajo.',
};

const sampleTitles: Record<string, string> = {
    'Open issues of one assignee': 'Incidencias abiertas de un responsable',
    'Sprint calendar of boards': 'Calendario de sprints por tablero',
    'Open bugs by priority': 'Errores abiertos por prioridad',
    'Component health': 'Estado de los componentes',
    'Created vs resolved per week': 'Creadas frente a resueltas por semana',
    'Overdue and due soon': 'Vencidas y próximas a vencer',
    'Effort by project and issue type': 'Esfuerzo por proyecto y tipo de incidencia',
    'Estimate vs actual': 'Estimado frente a real',
    'Open issue aging': 'Antigüedad de incidencias abiertas',
    'Label usage': 'Uso de etiquetas',
    'My open work': 'Mi trabajo abierto',
    'My timesheet': 'Mi hoja de tiempo',
    'Open issues by project and status': 'Incidencias abiertas por proyecto y estado',
    'Unreleased version scope': 'Alcance de versiones no publicadas',
    'Unfinished sprint work': 'Trabajo pendiente del sprint',
    'Sprint issue type mix': 'Distribución de tipos de incidencia del sprint',
    'Sprint status summary': 'Resumen del sprint por estado',
    'Sprint workload by assignee': 'Carga del sprint por responsable',
    'Issues by status with drill-down': 'Incidencias por estado con desglose',
    'Team timesheet': 'Hoja de tiempo del equipo',
    'Unassigned backlog': 'Trabajo pendiente sin asignar',
    'My work diary': 'Mi diario de trabajo',
};

Object.assign(translations, sampleTitles);

function translateDynamic(value: string): string {
    const exact = translations[value];
    if (exact) return exact;

    let match = value.match(/^"(.+)" is a sample report\.$/);
    if (match) return `“${translations[match[1]] || match[1]}” es un reporte de ejemplo.`;
    match = value.match(/^Depends on "(.+)" which could not be loaded\.$/);
    if (match) return `Depende de “${match[1]}”, que no pudo cargarse.`;
    match = value.match(/^(\d+) datasource(s?)$/);
    if (match) return `${match[1]} fuente${match[1] === '1' ? '' : 's'} de datos`;
    match = value.match(/^(\d+) component(s?)$/);
    if (match) return `${match[1]} componente${match[1] === '1' ? '' : 's'}`;
    match = value.match(/^(\d+) parameter(s?)$/);
    if (match) return `${match[1]} parámetro${match[1] === '1' ? '' : 's'}`;
    match = value.match(/^From sample "(.+)"$/);
    if (match) return `Desde el ejemplo “${translations[match[1]] || match[1]}”`;
    match = value.match(/^No "(.+)" field$/);
    if (match) return `No existe el campo “${match[1]}”`;
    match = value.match(/^(\d+) users$/);
    if (match) return `${match[1]} usuarios`;
    match = value.match(/^(\d+) rows$/);
    if (match) return `${match[1]} filas`;
    match = value.match(/^(\d+) functions$/);
    if (match) return `${match[1]} funciones`;
    if (value === '1 function') return '1 función';
    match = value.match(/^All categories \((\d+)\)$/);
    if (match) return `Todas las categorías (${match[1]})`;
    match = value.match(/^Add (.+)$/);
    if (match) return `Agregar ${translations[match[1]] || match[1]}`;
    match = value.match(/^Configure (.+)$/);
    if (match) return `Configurar ${translations[match[1]] || match[1]}`;
    match = value.match(/^No reports match "(.+)"\.$/);
    if (match) return `Ningún reporte coincide con “${match[1]}”.`;
    match = value.match(/^Your Jira has no "(.+)" field, so its values stay empty in this report\.$/);
    if (match) return `Tu Jira no tiene el campo “${match[1]}”, por lo que sus valores quedarán vacíos en este reporte.`;
    match = value.match(/^Invalid expression: (.+)$/);
    if (match) return `Expresión no válida: ${match[1]}`;
    match = value.match(/^Name of (.+) in the report$/);
    if (match) return `Nombre de ${match[1]} en el reporte`;
    match = value.match(/^Remove (.+)$/);
    if (match) return `Quitar ${translations[match[1]] || match[1]}`;
    match = value.match(/^Duplicate (.+)$/);
    if (match) return `Duplicar ${translations[match[1]] || match[1]}`;
    match = value.match(/^Derive from (.+)$/);
    if (match) return `Crear derivada desde ${match[1]}`;
    match = value.match(/^Move (.+) up$/);
    if (match) return `Mover ${match[1]} arriba`;
    match = value.match(/^Move (.+) down$/);
    if (match) return `Mover ${match[1]} abajo`;
    match = value.match(/^Delete (.+)$/);
    if (match) return `Eliminar ${translations[match[1]] || match[1]}`;
    return value;
}

function translateTextNode(node: Text): void {
    const original = node.nodeValue || '';
    const trimmed = original.trim();
    if (!trimmed) return;
    const translated = translateDynamic(trimmed);
    if (translated === trimmed) return;
    const start = original.slice(0, original.indexOf(trimmed));
    const end = original.slice(original.indexOf(trimmed) + trimmed.length);
    node.nodeValue = `${start}${translated}${end}`;
}

function translateElement(element: Element): void {
    for (const attribute of ['title', 'placeholder', 'aria-label']) {
        const value = element.getAttribute(attribute);
        if (!value) continue;
        const translated = translateDynamic(value);
        if (translated !== value) element.setAttribute(attribute, translated);
    }
    element.childNodes.forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) translateTextNode(node as Text);
    });
}

function translateTree(root: ParentNode): void {
    if (root instanceof Element) translateElement(root);
    root.querySelectorAll('*').forEach(translateElement);
}

export default function SpanishReportBuilderScope({ children }: { children: ReactNode }) {
    useEffect(() => {
        translateTree(document.body);
        const observer = new MutationObserver((mutations) => {
            for (const mutation of mutations) {
                if (mutation.type === 'characterData') translateTextNode(mutation.target as Text);
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === Node.TEXT_NODE) translateTextNode(node as Text);
                    else if (node instanceof Element) translateTree(node);
                });
                if (mutation.type === 'attributes' && mutation.target instanceof Element) translateElement(mutation.target);
            }
        });
        observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['title', 'placeholder', 'aria-label'] });
        return () => observer.disconnect();
    }, []);

    return children;
}
