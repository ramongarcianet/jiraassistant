import { isPluginBuild } from './constants/build-info';

const config = {
    modules: {
        dashboards: true,

        calendar: true,
        importWorklog: true,
        importIssues: true,
        planningPoker: true,
        sprintPlanner: true,
        piPlanner: isPluginBuild,

        worklogReport: true,
        pivotReport: false,
        reportBuilder: true,
        sayDoRatioReport: false,
        sprintReport: !isPluginBuild,
        estimateVsActual: true,
        workloadHeatmap: false,
        timeInStatus: true,
        jiraSynk: true,

        userGroups: true,
        generalSettings: true,
        advancedSettings: true,

        contactUs: !isPluginBuild,
    },
    features: {
        header: {
            shareWithOthers: !isPluginBuild,
            themes: !isPluginBuild,
            youtubeHelp: !isPluginBuild,
            devUpdates: false,
            jiraUpdates: false,
        },
        dashboard: {
            manageBoard: true,
            manageGadgets: true,
        },
        integrations: {
            googleCalendar: !isPluginBuild,
            outlookCalendar: true,
        },
        common: {
            analytics: !isPluginBuild,
            allowWebVersion: !isPluginBuild,
        },
    },
    settings: {
        defaultIntegrateUrl: 'https://umane.emeal.nttdata.com/jiraito',
    },
};

export default config;
