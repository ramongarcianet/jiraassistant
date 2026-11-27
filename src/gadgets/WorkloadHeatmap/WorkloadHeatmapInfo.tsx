import type { ReactNode } from 'react';

import { useLanguage } from '@/i18n';

import { ReportInfoNote, ReportInfoSection } from '../shared';

import { howItWorks } from './constants';

interface WorkloadHeatmapInfoProps {
    note?: ReactNode;
}

const howToUseItems = [
    <>
        Click the <i className="fa fa-users" /> icon to choose the users and groups whose workload should be shown.
    </>,
    <>
        Click the <i className="fa fa-cogs" /> settings icon to use a custom JQL instead, change the date range or the work week.
    </>,
    'Hover on any cell to see the issues planned for that person on that day.',
    ...howItWorks,
];

export default function WorkloadHeatmapInfo({ note }: WorkloadHeatmapInfoProps) {
    const { language, t } = useLanguage();
    const localizedItems = language === 'es' ? [
        'Selecciona el icono de usuarios para elegir las personas y grupos cuya carga de trabajo deseas consultar.',
        'Abre la configuración para usar un JQL personalizado, cambiar el intervalo de fechas o modificar la semana laboral.',
        'Coloca el cursor sobre una celda para consultar las incidencias planificadas para esa persona y ese día.',
        'El color de cada celda representa la carga planificada respecto de la capacidad disponible.',
    ] : howToUseItems;

    return (
        <div className="min-h-0 flex-1 overflow-auto p-6 space-y-4 widget:p-0">
            {note && <ReportInfoNote>{note}</ReportInfoNote>}
            <ReportInfoSection title={t('common.howToUse')} icon="fa-info-circle" items={localizedItems} defaultOpen />
        </div>
    );
}
