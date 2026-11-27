import type { ReactNode } from 'react';

import { useLanguage } from '@/i18n';

import { ReportInfoNote, ReportInfoSection } from '../shared';

interface TimeInStatusInfoProps {
    note?: ReactNode;
    noteTitle?: string;
}

const howToUseItems = [
    <>
        Click the <i className="fa fa-cogs" /> settings icon to choose the issues using a <strong>custom JQL</strong> or the members of
        your <strong>user groups</strong>.
    </>,
    <>
        Choose the <strong>period</strong> from the date range in the toolbar. Issues that were open at any time within it are included.
    </>,
    <>
        The <strong>Bottlenecks</strong> view lists the average, median and maximum time spent in each status. Click a status to see its
        issues.
    </>,
    <>
        The <strong>Issues</strong> view shows the status history of every issue as a timeline along with its lead time and cycle time.
    </>,
    'Group the bottlenecks by project, issue type, assignee, user group or any other field.',
    <>
        Turn on <strong>Count only working hours</strong> in settings to use the working days and hours from{' '}
        <strong>Settings &rarr; General</strong>.
    </>,
];

const whatsNewItems = [
    'Bottleneck view highlighting the in progress status where issues wait the longest.',
    'Lead time and cycle time based on Jira status categories, so it works across different workflows.',
    'Status timeline of every issue with the exact time spent in each status.',
    'Option to exclude non working hours and days from all the durations.',
    'Status history is cached on this device and fetched again only for the issues updated since the last run.',
];

export default function TimeInStatusInfo({ note, noteTitle }: TimeInStatusInfoProps) {
    const { language, t } = useLanguage();
    const localizedHowToUseItems = language === 'es' ? [
        'Abre la configuración para elegir las incidencias mediante un JQL personalizado o los miembros de tus grupos de usuarios.',
        'Elige el periodo en la barra de herramientas. Se incluyen las incidencias que estuvieron abiertas en algún momento del periodo.',
        'La vista Cuellos de botella muestra el tiempo promedio, mediano y máximo en cada estado. Selecciona un estado para ver sus incidencias.',
        'La vista Incidencias muestra el historial de estados de cada incidencia, junto con su tiempo de entrega y tiempo de ciclo.',
        'Agrupa los cuellos de botella por proyecto, tipo de incidencia, responsable, grupo de usuarios u otro campo.',
        'Activa Contar solo horas laborables para usar los días y horarios definidos en Configuración → General.',
    ] : howToUseItems;
    const localizedWhatsNewItems = language === 'es' ? [
        'Vista de cuellos de botella que destaca el estado en curso donde las incidencias esperan más tiempo.',
        'Tiempo de entrega y ciclo calculados con las categorías de estado de Jira.',
        'Cronología de estados con el tiempo exacto que cada incidencia pasó en cada estado.',
        'Opción para excluir de las duraciones los días y horas no laborables.',
        'El historial se guarda en este dispositivo y solo vuelve a solicitarse para incidencias actualizadas.',
    ] : whatsNewItems;

    return (
        <div className="min-h-0 flex-1 overflow-auto p-6 space-y-4 widget:p-0">
            {note && <ReportInfoNote title={noteTitle}>{note}</ReportInfoNote>}
            <ReportInfoSection title={t('common.howToUse')} icon="fa-info-circle" items={localizedHowToUseItems} defaultOpen />
            <ReportInfoSection title={language === 'es' ? 'Novedades' : "What's New"} icon="fa-star" variant="new" items={localizedWhatsNewItems} />
        </div>
    );
}
