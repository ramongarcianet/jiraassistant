import type { AppLanguage } from '.';

const spanishUiText: Record<string, string> = {
    'Add a Gadget': 'Agregar un gadget',
    'Add Field': 'Agregar campo',
    'Advanced Settings': 'Configuración avanzada',
    'Apply': 'Aplicar',
    'Assignee': 'Responsable',
    'Average time': 'Tiempo promedio',
    'Back': 'Volver',
    'Cancel': 'Cancelar',
    'Category': 'Categoría',
    'Choose icon': 'Elegir icono',
    'Clear': 'Limpiar',
    'Close': 'Cerrar',
    'Column headers': 'Encabezados de columna',
    'Comment': 'Comentario',
    'Continue': 'Continuar',
    'Created': 'Creado',
    'Created date': 'Fecha de creación',
    'Created on': 'Creado el',
    'Data source': 'Fuente de datos',
    'Dates Logged': 'Fechas registradas',
    'Delete': 'Eliminar',
    'Description': 'Descripción',
    'Download Template': 'Descargar plantilla',
    'Draft mode': 'Modo borrador',
    'Edit': 'Editar',
    'Error Details:': 'Detalles del error:',
    'Estimate Type': 'Tipo de estimación',
    'Experimental Notice': 'Aviso experimental',
    'Export': 'Exportar',
    'Export everything': 'Exportar todo',
    'Filters': 'Filtros',
    'General': 'General',
    'Grand Total': 'Total general',
    'Group Name': 'Nombre del grupo',
    'Help': 'Ayuda',
    'Import': 'Importar',
    'Import Status': 'Estado de importación',
    'Import worklogs': 'Importar registros de trabajo',
    'Issue Type': 'Tipo de incidencia',
    'Issues': 'Incidencias',
    'Last modified date': 'Fecha de última modificación',
    'Load by JQL': 'Cargar mediante JQL',
    'Loading dashboard...': 'Cargando panel...',
    'Loading report…': 'Cargando reporte…',
    'Loading...': 'Cargando...',
    'Log Date': 'Fecha del registro',
    'Log Time': 'Hora del registro',
    'Median': 'Mediana',
    'No Data Loaded': 'No hay datos cargados',
    'No data available to display.': 'No hay datos disponibles para mostrar.',
    'No issues loaded': 'No hay incidencias cargadas',
    'No records exist': 'No existen registros',
    'No reports available to import': 'No hay reportes disponibles para importar',
    'Note:': 'Nota:',
    'Open Jira': 'Abrir Jira',
    'Output fields': 'Campos de salida',
    'Page Not Found': 'Página no encontrada',
    'Parent Ticket': 'Ticket principal',
    'Pending Upload': 'Carga pendiente',
    'Period': 'Periodo',
    'Planning': 'Planificación',
    'Priority': 'Prioridad',
    'Projects': 'Proyectos',
    'Refresh': 'Actualizar',
    'Reload from Jira': 'Volver a cargar desde Jira',
    'Reporter': 'Reportado por',
    'Report name': 'Nombre del reporte',
    'Report name (new)': 'Nombre del reporte (nuevo)',
    'Report type': 'Tipo de reporte',
    'Resolution': 'Resolución',
    'Retry': 'Reintentar',
    'Save': 'Guardar',
    'Search': 'Buscar',
    'Select': 'Seleccionar',
    'Settings': 'Configuración',
    'Setup Failed': 'Error de configuración',
    'Status': 'Estado',
    'Summary': 'Resumen',
    'Supported format:': 'Formato compatible:',
    'Threshold date': 'Fecha límite',
    'Threshold days': 'Días límite',
    'Ticket No': 'N.º de ticket',
    'Tickets List': 'Lista de tickets',
    'Time calculation': 'Cálculo del tiempo',
    'Time Spent': 'Tiempo empleado',
    'Timespent': 'Tiempo empleado',
    'Total': 'Total',
    'Total Cost': 'Costo total',
    'Total Hours': 'Horas totales',
    'Total logged': 'Total registrado',
    'Type': 'Tipo',
    'Unassigned': 'Sin asignar',
    'Update': 'Actualizar',
    'Updated': 'Actualizado',
    'Upload CSV': 'Subir CSV',
    'Upload CSV File': 'Subir archivo CSV',
    'Upload worklogs': 'Subir registros de trabajo',
    'Uploaded': 'Subido',
    'User List': 'Lista de usuarios',
    'User Name': 'Nombre del usuario',
    'Visible menus': 'Menús visibles',
    'What\'s New': 'Novedades',
    'You have not yet created or imported any reports.': 'Todavía no has creado ni importado reportes.',
    'You have not yet bookmarked any tickets. Bookmark your frequently used tickets': 'Todavía no has marcado ningún ticket como favorito. Marca los tickets que utilizas con frecuencia.',
    'No open tickets were assigned to you. Enjoy your day!': 'No tienes tickets abiertos asignados. ¡Disfruta tu día!',
    'No worklog pending to be uploaded!': 'No hay registros de trabajo pendientes de subir.',
    'The page you\'re looking for doesn\'t exist or has been moved.': 'La página que buscas no existe o fue trasladada.',
    'Look at console log for more details.': 'Consulta la consola para obtener más detalles.',
    'All the rows loaded and the changes made in the grid will be removed. Do you want to continue?': 'Se quitarán todas las filas cargadas y los cambios realizados en la tabla. ¿Deseas continuar?',
    'Bulk Import Issues': 'Importación masiva de incidencias',
    'Choose fields': 'Elegir campos',
    'Comment (adds a new comment)': 'Comentario (agrega un comentario nuevo)',
    'Confirm import': 'Confirmar importación',
    'Create, update, clone or delete many Jira issues at once using an XLSX file or a JQL query': 'Crea, actualiza, clona o elimina varias incidencias de Jira a la vez mediante un archivo XLSX o una consulta JQL.',
    'Deleted': 'Eliminada',
    'Empty Issue Key: creates an issue.': 'Clave de incidencia vacía: crea una incidencia.',
    'Enter value or null to clear': 'Ingresa un valor o null para borrar',
    'Has errors': 'Tiene errores',
    'Hide Help': 'Ocultar ayuda',
    'How to use the issue importer': 'Cómo usar el importador de incidencias',
    'Imported': 'Importada',
    'Importing': 'Importando',
    'Issue Key': 'Clave de incidencia',

    'JQL query': 'Consulta JQL',
    'Jira imports cannot be undone. Export the grid as XLSX before applying destructive changes.': 'Las importaciones de Jira no se pueden deshacer. Exporta la tabla como XLSX antes de aplicar cambios destructivos.',
    'Load issues': 'Cargar incidencias',
    'Load issues for bulk update': 'Cargar incidencias para actualización masiva',
    'Loading Jira fields exceeded': 'Se agotó el tiempo de espera al cargar los campos de Jira.',
    'No changes': 'Sin cambios',
    'No issues found for the query': 'No se encontraron incidencias para la consulta',
    'No issues found for the query.': 'No se encontraron incidencias para la consulta.',
    'Only XLSX files are supported. Select an Excel workbook and try again.': 'Solo se admiten archivos XLSX. Selecciona un libro de Excel e inténtalo de nuevo.',
    'Only the first issues of the query are loaded': 'Solo se cargaron las primeras incidencias de la consulta',
    'Project': 'Proyecto',
    'Project key': 'Clave del proyecto',
    'Read only field': 'Campo de solo lectura',
    'Reading the file...': 'Leyendo el archivo...',
    'Revalidate': 'Volver a validar',
    'Remove this column': 'Quitar esta columna',
    'Rows': 'Filas',
    'Selected': 'Seleccionadas',
    'Show Help': 'Mostrar ayuda',
    'Target status': 'Estado de destino',
    'The rows are validated against Jira before anything is changed.': 'Las filas se validan con Jira antes de realizar cualquier cambio.',
    'This field is not available in your Jira': 'Este campo no está disponible en Jira',
    'To clone': 'Para clonar',
    'To create': 'Para crear',
    'To delete': 'Para eliminar',
    'To update': 'Para actualizar',
    'Upload XLSX': 'Subir XLSX',
    'Validating': 'Validando',
    'Validating with Jira...': 'Validando con Jira...',
    'With errors': 'Con errores',
    'With warnings': 'Con advertencias',
    'Will create': 'Se creará',
    'Will delete': 'Se eliminará',
    'Will update': 'Se actualizará',
    'Will clone': 'Se clonará',
    'Writing values': 'Escritura de valores',
    'Actions': 'Acciones',
    'Download the XLSX template and add one issue per row, or use Load by JQL to load existing issues.': 'Descarga la plantilla XLSX y agrega una incidencia por fila, o usa Cargar mediante JQL para cargar incidencias existentes.',
    'Upload the XLSX file. The rows are validated against Jira before anything is changed.': 'Sube el archivo XLSX. Las filas se validan con Jira antes de realizar cualquier cambio.',
    'Correct cells marked as invalid and select the rows you want to process.': 'Corrige las celdas marcadas como no válidas y selecciona las filas que quieras procesar.',
    'Review the Import Status column and click Import.': 'Revisa la columna Estado de importación y haz clic en Importar.',
    'Leave a cell empty to keep its current value.': 'Deja una celda vacía para conservar su valor actual.',
    'Type null to clear a value.': 'Escribe null para borrar un valor.',
    'Separate multiple values with semicolons.': 'Separa los valores múltiples con punto y coma.',
    'Use dates such as 2026-11-30 or 2026-11-30 14:30.': 'Usa fechas como 2026-11-30 o 2026-11-30 14:30.',
    'Clone': 'Clonar',
    'Parent': 'Padre',
    'Issue type name': 'Nombre del tipo de incidencia',
    'Email, username or name': 'Correo electrónico, nombre de usuario o nombre',
    'Email; Email': 'Correo electrónico; correo electrónico',
    'label1; label2': 'etiqueta1; etiqueta2',
    'value1; value2': 'valor1; valor2',
    'Value1; Value2': 'Valor1; Valor2',
    'yyyy-mm-dd': 'aaaa-mm-dd',
    'yyyy-mm-dd hh:mm': 'aaaa-mm-dd hh:mm',
    'Parent > Child': 'Padre > Hijo',
    'Sprint name or id': 'Nombre o ID del sprint',
    'Number': 'Número',
    'Value is required': 'El valor es obligatorio',
    'Issue does not exist or you do not have access to it': 'La incidencia no existe o no tienes acceso a ella',
    'This field is not on the edit screen of the issue or is read only': 'Este campo no está en la pantalla de edición de la incidencia o es de solo lectura',
    'This field is not on the create screen. It will be set right after the issue is created.': 'Este campo no está en la pantalla de creación. Se establecerá después de crear la incidencia.',
    'Other values in this row are ignored as the issue will be deleted': 'Se ignoran los demás valores de esta fila porque la incidencia se eliminará',
    'No changes to update': 'No hay cambios que actualizar',
    'Not a valid issue key': 'La clave de incidencia no es válida',
    'Not a valid issue key. Use the format PROJ-123.': 'La clave de incidencia no es válida. Usa el formato PROJ-123.',
    'Project is required when parent is not provided': 'El proyecto es obligatorio si no se indica un padre',
    'An issue cannot be its own parent': 'Una incidencia no puede ser su propio padre',
    'Status cannot be cleared': 'No se puede borrar el estado',
    'Status is changed using workflow transition right after the issue is created': 'El estado se cambia mediante una transición del flujo de trabajo después de crear la incidencia',
    'Comments cannot be removed using import': 'No se pueden eliminar comentarios mediante la importación',
    'Estimates cannot be cleared using import': 'No se pueden borrar estimaciones mediante la importación',
    'Attachments cannot be imported': 'No se pueden importar archivos adjuntos',
    'Issue links cannot be imported': 'No se pueden importar vínculos de incidencias',
    'Use the Parent column of sub-tasks instead': 'Usa la columna Padre de las subtareas',
    'Watchers cannot be imported': 'No se pueden importar observadores',
    'Votes cannot be imported': 'No se pueden importar votos',
    'Use "Bulk import worklog" to import worklogs': 'Usa "Importación masiva de registros de trabajo" para importar registros de trabajo',
    'Use "Original Estimate" and "Remaining Estimate" columns instead': 'Usa las columnas "Estimación original" y "Estimación restante"',
    'Time spent is calculated from worklogs. Use "Bulk import worklog" instead': 'El tiempo empleado se calcula a partir de los registros de trabajo. Usa "Importación masiva de registros de trabajo"',
    'Unable to load the list of fields from Jira. Custom fields will not be recognized.': 'No se pudo cargar la lista de campos de Jira. No se reconocerán los campos personalizados.',
    'Unable to read the file': 'No se pudo leer el archivo',
    'Unexpected error while validating. Check console for details.': 'Ocurrió un error inesperado al validar. Consulta la consola para obtener más detalles.',
    'No field with this name or id exists in Jira': 'No existe en Jira ningún campo con este nombre o ID',
    'Column header is empty': 'El encabezado de la columna está vacío',
    'Duplicate column. Values of the first column are used.': 'Columna duplicada. Se usarán los valores de la primera columna.',
    'The issue importer': 'El importador de incidencias',
    'Issue Key filled: updates the issue.': 'Clave de incidencia completada: actualiza la incidencia.',
    'Download the template to see examples of all the supported scenarios.': 'Descarga la plantilla para ver ejemplos de todos los escenarios compatibles.',
    'Upload an XLSX file to create or update issues, or load existing issues using JQL to change them in bulk.': 'Sube un archivo XLSX para crear o actualizar incidencias, o carga incidencias existentes con JQL para modificarlas en bloque.',
    'Upload an XLSX file to create or update issues, or load existing issues using JQL to change them in bulk. Download the template to see examples of all the supported scenarios.': 'Sube un archivo XLSX para crear o actualizar incidencias, o carga incidencias existentes con JQL para modificarlas en bloque. Descarga la plantilla para ver ejemplos de todos los escenarios compatibles.',
    'Summary, Project, Issue Type and Parent columns are always included': 'Las columnas Resumen, Proyecto, Tipo de incidencia y Padre siempre se incluyen',
    'Load existing issues using JQL to update, clone or delete them together. Choose the fields you would like to change. Current values from Jira are shown in grey and only the cells you fill are updated.': 'Carga incidencias existentes mediante JQL para actualizarlas, clonarlas o eliminarlas en conjunto. Elige los campos que quieres cambiar. Los valores actuales de Jira se muestran en gris y solo se actualizarán las celdas que completes.',
    'project = PROJ AND sprint in openSprints() AND assignee = currentUser()': 'project = PROJ AND sprint in openSprints() AND assignee = currentUser()',
    'Only the first 1000 issues of the query are loaded': 'Solo se cargan las primeras 1000 incidencias de la consulta',
    'Could not be verified before import. Jira validates the value during import.': 'No se pudo verificar antes de importar. Jira validará el valor durante la importación.',
    'Sprint could not be verified. Jira validates it during import.': 'No se pudo verificar el sprint. Jira lo validará durante la importación.',
    'Issues cannot be added to a closed sprint': 'No se pueden agregar incidencias a un sprint cerrado',
    'No time unit specified. Jira uses the default unit configured in time tracking settings.': 'No se especificó una unidad de tiempo. Jira usa la unidad predeterminada en la configuración de seguimiento de tiempo.',
    'Values of this field type are not verified by Jira Assistant. Value is sent to Jira as entered.': 'Jira Assistant no verifica los valores de este tipo de campo. El valor se envía a Jira tal como se ingresó.',
    'Jira rejected the values of the highlighted cells': 'Jira rechazó los valores de las celdas resaltadas',
    'Check the console for details': 'Consulta la consola para obtener más detalles',
    'Issue was already deleted, possibly along with its parent issue': 'La incidencia ya se había eliminado, posiblemente junto con su incidencia principal',
    'Cloning is queued in Jira as it takes longer. Check the issue in Jira after some time.': 'La clonación está en cola en Jira porque tarda más. Comprueba la incidencia en Jira más tarde.',
    'Failed': 'Fallida',
    'Done': 'Hecha',
    'Cloned': 'Clonada',
    'Not a valid URL. Value should start with http:// or https://': 'La URL no es válida. El valor debe comenzar con http:// o https://',
    'Allowed values of this field are not available. Field must be on the screen to set its value.': 'Los valores permitidos de este campo no están disponibles. El campo debe estar en la pantalla para asignarle un valor.',
    'No sprint named': 'No se encontró un sprint llamado',
    'Use the sprint id instead.': 'Usa el ID del sprint.',
    'Invalid estimate. Use the format like "3d 4h 30m" (w = weeks, d = days, h = hours, m = minutes)': 'La estimación no es válida. Usa un formato como "3d 4h 30m" (w = semanas, d = días, h = horas, m = minutos)',
    'Labels cannot contain spaces': 'Las etiquetas no pueden contener espacios',
    'Label is longer than': 'La etiqueta tiene más de',
    'characters': 'caracteres',
    'Not a valid option under': 'No es una opción válida dentro de',
    'Use "Parent > Child" format.': 'Usa el formato "Padre > Hijo".',
    'is not a valid value. Allowed values:': 'no es un valor válido. Valores permitidos:',
    'is not a valid option under': 'no es una opción válida dentro de',
    'Use "Bulk import worklog"': 'Usa "Importación masiva de registros de trabajo"',
    'Original Estimate': 'Estimación original',
    'Remaining Estimate': 'Estimación restante',
    'Add gadgets': 'Agregar gadgets',
    'Dashboard options': 'Opciones del panel',
    'Create dashboard': 'Crear panel',
    'Delete dashboard': 'Eliminar panel',
    'Disable tab view': 'Desactivar vista de pestañas',
    'Show in tabs': 'Mostrar en pestañas',
    'Quick view (active)': 'Vista rápida (activa)',
    'Set as quick view': 'Establecer como vista rápida',
    'Change icon': 'Cambiar icono',
    'Click to rename or change the icon': 'Haz clic para cambiar el nombre o el icono',
    'Dashboards': 'Paneles',
    'You haven\'t added any gadgets to this dashboard. Click on "Add gadgets" button above to start adding a cool one and personalize your experience.': 'Aún no has agregado gadgets a este panel. Haz clic en el botón "Agregar gadgets" de arriba para añadir uno y personalizar tu experiencia.',
    'Add': 'Agregar',
    'Remove': 'Quitar',
    'Report built with the Report Builder. Its parameters can be changed from the gadget.': 'Reporte creado con el Constructor de reportes. Puedes cambiar sus parámetros desde el gadget.',
    '<no details available>': '<sin detalles disponibles>',
    'Custom Report': 'Reporte personalizado',
    'Advanced Report': 'Reporte avanzado',
    'Saved Query': 'Consulta guardada',
    'Unknown Gadget': 'Gadget desconocido',
    'Calendar - Day': 'Calendario - Día',
    'Calendar - Week': 'Calendario - Semana',
    'Calendar - Day List': 'Calendario - Lista diaria',
    'Calendar - Week List': 'Calendario - Lista semanal',
    'Calendar - Month List': 'Calendario - Lista mensual',
    'My Open Tickets': 'Mis incidencias abiertas',
    'Bookmarks': 'Favoritos',
    'Logged Work - [Daywise]': 'Trabajo registrado - [Por día]',
    'Worklog Bar Chart': 'Gráfico de barras de registros de trabajo',
    'Team Daywise Worklog': 'Registros de trabajo diarios del equipo',
    'Worklog - [Pending Upload]': 'Registro de trabajo - [Pendiente de carga]',
    'Logged Work - [Ticketwise]': 'Trabajo registrado - [Por incidencia]',
    'My Reports': 'Mis reportes',
    'Current Day Calendar': 'Calendario del día actual',
    'Current Week Calendar': 'Calendario de la semana actual',
    'Current Day Worklog List': 'Lista de registros de trabajo del día actual',
    'Current Week Worklog List': 'Lista de registros de trabajo de la semana actual',
    'Current Month Worklog List': 'Lista de registros de trabajo del mes actual',
    'Time in Status': 'Tiempo en estado',
    'Workload Heatmap': 'Mapa de carga de trabajo',
    'This gadget contains a list of unresolved issues assigned to you by default. You can further customize the list by configuring the Jira Query Language (JQL) from the Advanced Settings page.': 'Este gadget muestra de forma predeterminada las incidencias sin resolver que tienes asignadas. Puedes personalizar la lista configurando el lenguaje de consulta de Jira (JQL) en la página de Configuración avanzada.',
    'The Bookmarks gadget holds a list of bookmarked issues. You can manage your bookmarks directly from this gadget, and please note that the bookmark list is shared across all dashboards.': 'El gadget Favoritos contiene una lista de incidencias guardadas. Puedes administrar tus favoritos desde este gadget; la lista se comparte en todos los paneles.',
    'This gadget displays a list of your worklogs grouped by date. You have control over the date range, which can be adjusted within the gadget.': 'Este gadget muestra tus registros de trabajo agrupados por fecha. Puedes ajustar el rango de fechas desde el propio gadget.',
    'In this gadget, worklogs added by the current user are represented as a stacked bar chart. You can customize the date range directly within the gadget.': 'Este gadget muestra en un gráfico de barras apiladas los registros de trabajo del usuario actual. Puedes personalizar el rango de fechas desde el gadget.',
    'This gadget presents worklogs for individual users on a daily basis in a table format. You can configure both the user list and date range from within the gadget.': 'Este gadget presenta en una tabla los registros diarios de cada usuario. Puedes configurar la lista de usuarios y el rango de fechas desde el gadget.',
    'Worklogs added by you in Jira Assistant that are awaiting upload to Jira are listed in this gadget. You can review, edit, or choose to upload them to Jira directly from this gadget.': 'Este gadget muestra los registros de trabajo que agregaste en Jira Assistant y están pendientes de cargarse en Jira. Puedes revisarlos, editarlos o cargarlos directamente desde el gadget.',
    'This gadget provides a list of worklogs added by you, grouped by individual issues. You have the flexibility to adjust the date range within the gadget.': 'Este gadget muestra tus registros de trabajo agrupados por incidencia. Puedes ajustar el rango de fechas desde el gadget.',
    'In the My Reports gadget, you will find a list of custom and advanced reports that you have built or imported. You can edit or delete these reports directly from this gadget.': 'El gadget Mis reportes muestra los reportes personalizados y avanzados que hayas creado o importado. Puedes editarlos o eliminarlos desde el gadget.',
    'This gadget displays a calendar for the current date, showing worklogs and meetings for the day.': 'Este gadget muestra el calendario del día actual, incluidos los registros de trabajo y las reuniones.',
    'In this gadget, you can view a calendar for the current week, featuring worklogs and meetings.': 'Este gadget muestra el calendario de la semana actual, incluidos los registros de trabajo y las reuniones.',
    'The Current Day Worklog List gadget provides a list view of your calendar for the current date, including worklogs and meetings.': 'El gadget Lista de registros de trabajo del día actual muestra el calendario de hoy en formato de lista, incluidos los registros de trabajo y las reuniones.',
    'This gadget offers a list view of your calendar for the current week, showing worklogs and meetings.': 'Este gadget muestra el calendario de la semana actual en formato de lista, incluidos los registros de trabajo y las reuniones.',
    'View your calendar as a list for the current month, including worklogs and meetings, in the Current Month Worklog List gadget.': 'El gadget Lista de registros de trabajo del mes actual muestra el calendario de este mes en formato de lista, incluidos los registros de trabajo y las reuniones.',
    'This gadget shows how long issues spend in each status, highlights the status where work gets stuck the most, and reports the lead time and cycle time. You can drill down into the full status history of every issue.': 'Este gadget muestra cuánto tiempo permanecen las incidencias en cada estado, destaca dónde se atasca más el trabajo e informa el tiempo de entrega y el tiempo de ciclo. Puedes consultar el historial completo de estados de cada incidencia.',
    'This gadget shows how much estimated work is planned for each member of your user groups on every day, compared against their daily capacity, so that overloaded people stand out at a glance.': 'Este gadget compara el trabajo estimado de cada integrante de tus grupos de usuarios con su capacidad diaria, para que las sobrecargas se identifiquen de un vistazo.',
    'Gauge': 'Indicador',
    'Line chart': 'Gráfico de líneas',
    'Column chart': 'Gráfico de columnas',
    'Pie chart': 'Gráfico circular',
    'Area chart': 'Gráfico de áreas',
    'Bar chart': 'Gráfico de barras',
    'Timeline': 'Cronología',
    'Poll': 'Encuesta',
    'Analysis': 'Análisis',
    'Trend': 'Tendencia',
    'Goal': 'Objetivo',
    'Checklist': 'Lista de verificación',
    'Tasks': 'Tareas',
    'Calendar': 'Calendario',
    'Time': 'Tiempo',
    'Hourglass': 'Reloj de arena',
    'Work': 'Trabajo',
    'Team': 'Equipo',
    'Layers': 'Capas',
    'Default': 'Predeterminado',
    'Grid': 'Cuadrícula',
    'Tickets': 'Incidencias',
    'Bugs': 'Errores',
    'Code': 'Código',
    'Release': 'Versión',
    'Sprint': 'Sprint',
    'Hot': 'Popular',
    'Trophy': 'Trofeo',
    'Star': 'Estrella',
    'Milestone': 'Hito',
    'Timezone mismatch': 'Diferencia de zona horaria',
    'Your system timezone mismatches with Jira profile timezone. This would cause differences in date or time while worklog is being pulled. Ensure you update your Jira profile to match with your local timezone.': 'La zona horaria de tu sistema no coincide con la de tu perfil de Jira. Esto puede causar diferencias en la fecha u hora al consultar registros de trabajo. Actualiza tu perfil de Jira para que coincida con tu zona horaria local.',
    'Jira Profile Timezone:': 'Zona horaria del perfil de Jira:',
    'Your System Timezone:': 'Zona horaria de tu sistema:',
    'Any worklogs you already added directly from within Jira would continue to remain same and new worklogs would start using new timezone.': 'Los registros de trabajo que ya agregaste directamente desde Jira no cambiarán; los nuevos usarán la nueva zona horaria.',
    'Ok, Do not check again': 'Aceptar, no volver a comprobar',
    'Ok, I will update Jira profile': 'Aceptar, actualizaré el perfil de Jira',
};

const originalText = new WeakMap<Text, string>();
const originalAttributes = new WeakMap<Element, Map<string, string>>();
const translatedAttributes = ['aria-label', 'placeholder', 'title'] as const;

function replaceKeepingWhitespace(value: string, replacement: string): string {
    const leading = value.match(/^\s*/)?.[0] || '';
    const trailing = value.match(/\s*$/)?.[0] || '';
    return `${leading}${replacement}${trailing}`;
}

function getSpanishTranslation(source: string): string | undefined {
    const exact = spanishUiText[source];
    if (exact) {
        return exact;
    }

    let match = source.match(/^"(.+)" is not a valid value\. Allowed values: (.+)$/);
    if (match) {
        return `"${match[1]}" no es un valor válido. Valores permitidos: ${match[2]}`;
    }

    match = source.match(/^"(.+)" is not a valid option under "(.+)"\. Use "Parent > Child" format\.$/);
    if (match) {
        return `"${match[1]}" no es una opción válida dentro de "${match[2]}". Usa el formato "Padre > Hijo".`;
    }

    match = source.match(/^No sprint named "(.+)" found( for project .+)?\. Use the sprint id instead\.$/);
    if (match) {
        const project = match[2] ? match[2].replace(/^ for project /, ' para el proyecto ') : '';
        return `No se encontró el sprint "${match[1]}"${project}. Usa el ID del sprint.`;
    }

    match = source.match(/^(\d+) sprints are named "(.+)"\. Use the sprint id instead\.$/);
    if (match) {
        return `${match[1]} sprints tienen el nombre "${match[2]}". Usa el ID del sprint.`;
    }

    match = source.match(/^Labels cannot contain spaces: (.+)$/);
    if (match) {
        return `Las etiquetas no pueden contener espacios: ${match[1]}`;
    }

    match = source.match(/^Label is longer than (\d+) characters$/);
    if (match) {
        return `La etiqueta tiene más de ${match[1]} caracteres`;
    }

    match = source.match(/^Value is required\. Available types: (.+)$/);
    if (match) {
        return `El valor es obligatorio. Tipos disponibles: ${match[1]}`;
    }

    match = source.match(/^"(.+)" is not available in project (.+)\. Available types: (.+)$/);
    if (match) {
        return `"${match[1]}" no está disponible en el proyecto ${match[2]}. Tipos disponibles: ${match[3]}`;
    }

    match = source.match(/^Duplicate column\. Values of the first "(.+)" column are used\.$/);
    if (match) {
        return `Columna duplicada. Se usarán los valores de la primera columna "${match[1]}".`;
    }

    match = source.match(/^(\d+) users match "(.+)"\. Use email address or username to identify the user\.$/);
    if (match) {
        return `${match[1]} usuarios coinciden con "${match[2]}". Usa el correo electrónico o nombre de usuario para identificar a la persona.`;
    }

    match = source.match(/^No user found for "(.+)"$/);
    if (match) {
        return `No se encontró ningún usuario para "${match[1]}"`;
    }

    match = source.match(/^"(.+)" is matched with "(.+)"$/);
    if (match) {
        return `"${match[1]}" coincide con "${match[2]}"`;
    }

    match = source.match(/^(.+) is an inactive user$/);
    if (match) {
        return `${match[1]} es un usuario inactivo`;
    }

    match = source.match(/^No group found with name "(.+)"$/);
    if (match) {
        return `No se encontró ningún grupo con el nombre "${match[1]}"`;
    }

    match = source.match(/^Status could not be changed to "(.+)" as the workflow does not allow it from the current status$/);
    if (match) {
        return `No se pudo cambiar al estado "${match[1]}" porque el flujo de trabajo no lo permite desde el estado actual`;
    }

    match = source.match(/^Following fields are not available in the screens of the issue and hence not imported: (.+)$/);
    if (match) {
        return `Los siguientes campos no están disponibles en las pantallas de la incidencia y no se importaron: ${match[1]}`;
    }

    match = source.match(/^Comment could not be added: (.+)$/);
    if (match) {
        return `No se pudo agregar el comentario: ${match[1]}`;
    }

    match = source.match(/^Status could not be changed: (.+)$/);
    if (match) {
        return `No se pudo cambiar el estado: ${match[1]}`;
    }

    match = source.match(/^(\d+) sub-task\(s\) of this issue will also be deleted$/);
    if (match) {
        return `También se eliminarán ${match[1]} subtarea(s) de esta incidencia`;
    }

    match = source.match(/^Issue (.+) is created but some fields could not be updated: (.+)$/);
    if (match) {
        return `Se creó la incidencia ${match[1]}, pero no se pudieron actualizar algunos campos: ${match[2]}`;
    }

    match = source.match(/^(\d+) columns displayed in table format with interactive option to sort and group based on columns\.$/);
    if (match) {
        return `${match[1]} columnas mostradas en formato de tabla con opciones para ordenar y agrupar por columna.`;
    }

    match = source.match(/^(\d+) columns displayed in table format \(deprecated, not allowed to add to dashboard\)$/);
    if (match) {
        return `${match[1]} columnas mostradas en formato de tabla (obsoleto; no se puede agregar al panel)`;
    }

    match = source.match(/^GMT ([+-]) (.+) hours$/);
    if (match) {
        return `GMT ${match[1]} ${match[2]} horas`;
    }

    return undefined;
}

function translateTextNode(node: Text, language: AppLanguage) {
    let source = originalText.get(node) || node.data;
    const previousReplacement = getSpanishTranslation(source.trim());
    const translatedSource = previousReplacement ? replaceKeepingWhitespace(source, previousReplacement) : source;
    if (node.data !== source && node.data !== translatedSource) {
        source = node.data;
        originalText.set(node, source);
    } else if (!originalText.has(node)) {
        originalText.set(node, source);
    }

    if (language === 'en') {
        if (node.data !== source) node.data = source;
        return;
    }

    const replacement = getSpanishTranslation(source.trim());
    if (replacement && node.data !== replacement) node.data = replaceKeepingWhitespace(source, replacement);
}

function translateElementAttributes(element: Element, language: AppLanguage) {
    let originals = originalAttributes.get(element);
    if (!originals) {
        originals = new Map();
        originalAttributes.set(element, originals);
    }

    for (const attribute of translatedAttributes) {
        const current = element.getAttribute(attribute);
        if (!current) continue;
        if (!originals.has(attribute)) originals.set(attribute, current);
        let source = originals.get(attribute) || current;
        const translatedSource = getSpanishTranslation(source.trim()) || source;
        if (current !== source && current !== translatedSource) {
            source = current;
            originals.set(attribute, source);
        }
        const next = language === 'es' ? getSpanishTranslation(source.trim()) || source : source;
        if (current !== next) element.setAttribute(attribute, next);
    }
}

export function translateStaticUi(root: Node, language: AppLanguage) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    let node: Node | null = walker.currentNode;

    while (node) {
        if (node instanceof Element) {
            if (node.matches('script, style, code, pre, textarea, [contenteditable="true"], [data-no-auto-translate]')) {
                node = walker.nextSibling();
                continue;
            }
            translateElementAttributes(node, language);
        } else if (node instanceof Text && node.parentElement) {
            translateTextNode(node, language);
        }
        node = walker.nextNode();
    }
}
