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
    "What's New": 'Novedades',
    'You have not yet created or imported any reports.': 'Todavía no has creado ni importado reportes.',
    'You have not yet bookmarked any tickets. Bookmark your frequently used tickets': 'Todavía no has marcado ningún ticket como favorito. Marca los tickets que utilizas con frecuencia.',
    'No open tickets were assigned to you. Enjoy your day!': 'No tienes tickets abiertos asignados. ¡Disfruta tu día!',
    'No worklog pending to be uploaded!': 'No hay registros de trabajo pendientes de subir.',
    'The page you\'re looking for doesn\'t exist or has been moved.': 'La página que buscas no existe o fue trasladada.',
    'Look at console log for more details.': 'Consulta la consola para obtener más detalles.',
};

const originalText = new WeakMap<Text, string>();
const originalAttributes = new WeakMap<Element, Map<string, string>>();
const translatedAttributes = ['aria-label', 'placeholder', 'title'] as const;

function replaceKeepingWhitespace(value: string, replacement: string): string {
    const leading = value.match(/^\s*/)?.[0] || '';
    const trailing = value.match(/\s*$/)?.[0] || '';
    return `${leading}${replacement}${trailing}`;
}

function translateTextNode(node: Text, language: AppLanguage) {
    let source = originalText.get(node) || node.data;
    const previousReplacement = spanishUiText[source.trim()];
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

    const replacement = spanishUiText[source.trim()];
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
        const translatedSource = spanishUiText[source.trim()] || source;
        if (current !== source && current !== translatedSource) {
            source = current;
            originals.set(attribute, source);
        }
        const next = language === 'es' ? spanishUiText[source.trim()] || source : source;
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
