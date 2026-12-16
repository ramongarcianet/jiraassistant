import { useCallback, useRef, useState } from 'react';

import { GadgetActionType } from '@/constants';

import { Button } from '@components';
import ReportAi from '@components/report-ai/ReportAi';

import AddWorklog from '../dialogs/AddWorklog';
import GroupEditor from '../dialogs/GroupEditor';
import { inject } from '../services/injector';
import { getErrorMessage } from '../utils';

import { GadgetContainer, useBaseGadget, type BaseGadgetProps } from './BaseGadget';
import { GadgetTitle } from './constants';
import { fetchData, groupsChanged } from './WorklogReport/actions';
import {
    getInitialSettings,
    getSettingsObj,
    getSprintsList,
    useWorklogDispatch,
    useWorklogGetState,
    useWorklogStore,
    withProvider,
} from './WorklogReport/datastore';
import Report from './WorklogReport/Report';
import CustomActions from './WorklogReport/settings/CustomActions';
import SettingsDialog from './WorklogReport/settings/SettingsDialog';
import WorklogReportInfo from './WorklogReport/WorklogReportInfo';

const reportErrorMessage = 'Unable to generate the report. Look at console log for more details';
const reportLoadTimeoutMs = 120000;

function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
    let timer: ReturnType<typeof setTimeout>;
    const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error('The worklog report took too long to load. Reduce the date range or filters and try again.')), timeoutMs);
    });
    return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

function WorklogReportInner(props: BaseGadgetProps) {
    const gadgetHook = useBaseGadget(props, {
        title: GadgetTitle.WorklogReport,
    });

    const [showSettings, setShowSettings] = useState(false);
    const [showGroupsPopup, setShowGroupsPopup] = useState(false);

    const state = useWorklogStore();
    const dispatch = useWorklogDispatch();
    const getState = useWorklogGetState();

    const { reportLoaded, loadingData, showWorklogPopup, worklogItem, userGroups, errorTitle, errorMessage } = state;

    const selSprintsRef = useRef<any>(state.selSprints);
    const dateRangeRef = useRef<any>(state.dateRange);
    const reportRef = useRef<HTMLDivElement>(null);

    const saveSettings = useCallback(
        async (opts?: { incUserGroups?: boolean }, overrideState?: any) => {
            const { $config } = inject('ConfigService');
            const stateToUse = overrideState ? { ...getState(), ...overrideState } : getState();
            const settings = getSettingsObj(stateToUse, opts);

            if (props.isGadget) {
                props.onAction?.({ type: GadgetActionType.SettingsChanged, data: { reportSettings: settings } }, props.model, props.index);
            } else {
                await $config.saveSettings('reports_WorklogReport', settings);
            }
        },
        [props, getState],
    );

    const refreshData = useCallback(async () => {
        selSprintsRef.current = getState().selSprints;
        dateRangeRef.current = getState().dateRange;

        gadgetHook.setIsLoading(true);
        try {
            await withTimeout(fetchData(dispatch, getState)(), reportLoadTimeoutMs);
        } catch (err: unknown) {
            console.error('Error generating worklog report:', err);
            const { $message } = inject('MessageService');
            const message = getErrorMessage(err, reportErrorMessage);
            dispatch({ loadingData: false, reportLoaded: false, errorTitle: 'Worklog report', errorMessage: message });
            $message.error(message, 'Worklog report');
        } finally {
            dispatch({ loadingData: false });
            gadgetHook.setIsLoading(false);
        }
    }, [dispatch, getState, gadgetHook]);

    const inputChanged = useCallback(() => {
        const currentState = getState();
        if (selSprintsRef.current !== currentState.selSprints || dateRangeRef.current !== currentState.dateRange) {
            saveSettings();
            refreshData();
        }
    }, [saveSettings, refreshData, getState]);

    const handleSettingsHide = useCallback(
        async (result?: any) => {
            setShowSettings(false);
            if (result) {
                const { modifiedSettings } = result;
                dispatch(modifiedSettings);
                await saveSettings(undefined, modifiedSettings);
                const mergedState = { ...getState(), ...modifiedSettings };
                dispatch(getSprintsList(mergedState));
            }
        },
        [dispatch, getState, saveSettings],
    );

    const handleGroupsHide = useCallback(
        (groups?: any[]) => {
            setShowGroupsPopup(false);
            if (groups && Array.isArray(groups)) {
                groupsChanged(dispatch)(groups);
                if (props.isGadget) {
                    saveSettings({ incUserGroups: true });
                }
            }
        },
        [dispatch, props.isGadget, saveSettings],
    );

    const handleUsersChanged = useCallback(
        async (worklogUserIds: string[]) => {
            const overrideState = { worklogUserIds, userListMode: '2' };
            dispatch(overrideState);
            await saveSettings(undefined, overrideState);
            await refreshData();
        },
        [dispatch, refreshData, saveSettings],
    );

    const handleWorklogDone = useCallback(() => {
        dispatch({ showWorklogPopup: false, worklogItem: null });
    }, [dispatch]);

    const handleWorklogHide = useCallback(() => {
        dispatch({ showWorklogPopup: false, worklogItem: null });
    }, [dispatch]);

    const renderCustomActions = () => (
        <>
            {!showSettings && <CustomActions onInputChanged={inputChanged} onUsersChanged={handleUsersChanged} showGroupsPopup={() => setShowGroupsPopup(true)} />}
            {!props.isGadget && <ReportAi reportId="reports/worklog" title="Análisis IA · Reporte de worklogs" data={() => getState()} captureRef={reportRef} disabled={!reportLoaded || loadingData} compact />}
            <Button
                layout="plain"
                leftIcon={<i className="fa fa-cogs" />}
                onClick={() => setShowSettings(true)}
                title="Show settings"
                size="sm"
            />
        </>
    );

    return (
        <GadgetContainer
            {...props}
            gadgetHook={gadgetHook}
            customActions={renderCustomActions()}
            refreshData={refreshData}
        >
            <div className="worklog-report-container" ref={reportRef}>
                {showSettings && <SettingsDialog onHide={handleSettingsHide} />}
                {showGroupsPopup && <GroupEditor groups={userGroups} onHide={handleGroupsHide} />}
                {!!errorMessage && !loadingData && (
                    <div className="m-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/30 dark:text-red-300">
                        <strong>{errorTitle || 'Worklog report'}:</strong> {errorMessage}
                    </div>
                )}
                {!reportLoaded && !loadingData && <WorklogReportInfo />}
                {reportLoaded && <Report isLoading={loadingData} onSettingsChanged={() => saveSettings()} />}
                {showWorklogPopup && (
                    <AddWorklog worklog={worklogItem} onDone={handleWorklogDone} onHide={handleWorklogHide} uploadImmediately={true} />
                )}
            </div>
        </GadgetContainer>
    );
}

export const WorklogReport = withProvider(
    WorklogReportInner,
    undefined,
    undefined,
    undefined,
    ({ isGadget, settings }: BaseGadgetProps) => {
        let storedSettings: any;

        if (isGadget) {
            storedSettings = settings?.reportSettings;
        } else {
            const { $session } = inject('SessionService');
            storedSettings = $session.pageSettings?.reports_WorklogReport;
        }

        return getInitialSettings(storedSettings || {}) as any;
    },
);
