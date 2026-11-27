import { useLanguage } from '@/i18n';

import { ReportInfoNote, ReportInfoSection } from '../shared';

const howToUseItems = [
    <>
        By default, this page generates a worklog report based on the selected <strong>date range</strong>.
    </>,
    <>
        To generate a report based on <strong>sprints</strong>, click the <i className="fa fa-cogs" /> settings icon to customize the data
        source.
    </>,
    <>
        Use the <i className="fa fa-cogs" /> settings icon to access advanced options including display formatting, additional columns,
        worklog filtering, and JQL data filtering.
    </>,
    <>
        Choose a date or sprint, then click <i className="fa fa-refresh" /> refresh to load the report.
    </>,
    <>
        Manage user lists by clicking the <i className="fa fa-users" /> icon in the toolbar.
    </>,
    <>
        Access <strong>Settings &rarr; User Groups</strong> in the left menu to create and manage user groups for future reports.
    </>,
    'Configure time zone settings for each user and group when adding them. Select matching options in report settings as well.',
];

const whatsNewItems = [
    'Alternate option to view the report based on sprints instead of date range selection.',
    'Option to filter or identify worklogs created after the threshold date.',
    'Ability to generate a report without specifying a user group.',
    'Option to pull all worklogs based on a selected project.',
    'Automatic grouping of users and worklogs by project, epic, or issue type.',
];

function WorklogReportInfo() {
    const { language, t } = useLanguage();
    const localizedHowToUseItems = language === 'es' ? [
        'De forma predeterminada, esta página genera un reporte de trabajo según el intervalo de fechas seleccionado.',
        'Para generar el reporte por sprints, abre la configuración y cambia la fuente de datos.',
        'Usa la configuración para cambiar el formato, las columnas adicionales y los filtros de registros y JQL.',
        'Elige una fecha o un sprint y selecciona Actualizar para cargar el reporte.',
        'Administra las listas de usuarios desde el icono de usuarios de la barra de herramientas.',
        'Ve a Configuración → Grupos de usuarios para crear y administrar grupos para reportes futuros.',
        'Configura la zona horaria de cada usuario y grupo, y selecciona las opciones correspondientes en el reporte.',
    ] : howToUseItems;
    const localizedWhatsNewItems = language === 'es' ? [
        'Opción para consultar el reporte por sprints en lugar de un intervalo de fechas.',
        'Filtro para identificar registros creados después de una fecha límite.',
        'Posibilidad de generar un reporte sin especificar un grupo de usuarios.',
        'Opción para obtener todos los registros de un proyecto seleccionado.',
        'Agrupación automática por proyecto, épica o tipo de incidencia.',
    ] : whatsNewItems;

    return (
        <div className="p-6 space-y-4">
            <ReportInfoSection title={t('common.howToUse')} icon="fa-info-circle" items={localizedHowToUseItems} defaultOpen />
            <ReportInfoSection title={language === 'es' ? 'Novedades' : "What's New"} icon="fa-star" variant="new" items={localizedWhatsNewItems} />
            <ReportInfoNote>{language === 'es' ? 'Los cambios realizados en los grupos o usuarios de esta página son temporales y no se guardarán permanentemente.' : 'Any changes made to groups or users on this page are temporary and will not be saved permanently.'}</ReportInfoNote>
        </div>
    );
}

export default WorklogReportInfo;
