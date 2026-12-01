import { useEffect, useMemo, useState } from 'react';

import { format } from 'date-fns';
import { es } from 'date-fns/locale';

import { Column, ScrollableTable, TBody, THead } from '@/components/shared';
import { IssueDisplay, ItemDisplay, TimeSpentDisplay, UserDisplay } from '@/display-controls';
import { useLanguage } from '@/i18n';
import { inject } from '@/services';

import type { SprintData, SprintIssue } from './types';

const dateFormat = 'd-MMM-yyyy h:mm a';

interface SprintInfoProps {
    sprint: SprintData;
    onClose: () => void;
}

interface IssueGroup {
    titleKey: string;
    showCycleTime: boolean;
    issues: SprintIssue[];
}

const issueGroupTitleKeys: Record<string, string> = {
    '1': 'sayDo.sprint.completedIssues',
    '2': 'sayDo.sprint.notCompleted',
    '3': 'sayDo.sprint.completedOutside',
    '4': 'sayDo.sprint.removed',
};

function groupIssues(issues: SprintIssue[]): IssueGroup[] {
    const groups: { [key: string]: SprintIssue[] } = {};

    issues.forEach((issue) => {
        let key: string;
        if (issue.completed) {
            key = '1';
        } else if (issue.completedOutside) {
            key = '3';
        } else if (issue.removedFromSprint) {
            key = '4';
        } else {
            key = '2';
        }

        if (!groups[key]) {
            groups[key] = [];
        }
        groups[key].push(issue);
    });

    return Object.keys(groups)
        .sort()
        .map((key) => ({
            titleKey: issueGroupTitleKeys[key],
            showCycleTime: key === '1',
            issues: groups[key],
        }));
}

function SprintInfo({ sprint, onClose }: SprintInfoProps) {
    const { t, language } = useLanguage();
    const initialGroups = useMemo(() => groupIssues(sprint.issues), [sprint]);
    const [detailed, setDetailed] = useState<{ sprint: SprintData; groups: IssueGroup[] } | null>(null);
    const groupedIssues = detailed?.sprint === sprint ? detailed.groups : initialGroups;

    useEffect(() => {
        const { issues } = sprint;

        (async () => {
            try {
                const issueKeys = issues.map(({ key }) => key);
                const { $ticket } = inject('TicketService');
                const issueDetails = await $ticket.getTicketDetails(issueKeys, false, [
                    'assignee',
                    'issuetype',
                    'priority',
                    'summary',
                    'status',
                ]);
                const newIssues = issues.map((issue) => {
                    const { fields } = issueDetails[issue.key];
                    return {
                        ...issue,
                        fields: { ...issue.fields, ...fields },
                    };
                });
                setDetailed({ sprint, groups: groupIssues(newIssues) });
            } catch (err) {
                console.error('Failed to load sprint issue details:', err);
            }
        })();
    }, [sprint]);

    return (
        <div className="border border-gray-300 dark:border-gray-700 rounded-lg shadow-lg my-5 overflow-hidden">
            <div className="flex justify-between items-center bg-[#64b5f6] dark:bg-gray-800 text-white px-4 py-3">
                <h2 className="text-xl font-semibold m-0">{sprint.name}</h2>
                <span className="fas fa-times cursor-pointer text-xl hover:opacity-80" onClick={onClose} />
            </div>

            <div className="p-5 bg-[#f9f9f9] dark:bg-gray-900">
            <div className="flex flex-wrap gap-4 mb-5">
                <div className="flex items-center bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded px-3 py-2">
                    <strong className="mr-2">{t('sayDo.sprint.activeDuring')}</strong>
                    <span>
                        {format(new Date(sprint.startDate), dateFormat, { locale: language === 'es' ? es : undefined })} {' '}
                        {language === 'es' ? 'a' : 'to'}{' '}
                        {format(new Date(sprint.completeDate), dateFormat, { locale: language === 'es' ? es : undefined })}
                    </span>
                </div>
                {!!sprint.velocity && (
                    <div className="flex items-center bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded px-3 py-2">
                        <strong className="mr-2">{t('sayDo.sprint.averageVelocity')}</strong>
                        <span>
                            {sprint.velocity} ({parseFloat(sprint.velocityGrowth?.toFixed(2) || '0')}%)
                        </span>
                    </div>
                )}
                {!!sprint.sayDoRatio && (
                    <div className="flex items-center bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded px-3 py-2">
                        <strong className="mr-2">{t('sayDo.sprint.ratio')}</strong>
                        <span>{sprint.sayDoRatio}%</span>
                    </div>
                )}
                {!!sprint.averageCycleTime && (
                    <div className="flex items-center bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded px-3 py-2">
                        <strong className="mr-2">{t('sayDo.sprint.cycleTime')}</strong>
                        <TimeSpentDisplay tag="span" value={sprint.averageCycleTime} days inputType="days" />
                        <span className="ml-1">({sprint.cycleTimesIssuesCount} {t('sayDo.sprint.issueCount')})</span>
                    </div>
                )}
            </div>

            {groupedIssues.map((group) => (
                <div key={group.titleKey} className="mb-5">
                    <h3 className="bg-gray-200 dark:bg-gray-800 px-3 py-2 rounded text-lg font-semibold mb-2">
                        {t(group.titleKey)} ({group.issues.length})
                    </h3>
                    <ScrollableTable
                        dataset={group.issues}
                        className="issues-table"
                        containerStyle={{ height: 'auto', maxHeight: 'calc(100vh - 560px)' }}
                        exportable={false}
                    >
                        <THead>
                            <tr>
                                <Column style={{ width: '100px' }}>{t('sayDo.sprint.key')}</Column>
                                <Column style={{ maxWidth: '450px' }}>{t('sayDo.sprint.summary')}</Column>
                                <Column style={{ width: '150px' }}>{t('sayDo.sprint.priority')}</Column>
                                <Column style={{ width: '200px' }}>{t('sayDo.sprint.assignee')}</Column>
                                {group.showCycleTime && (
                                    <Column className="text-center" style={{ width: '70px', minWidth: '50px' }}>
                                        {t('sayDo.sprint.cycleTime')}
                                    </Column>
                                )}
                                <Column className="text-center" style={{ width: '70px', minWidth: '50px' }}>
                                    {t('sayDo.sprint.storyPoints')}
                                </Column>
                            </tr>
                        </THead>
                        <TBody>
                            {group.issues.map((issue) => (
                                <tr key={issue.key} style={{ backgroundColor: issue.addedToSprint ? '#fff3cd' : '' }}>
                                    <td>
                                        <IssueDisplay tag="span" value={issue} />
                                        {issue.addedToSprint && <span className="ps-2">*</span>}
                                    </td>
                                    <td style={{ maxWidth: '450px' }}>{issue.fields.summary}</td>
                                    <ItemDisplay value={issue.fields.priority} />
                                    <UserDisplay value={issue.fields.assignee} settings={{ showImage: true }} />
                                    {group.showCycleTime && (
                                        <td className="text-center">
                                            <TimeSpentDisplay tag="span" value={issue.cycleTime} days inputType="days" />
                                        </td>
                                    )}
                                    <td className="text-center">
                                        {!!issue.initialStoryPoints && (
                                            <span className="text-muted">
                                                {issue.initialStoryPoints} <span className="fas fa-arrow-right mx-1" />
                                            </span>
                                        )}
                                        {issue.fields.storyPoints || '-'}
                                    </td>
                                </tr>
                            ))}
                        </TBody>
                    </ScrollableTable>
                </div>
            ))}
            </div>
        </div>
    );
}

export default SprintInfo;
