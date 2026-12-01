import React, { useState } from 'react';

import classNames from 'classnames';

import { Column, NoDataRow, ScrollableTable, TBody, THead, TRow } from '@/components/shared';
import WorklogIndicator from '@/components/worklog-indicator';
import { useLanguage } from '@/i18n';

import SayDoRatioChart from './SayDoRatioChart';
import SprintInfo from './SprintInfo';
import SprintStatusWiseTimeSpentChart from './SprintStatusWiseTimeSpentChart';
import type { BoardData, ReportSettings, SprintData } from './types';

interface ReportDataProps {
    reportData: BoardData[];
    settings: ReportSettings;
}

function formatValue(value?: number, suffix = '%', defaultValue = ''): string {
    return value ? `${value}${suffix}` : defaultValue;
}

function getLogClass(value?: number, isSelected?: boolean): string {
    if (!value) {
        return isSelected ? 'text-center selected' : 'text-center';
    }

    let className: string;

    if (value >= 85) {
        className = 'log-good';
    } else if (value >= 70) {
        className = 'log-less';
    } else {
        className = 'log-high';
    }

    return classNames('log-indi-cntr', className, { selected: isSelected });
}

function loop(num: number, callback: (i: number) => React.ReactNode): React.ReactNode[] {
    const result: React.ReactNode[] = [];
    for (let i = 0; i < num; i++) {
        result.push(callback(i));
    }
    return result;
}

function ReportData({ reportData, settings }: ReportDataProps) {
    const { t } = useLanguage();
    const [selectedSprint, setSprint] = useState<SprintData | null>(null);

    return (
        <>
            <ScrollableTable dataset={reportData} containerStyle={{ height: 'auto', maxHeight: '70%' }} exportable={false}>
                <THead>
                    <TRow>
                        <Column sortBy="name">{t('sayDo.table.boardName')}</Column>
                        <Column sortBy="velocity" className="text-center">
                            {t('sayDo.table.velocity')}
                        </Column>
                        <Column sortBy="sayDoRatio" className="text-center">
                            {t('sayDo.table.ratio')}
                        </Column>
                        <Column sortBy="averageCycleTime" className="text-center">
                            {t('sayDo.table.cycleTime')}
                        </Column>
                        {loop(settings.noOfSprints, (i) => {
                            const sprintTitle =
                                settings.noOfSprints === i + 1
                                    ? t('sayDo.table.lastSprint')
                                    : t('sayDo.table.sprint').replace('{number}', String(i - settings.noOfSprints));
                            return (
                                <Column key={i} className="text-center">
                                    {sprintTitle}
                                </Column>
                            );
                        })}
                    </TRow>
                </THead>
                <TBody className="no-log-bg-hl">
                    {(b: BoardData) => (
                        <tr key={b.id}>
                            <td>
                                {b.name}{' '}
                                {b.logUnavailable && (
                                    <span
                                        className="fas fa-exclamation-triangle text-yellow-600 dark:text-yellow-400"
                                        title={t('sayDo.table.changeLogWarning')}
                                    />
                                )}
                            </td>
                            <td className="text-center">
                                {b.velocity || '-'} {!!b.velocity && <span>({parseFloat(b.velocityGrowth?.toFixed(2) || '0')}%)</span>}
                            </td>
                            <td className={getLogClass(b.sayDoRatio)}>
                                {formatValue(b.sayDoRatio)}
                                {!!b.sayDoRatio && <WorklogIndicator value={b.sayDoRatio} maxHours={100} />}
                            </td>
                            <td className="text-center">{b.averageCycleTime ? `${b.averageCycleTime} ${t('sayDo.table.days')}` : '-'}</td>
                            {b.sprintList.map((s, index) =>
                                s ? (
                                    <td
                                        className={classNames(
                                            'sprint-info-cell cursor-pointer',
                                            getLogClass(s.sayDoRatio, s === selectedSprint),
                                        )}
                                        onClick={() => setSprint(s)}
                                        key={`sprint-${s.id}`}
                                    >
                                        <span className="fas fa-info-circle float-end" />
                                        {!!s.sayDoRatio && <span>{s.sayDoRatio}%</span>}
                                        {!s.sayDoRatio && <span>-</span>}
                                        {!b.logUnavailable && s.logUnavailable && (
                                            <span
                                                className="fas fa-exclamation-triangle text-yellow-600 dark:text-yellow-400"
                                                title={t('sayDo.table.changeLogWarning')}
                                            />
                                        )}
                                        {!!s.sayDoRatio && <WorklogIndicator value={parseInt(s.sayDoRatio.toString())} maxHours={100} />}
                                    </td>
                                ) : (
                                    <td className="text-center" key={`empty-${index}`}>
                                        -
                                    </td>
                                ),
                            )}
                        </tr>
                    )}
                </TBody>
                {!reportData?.length && <NoDataRow span={7}>{t('sayDo.table.noData')}</NoDataRow>}
            </ScrollableTable>

            <table className="hidden exportable" data-export-sheet-name={t('sayDo.export.sheet')}>
                <thead>
                    <tr>
                        <th rowSpan={2}>{t('sayDo.table.boardName')}</th>
                        <th rowSpan={2}>{t('sayDo.table.velocity')}</th>
                        <th rowSpan={2}>{t('sayDo.table.ratio')}</th>
                        <th rowSpan={2}>{t('sayDo.table.cycleTime')}</th>
                        {loop(settings.noOfSprints, (i) => {
                            const sprintTitle =
                                settings.noOfSprints === i + 1
                                    ? t('sayDo.table.lastSprint')
                                    : t('sayDo.table.sprint').replace('{number}', String(i - settings.noOfSprints));
                            return (
                                <th key={i} colSpan={3} className="text-center">
                                    {sprintTitle}
                                </th>
                            );
                        })}
                    </tr>
                    <tr>
                        {loop(settings.noOfSprints, (i) => (
                            <React.Fragment key={i}>
                                <th>{t('sayDo.table.ratio')}</th>
                                <th>{t('sayDo.table.velocity')}</th>
                                <th>{t('sayDo.table.cycleTime')}</th>
                            </React.Fragment>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {reportData.map((b) => (
                        <tr key={b.id}>
                            <td>{b.name}</td>
                            <td>
                                {b.velocity} {!!b.velocity && <span>({parseFloat(b.velocityGrowth?.toFixed(2) || '0')}%)</span>}
                            </td>
                            <td>{formatValue(b.sayDoRatio)}</td>
                            <td>{formatValue(b.averageCycleTime, ` ${t('sayDo.table.days')}`)}</td>
                            {b.sprintList.map((s, i) => (
                                <React.Fragment key={i}>
                                    <td>{formatValue(s?.sayDoRatio)}</td>
                                    <td>{formatValue(s?.velocity, '', '')}</td>
                                    <td>{formatValue(s?.cycleTime, '', '')}</td>
                                </React.Fragment>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>

            {selectedSprint && (
                <div className="m-3">
                    <SprintInfo sprint={selectedSprint} onClose={() => setSprint(null)} />
                </div>
            )}

            <div className="grid lg:grid-cols-1 xl:grid-cols-2 m-0 mt-3">
                {reportData?.map((b) => (
                    <React.Fragment key={b.id}>
                        <SayDoRatioChart board={b} />
                        <SprintStatusWiseTimeSpentChart board={b} />
                    </React.Fragment>
                ))}
            </div>
        </>
    );
}

export default ReportData;
