import { isAppBuild, isExtnBuild } from './constants/build-info';
import { dashboardIconClass } from './constants/dashboard-icons';
import { JAWebPokerLaunchUrl } from './constants/urls';
import config from './customize';

export interface MenuItem {
    name: string;
    id: string;
    url: string;
    icon: string;
    external?: boolean;
    badge?: {
        variant: string;
        text: string;
    };
    isDashboard?: boolean;
}

export interface MenuSection {
    name: string;
    title?: boolean;
    isDashboard?: boolean;
    items: MenuItem[];
}

export function getDashboardMenu(d: any, idx: number, userId: number): MenuItem {
    if (!d) {
        return null!;
    }

    const { icon, name } = d;

    return {
        name,
        id: `D-${idx}`,
        url: `/${userId}/dashboard/${idx}`,
        icon: dashboardIconClass(icon),
        /*badge: {
            variant: 'info',
            text: 'NEW'
        },*/
        isDashboard: true,
    };
}

const {
    dashboards,
    calendar,
    importWorklog,
    importIssues,
    planningPoker,
    piPlanner,

    // Reports
    worklogReport,
    sprintReport,
    estimateVsActual,
    pivotReport,
    reportBuilder,
    workloadHeatmap,
    sayDoRatioReport,

    // Settings
    userGroups,
    generalSettings,
    advancedSettings,
    jiraSynk,

    // Menu groups
    activitiesGroup = calendar || importWorklog || importIssues || jiraSynk,
    planningGroup = piPlanner || (planningPoker && !isAppBuild),
    reportsGroup = worklogReport || workloadHeatmap || sayDoRatioReport || sprintReport || pivotReport || reportBuilder || estimateVsActual || jiraSynk,
    settingsGroup = userGroups || generalSettings || advancedSettings || jiraSynk,
} = config.modules as any;

const navigation: MenuSection[] = [
    dashboards && {
        title: true,
        name: 'Dashboards',
        isDashboard: true,
        items: [
            {
                name: 'Default',
                id: 'D-0',
                url: '/dashboard/0',
                icon: 'fa fa-tachometer',
                isDashboard: true,
            },
        ],
    },
    activitiesGroup && {
        title: true,
        name: 'Activities',
        items: [
            calendar && {
                name: 'Worklog Calendar',
                id: 'CAL',
                url: '/calendar',
                icon: 'fa fa-calendar',
            },
            importWorklog && {
                name: 'Import worklog',
                id: 'IMW',
                url: '/import/worklog',
                icon: 'fa fa-clock',
            },
            importIssues && {
                name: 'Import issue',
                id: 'IMI',
                url: '/import/issue',
                icon: 'fa fa-ticket',
            },
            jiraSynk && { name: 'Registro masivo', id: 'JS-BULK', url: '/jirasynk/bulk-worklog', icon: 'fa fa-file-excel' },
            jiraSynk && { name: 'Registro manual', id: 'JS-MANUAL', url: '/jirasynk/manual-worklog', icon: 'fa fa-calendar-plus' },
            jiraSynk && { name: 'Eliminar worklogs', id: 'JS-DELETE', url: '/jirasynk/delete-worklog', icon: 'fa fa-trash-can' },
        ].filter(Boolean),
    },
    planningGroup && {
        title: true,
        name: 'Planning',
        items: [
            piPlanner && {
                name: 'Program Planner',
                id: 'PIP',
                url: '/planning/pi-planner',
                icon: 'fa fa-sitemap',
                badge: {
                    variant: 'success',
                    text: 'BETA',
                },
            },
            planningPoker &&
                !isAppBuild && {
                    name: 'Poker',
                    id: 'PLP',
                    external: isExtnBuild,
                    url: isExtnBuild ? JAWebPokerLaunchUrl : '/poker',
                    icon: 'fa fa-gamepad',
                },
        ].filter(Boolean),
    },
    reportsGroup && {
        title: true,
        name: 'Reports',
        items: [
            worklogReport && {
                name: 'Worklog Report',
                id: 'R-WL',
                url: '/reports/worklog',
                icon: 'fa fa-users',
            },
            jiraSynk && { name: 'Reporte diario', id: 'JS-DAILY', url: '/jirasynk/daily-report', icon: 'fa fa-calendar-day' },
            jiraSynk && { name: 'Reporte por rango', id: 'JS-RANGE', url: '/jirasynk/range-report', icon: 'fa fa-calendar-days' },
            jiraSynk && { name: 'Cargabilidad', id: 'JS-CAPACITY', url: '/jirasynk/capacity-report', icon: 'fa fa-chart-gantt' },
            jiraSynk && { name: 'Vacaciones y festivos', id: 'JS-VACATION', url: '/jirasynk/vacation-report', icon: 'fa fa-umbrella-beach' },
            jiraSynk && { name: 'Tareas no operativas', id: 'JS-NONOP', url: '/jirasynk/non-operational-report', icon: 'fa fa-ban' },
            workloadHeatmap && {
                name: 'Workload Heatmap',
                id: 'R-WH',
                url: '/reports/workload-heatmap',
                icon: 'fa fa-th',
                badge: {
                    variant: 'success',
                    text: 'NEW',
                },
            },
            pivotReport && {
                name: 'Pivot Report',
                id: 'R-PR',
                url: '/reports/pivot',
                icon: 'fa fa-table',
            },
            reportBuilder && {
                name: 'Report Builder',
                id: 'R-RB',
                url: '/reports/builder',
                icon: 'fa fa-pen-ruler',
                badge: {
                    variant: 'success',
                    text: 'NEW',
                },
            },
            sayDoRatioReport && {
                name: 'Say-Do Ratio',
                id: 'R-SDR',
                url: '/reports/say-do-ratio',
                icon: 'fa fa-chart-line',
            },
            sprintReport && {
                name: 'Sprint Report',
                id: 'R-SP',
                url: '/reports/sprint',
                icon: 'fa fa-history',
            },
            estimateVsActual && {
                name: 'Estimate vs Actual',
                id: 'R-EA',
                url: '/reports/estimateactual',
                icon: 'fa fa-bar-chart',
            },
        ].filter(Boolean),
    },
    settingsGroup && {
        title: true,
        name: 'Settings',
        items: [
            generalSettings && {
                name: 'General',
                id: 'S-GE',
                url: '/settings/general',
                icon: 'fa fa-cog',
            },
            userGroups && {
                name: 'User groups',
                id: 'S-UG',
                url: '/settings/usergroups',
                icon: 'fa fa-users',
            },
            advancedSettings && {
                name: 'Advanced',
                id: 'S-AD',
                url: '/settings/global',
                icon: 'fa fa-cogs',
            },
            jiraSynk && { name: 'Excel y correo', id: 'JS-EXPORT', url: '/jirasynk/export-mail', icon: 'fa fa-envelope-open-text' },
        ].filter(Boolean),
    },
].filter(Boolean);

export default navigation;
