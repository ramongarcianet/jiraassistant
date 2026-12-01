import classNames from 'classnames';

import { useLanguage } from '@/i18n';

import { ScrollableTable, THead, TBody } from '@components';

import { type EstimateUnit, getCommonEstimateUnit, getLocalizedEstimateUnit } from './estimate-unit';
import SprintCloserCell from './SprintCloserCell';
import { getSprintStateLabel, isClosed } from './utils';

interface SummaryView1Props {
    sprintDetails: any[];
    formatDateTime: (isoValue?: string) => string;
}

function SPChangeIndicator({ oldVal, newVal }: { oldVal?: number; newVal?: number | string }) {
    return (
        <>
            {oldVal != null && (
                <span className="text-amber-500 mr-1">
                    {oldVal} <i className="fa fa-arrow-right text-xs" />
                </span>
            )}
            {newVal}
        </>
    );
}

function SummaryView1({ sprintDetails, formatDateTime }: SummaryView1Props) {
    const { t } = useLanguage();
    const commonUnit = getCommonEstimateUnit(sprintDetails);
    return (
        <ScrollableTable dataset={sprintDetails} className="text-center text-sm" exportSheetName={t('sprint.tab.summary1')}>
            <THead>
                <tr>
                    <th
                        rowSpan={2}
                        colSpan={2}
                        className="px-3 py-2 text-left font-semibold text-primary border-b border-(--border-color) bg-(--bg-secondary) sticky top-0 z-10"
                    >
                        {t('sprint.summary.details')}
                    </th>
                    <th
                        colSpan={sprintDetails.length}
                        className="px-3 py-2 font-semibold text-primary border-b border-(--border-color) bg-(--bg-secondary) sticky top-0 z-10 text-center"
                    >
                        {t('sprint.summary.sprints')}
                    </th>
                </tr>
                <tr>
                    {sprintDetails.map((sprint, i) => (
                        <th
                            key={i}
                            className="px-3 py-2 font-semibold text-primary border-b border-(--border-color) bg-(--bg-secondary) min-w-[180px] text-center"
                        >
                            {sprint.sprint.name}
                            {!commonUnit && (
                                <span className="block text-xs font-normal text-secondary">
                                    {getLocalizedEstimateUnit(sprint.estimateUnit, t).label}
                                </span>
                            )}
                        </th>
                    ))}
                </tr>
            </THead>
            <TBody>
                <tr className="border-b border-(--border-color) hover:bg-(--bg-hover)">
                    <td colSpan={2} className="px-3 py-2 text-left font-medium">
                        {t('sprint.summary.startDate')}
                    </td>
                    {sprintDetails.map((sprint, i) => (
                        <td key={i} className="px-3 py-2">
                            {formatDateTime(sprint.sprint.isoStartDate)}
                        </td>
                    ))}
                </tr>
                <tr className="border-b border-(--border-color) hover:bg-(--bg-hover)">
                    <td colSpan={2} className="px-3 py-2 text-left font-medium">
                        {t('sprint.summary.completedDate')}
                    </td>
                    {sprintDetails.map((sprint, i) => (
                        <td key={i} className="px-3 py-2">
                            {formatDateTime(sprint.sprint.isoCompleteDate)}
                        </td>
                    ))}
                </tr>
                <tr className="border-b border-(--border-color) hover:bg-(--bg-hover)">
                    <td colSpan={2} className="px-3 py-2 text-left font-medium">
                        {t('sprint.summary.currentStatus')}
                    </td>
                    {sprintDetails.map((sprint, i) => (
                        <td key={i} className="px-3 py-2">
                            <span
                                className={classNames(
                                    'inline-block px-2 py-0.5 rounded-full text-xs font-medium',
                                    isClosed(sprint.sprint.state) ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800',
                                )}
                            >
                                {getSprintStateLabel(sprint.sprint.state, t)}
                            </span>
                        </td>
                    ))}
                </tr>
                <tr className="border-b-2 border-(--border-color) hover:bg-(--bg-hover)">
                    <td colSpan={2} className="px-3 py-2 text-left font-medium">
                        {t('sprint.summary.closedBy')}
                    </td>
                    {sprintDetails.map((sprint, i) => (
                        <td key={i} className="px-3 py-2">
                            <SprintCloserCell closer={sprint.lastUserToClose} />
                        </td>
                    ))}
                </tr>

                <SectionRows
                    label="estimated"
                    sprintDetails={sprintDetails}
                    spField="estimateIssuesSP"
                    spOldField="estimateIssuesSPOld"
                    withSPField="estimateIssuesWithSP"
                    countField="estimateIssuesCount"
                    unit={commonUnit}
                />

                <SectionRows
                    label="total"
                    sprintDetails={sprintDetails}
                    spField="totalIssuesSP"
                    spOldField="totalIssuesSPOld"
                    withSPField="totalIssuesWithSP"
                    countField="totalIssuesCount"
                    unit={commonUnit}
                />

                <SectionRows
                    label="completed"
                    sprintDetails={sprintDetails}
                    spField="completedSP"
                    spOldField="completedSPOld"
                    withSPField="completedWithSP"
                    countField="CompletedTotal"
                    unit={commonUnit}
                />

                <SectionRows
                    label="notCompleted"
                    sprintDetails={sprintDetails}
                    spField="incompletedSP"
                    spOldField="incompletedSPOld"
                    withSPField="incompletedWithSP"
                    countField="incompletedTotal"
                    unit={commonUnit}
                />

                <SectionRows
                    label="added"
                    sprintDetails={sprintDetails}
                    spField="addedSP"
                    spOldField="addedSPOld"
                    withSPField="addedWithSP"
                    countField="addedIssues"
                    unit={commonUnit}
                />

                <SectionRows
                    label="removed"
                    sprintDetails={sprintDetails}
                    spField="removedSP"
                    spOldField="removedSPOld"
                    withSPField="removedWithSP"
                    countField="removedTotal"
                    unit={commonUnit}
                    isLast
                />
            </TBody>
        </ScrollableTable>
    );
}

interface SectionRowsProps {
    label: string;
    sprintDetails: any[];
    spField: string;
    spOldField: string;
    withSPField: string;
    countField: string;
    unit?: EstimateUnit;
    isLast?: boolean;
}

function SectionRows({ label, sprintDetails, spField, spOldField, withSPField, countField, unit, isLast }: SectionRowsProps) {
    const { t } = useLanguage();
    const estimateNoun = unit?.kind === 'points' ? t('sprint.unit.points.short') : t('sprint.unit.estimate');
    const borderClass = isLast ? '' : 'border-b-2 border-(--border-color)';
    const sectionColor = getSectionColor(label);

    return (
        <>
            <tr className="border-b border-(--border-color)/50 hover:bg-(--bg-hover)">
                <td rowSpan={4} className={`px-3 py-2 font-semibold text-left ${borderClass} ${sectionColor} w-36 align-middle`}>
                    {t(`sprint.summary.${label}`)}
                </td>
                <td className="px-3 py-2 text-left text-secondary text-xs">{getLocalizedEstimateUnit(unit, t).label}</td>
                {sprintDetails.map((sprint, i) => (
                    <td key={i} className="px-3 py-2 font-medium">
                        <SPChangeIndicator oldVal={sprint[spOldField]} newVal={sprint[spField]} />
                    </td>
                ))}
            </tr>
            <tr className="border-b border-(--border-color)/50 hover:bg-(--bg-hover)">
                <td className="px-3 py-2 text-left text-secondary text-xs">
                    {t('sprint.summary.ticketsWith').replace('{estimate}', estimateNoun)}
                </td>
                {sprintDetails.map((sprint, i) => (
                    <td key={i} className="px-3 py-2">
                        {sprint[withSPField]}
                    </td>
                ))}
            </tr>
            <tr className="border-b border-(--border-color)/50 hover:bg-(--bg-hover)">
                <td className="px-3 py-2 text-left text-secondary text-xs">
                    {t('sprint.summary.ticketsWithout').replace('{estimate}', estimateNoun)}
                </td>
                {sprintDetails.map((sprint, i) => (
                    <td key={i} className="px-3 py-2">
                        {sprint[countField] - sprint[withSPField]}
                    </td>
                ))}
            </tr>
            <tr className={`${borderClass} hover:bg-(--bg-hover)`}>
                <td className="px-3 py-2 text-left text-secondary text-xs font-medium">{t('sprint.summary.totalTickets')}</td>
                {sprintDetails.map((sprint, i) => (
                    <td key={i} className="px-3 py-2 font-semibold">
                        {sprint[countField]}
                    </td>
                ))}
            </tr>
        </>
    );
}

function getSectionColor(label: string): string {
    switch (label) {
        case 'estimated':
            return 'text-indigo-600';
        case 'total':
            return 'text-purple-600';
        case 'completed':
            return 'text-green-600';
        case 'notCompleted':
            return 'text-red-500';
        case 'added':
            return 'text-amber-600';
        case 'removed':
            return 'text-orange-600';
        default:
            return '';
    }
}

export default SummaryView1;
