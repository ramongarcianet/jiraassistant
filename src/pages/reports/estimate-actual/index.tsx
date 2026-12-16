import { useCallback, useEffect, useMemo, useState } from 'react';

import GroupEditor from '@/dialogs/GroupEditor';
import { GadgetContainer, useBaseGadget } from '@/gadgets/BaseGadget';
import { useLanguage } from '@/i18n';

import { inject } from '@services';

import { TabView, TabPage } from '@components';
import ReportAi from '@components/report-ai/ReportAi';

import { getErrorMessage } from '@utils';


import ChartPanel from './ChartPanel';
import { fetchEstimateActualData, loadProjects, searchProjectInList } from './data-utils';
import SettingsPanel from './SettingsPanel';
import type { ChartState, DateRange, ProjectItem } from './types';

export default function EstimateActualReport() {
    const { t } = useLanguage();
    const { $session, $message, $usergroup } = useMemo(() => inject('SessionService', 'MessageService', 'UserGroupService'), []);

    const [selectedTab, setSelectedTab] = useState(0);
    const [groups, setGroups] = useState<any[]>([]);
    const [dateRange, setDateRange] = useState<DateRange>({});
    const [projects, setProjects] = useState<ProjectItem[]>($session.CurrentUser.projects || []);
    const [projectsList, setProjectsList] = useState<ProjectItem[]>([]);
    const [filteredProjectsList, setFilteredProjectsList] = useState<ProjectItem[]>([]);
    const [ticketsList, setTicketsList] = useState('');
    const [estimationField, setEstimationField] = useState('timeoriginalestimate');
    const [storyPointHour, setStoryPointHour] = useState<number | null>(null);
    const [chartData, setChartData] = useState<ChartState>({ labels: [], datasets: [] });
    const [chartWidth, setChartWidth] = useState(0);
    const [showGroupsPopup, setShowGroupsPopup] = useState(false);

    const storyPointField = ($session.CurrentUser.storyPointField || ({} as any)).id;

    const gadgetHook = useBaseGadget({ isGadget: false }, { title: t('estimateActual.title'), hideMenu: true });
    const { setIsLoading } = gadgetHook;

    useEffect(() => {
        $usergroup.getUserGroups().then((g: any) => setGroups(g || []));
        loadProjects().then((list) => {
            setProjectsList(list);
            setFilteredProjectsList(list);
        });
    }, [$usergroup]);

    const disableGenerate = !dateRange?.fromDate || !groups?.length;

    const refreshData = useCallback(async () => {
        setIsLoading(true);
        setChartData({ labels: [], datasets: [] });

        try {
            const result = await fetchEstimateActualData({
                dateRange,
                groups,
                projects,
                ticketsList,
                estimationField,
                storyPointHour,
                noMatchingDataLabel: t('estimateActual.chart.noMatchingData'),
            });

            setChartData(result.chartData);
            setChartWidth(result.chartWidth);
            setSelectedTab(1);
        } catch (err: unknown) {
            console.error('Error generating estimate vs actual report:', err);
            $message.error(getErrorMessage(err, t('estimateActual.error.generate')), t('estimateActual.error.title'));
        } finally {
            setIsLoading(false);
        }
    }, [setIsLoading, $message, dateRange, groups, projects, ticketsList, estimationField, storyPointHour, t]);

    const handleGroupsChanged = useCallback((updatedGroups?: any[]) => {
        setShowGroupsPopup(false);
        if (updatedGroups) {
            setGroups(updatedGroups);
        }
    }, []);

    const handleProjectFilter = useCallback(
        (query: string) => {
            const filtered = searchProjectInList(projectsList, projects, query);
            setFilteredProjectsList(filtered);
        },
        [projectsList, projects],
    );

    const handleTabChange = useCallback((e: any) => {
        setSelectedTab(e.index);
    }, []);

    return (
        <>
            <div className="page-container">
                <GadgetContainer
                    isGadget={false}
                    gadgetHook={gadgetHook}
                    refreshData={refreshData}
                    customActions={<ReportAi reportId="reports/estimateactual" title="Análisis IA · Estimado vs. real" data={() => ({ dateRange, projects, ticketsList, estimationField, storyPointHour, chartData })} disabled={!chartData.datasets?.length} compact />}
                >
                    <TabView activeIndex={selectedTab} onTabChange={handleTabChange}>
                        <TabPage header={t('estimateActual.tab.settings')}>
                            <SettingsPanel
                                groups={groups}
                                dateRange={dateRange}
                                projects={projects}
                                projectsList={filteredProjectsList}
                                ticketsList={ticketsList}
                                estimationField={estimationField}
                                storyPointField={storyPointField}
                                storyPointHour={storyPointHour}
                                disableGenerate={disableGenerate}
                                onShowGroups={() => setShowGroupsPopup(true)}
                                onDateChange={setDateRange}
                                onProjectsChange={setProjects}
                                onTicketsChange={setTicketsList}
                                onEstimationFieldChange={setEstimationField}
                                onStoryPointHourChange={setStoryPointHour}
                                onGenerate={refreshData}
                                onProjectFilter={handleProjectFilter}
                            />
                        </TabPage>
                        <TabPage header={t('estimateActual.tab.chart')} disabled={!chartData.datasets?.length}>
                            <ChartPanel chartData={chartData} chartWidth={chartWidth} />
                        </TabPage>
                    </TabView>
                </GadgetContainer>
            </div>

            {showGroupsPopup && <GroupEditor groups={groups} onHide={handleGroupsChanged} />}
        </>
    );
}
