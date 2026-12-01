import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { translate, useLanguage, type AppLanguage } from '@/i18n';

import { inject } from '@services';

import { Checkbox, Column, NoDataRow, ScrollableTable, TBody, THead, TRow } from '@components';

import { getErrorMessage, parseImportDate, parseTimespent, type ImportDateOrder } from '@utils';

import type { Issue } from '@types';

import { downloadXlsx, readXlsxFile } from '../xlsx';
import { fieldMapping, wlStatusError, wlStatusExcluded, wlStatusInvalid, wlStatusWillImport } from './worklog-utils';
import { getWorklogTemplateRows } from './template';
import WorklogActionBar from './WorklogActionBar';
import WorklogEmptyState from './WorklogEmptyState';
import WorklogPageHeader from './WorklogPageHeader';
import type { TicketSummary, WorklogRow } from './WorklogTableRow';
import WorklogTableRow from './WorklogTableRow';

import './ImportWorklog.css';

type RawWorklog = Record<string, string | undefined>;

function buildWorklogRow(raw: RawWorklog, order: ImportDateOrder, language: AppLanguage): WorklogRow {
    const ticketNo = (raw.ticketNo || '').trim();
    const dateText = (raw.startDate || '').trim();
    const timeText = (raw.timespent || '').trim();
    const comment = (raw.comment || '').trim();
    const errors: string[] = [];
    let startDate: Date | string = dateText;
    let timespent: number | string = timeText;

    if (!ticketNo) {
        errors.push(translate('worklogImport.error.ticketRequired', undefined, language));
    }

    if (!dateText) {
        errors.push(translate('worklogImport.error.dateRequired', undefined, language));
    } else {
        const { date, ambiguous } = parseImportDate(dateText, order);
        if (date) {
            startDate = date;
        } else {
            errors.push(translate(ambiguous ? 'worklogImport.error.dateAmbiguous' : 'worklogImport.error.dateInvalid', undefined, language));
        }
    }

    if (!timeText) {
        errors.push(translate('worklogImport.error.timeRequired', undefined, language));
    } else {
        const seconds = parseTimespent(timeText);
        if (seconds > 0) {
            timespent = seconds;
        } else {
            errors.push(translate('worklogImport.error.timeInvalid', undefined, language));
        }
    }

    const invalid = errors.length > 0;
    return {
        selected: !invalid,
        disabled: invalid,
        status: invalid ? wlStatusInvalid : wlStatusWillImport,
        error: errors.join(';'),
        ticketNo,
        startDate,
        timespent,
        comment,
    };
}

export default function ImportWorklogPage() {
    const { language, t } = useLanguage();
    const fileSelectorRef = useRef<HTMLInputElement>(null);

    const { $utils, $userutils, $ticket, $q, $worklog, $message } = useMemo(
        () => inject('UtilsService', 'UserUtilsService', 'TicketService', 'QueueService', 'WorklogService', 'MessageService'),
        [],
    );

    const [worklogData, setWorklogData] = useState<WorklogRow[] | null>(null);
    const [ticketSummary, setTicketSummary] = useState<Record<string, TicketSummary>>({});
    const [selectAll, setSelectAll] = useState(false);
    const [selectedCount, setSelectedCount] = useState<number | ''>('');
    // A bulk import is expected to reach Jira unless the user explicitly opts to
    // keep the entries as local pending worklogs.
    const [autoUpload, setAutoUpload] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const [isReadingFile, setIsReadingFile] = useState(false);
    const [fileError, setFileError] = useState('');
    const [dateOrder, setDateOrder] = useState<ImportDateOrder>('auto');
    const rawRowsRef = useRef<RawWorklog[] | null>(null);
    const loadIdRef = useRef(0);

    useEffect(() => {
        const uploadCompleted = () => {
            $message.info(t('worklogImport.message.uploadCompleted'));
            setIsLoading(false);
            setWorklogData((current) => {
                setSelectedCount(current?.filter((worklog) => worklog.selected).length || '');
                return current ? [...current] : current;
            });
        };
        $q.on('completed', uploadCompleted);
        return () => $q.off('completed', uploadCompleted);
    }, [$q, $message, t]);

    const transformHeader = useCallback((c: string) => {
        if (!c) {
            return '';
        }
        return fieldMapping[c.replace(/[ "]/g, '').toLowerCase()] || '';
    }, []);

    const getSelectedLogs = useCallback((data: WorklogRow[]) => data.filter((w) => w.selected), []);

    const processData = useCallback(
        (data: RawWorklog[], order: ImportDateOrder) => {
            const worklogData = data.map((raw) => buildWorklogRow(raw, order, language));

            const selectedWorklogs = getSelectedLogs(worklogData);
            const ticketList = Array.from(new Set(selectedWorklogs.map((w) => w.ticketNo)));
            const loadId = ++loadIdRef.current;

            $ticket.getTicketDetails(ticketList, true).then((list: Issue[]) => {
                if (loadId !== loadIdRef.current) {
                    return;
                }
                const summary = list.reduce(
                    (obj, { key, fields: { summary, assignee, issuetype } }) => {
                        obj[key] = { summary, assignee: assignee?.displayName, issueTypeIcon: issuetype?.iconUrl, issueType: issuetype?.name };
                        return obj;
                    },
                    {} as Record<string, TicketSummary>,
                );
                setTicketSummary(summary);

                const found = new Set(Object.keys(summary).map((key) => key.toUpperCase()));
                worklogData
                    .filter((w) => w.selected && !found.has(w.ticketNo.toUpperCase()))
                    .forEach((w) => {
                        w.selected = false;
                        w.disabled = true;
                        w.status = wlStatusInvalid;
                        w.error = t('worklogImport.error.ticketNotFound');
                    });
                setWorklogData([...worklogData]);
                setSelectedCount(getSelectedLogs(worklogData).length || '');
            }, (err: unknown) => {
                if (loadId !== loadIdRef.current) {
                    return;
                }
                const message = getErrorMessage(err, t('worklogImport.error.lookupFailed'));
                $message.error(message, t('worklogImport.message.bulkImport'));
                setTicketSummary({});
                worklogData
                    .filter((w) => w.selected)
                    .forEach((w) => {
                        w.selected = false;
                        w.disabled = true;
                        w.status = wlStatusError;
                        w.error = message;
                    });
                setWorklogData([...worklogData]);
                setSelectedCount('');
            });

            const initialSummary = ticketList.reduce(
                (obj, t) => {
                    obj[t] = { summary: language === 'es' ? 'Cargando...' : 'Loading...' };
                    return obj;
                },
                {} as Record<string, TicketSummary>,
            );

            setWorklogData(worklogData);
            setTicketSummary(initialSummary);
            setSelectAll(true);
            setSelectedCount(selectedWorklogs.length || '');
        },
        [getSelectedLogs, $ticket, $message, language, t],
    );

    const fileSelected = useCallback(async () => {
        const selector = fileSelectorRef.current;
        if (!selector) return;

        const file = selector.files?.[0];
        if (file) {
            setFileError('');
            if (!file.name.toLowerCase().endsWith('.xlsx')) {
                const message = t('worklogImport.message.invalidFile');
                setFileError(message);
                $message.warning(message);
                selector.value = '';
                return;
            }

            setIsReadingFile(true);
            try {
                const parsed = await readXlsxFile(file, 5000);
                const mappedHeaders = parsed.headers.map(transformHeader);
                const data = parsed.records.map(({ values }) =>
                    mappedHeaders.reduce<RawWorklog>((row, header, index) => {
                        if (header) row[header] = values[index] || '';
                        return row;
                    }, {}),
                );
                rawRowsRef.current = data;
                processData(data, dateOrder);
            } catch (err) {
                const message = err instanceof Error ? err.message : t('worklogImport.message.invalidFile');
                setFileError(message);
                $message.warning(message);
            } finally {
                setIsReadingFile(false);
            }
        }
        selector.value = '';
    }, [transformHeader, processData, $message, dateOrder, t]);

    const dateOrderChanged = useCallback(
        (order: ImportDateOrder) => {
            setDateOrder(order);
            if (rawRowsRef.current) {
                processData(rawRowsRef.current, order);
            }
        },
        [processData],
    );

    const uploadWorklog = useCallback(async (log: WorklogRow) => {
        const { ticketNo, startDate, timespent, comment } = log;

        log.disabled = true;
        log.status = 'Uploading...';
        setWorklogData((prev) => (prev ? [...prev] : null));

        try {
            const wlId = await $worklog.upload(ticketNo, startDate as Date, $utils.formatSecs(timespent as number), comment);
            log.disabled = true;
            log.selected = false;
            log.status = 'Uploaded';
            log.worklogId = wlId.id;
            setWorklogData((prev) => (prev ? [...prev] : null));
        } catch (err) {
            // Keep failed rows selected so the user can retry them.
            log.disabled = false;
            log.selected = true;
            log.status = wlStatusError;
            log.error = getErrorMessage(err, t('worklogImport.error.uploadFailed'));
            setWorklogData((prev) => (prev ? [...prev] : null));
        }
    }, [$worklog, $utils, t]);

    const uploadSelectedWorklogs = useCallback(
        (selectedWorklogs: WorklogRow[]) => {
            const grouped = selectedWorklogs.reduce(
                (groups, w) => {
                    if (!groups[w.ticketNo]) groups[w.ticketNo] = [];
                    groups[w.ticketNo].push(w);
                    return groups;
                },
                {} as Record<string, WorklogRow[]>,
            );

            Object.values(grouped).forEach((wlList) => {
                $q.add(() => {
                    if (wlList.length === 1) {
                        return uploadWorklog(wlList[0]);
                    } else {
                        return wlList.reduce(async (promise, wl) => {
                            await promise;
                            return uploadWorklog(wl);
                        }, Promise.resolve());
                    }
                });
            });

            $q.start();
        },
        [$q, uploadWorklog],
    );

    const importWorklogs = useCallback(() => {
        if (!worklogData) return;

        const selectedWorklogs = worklogData.filter((w) => w.selected);

        setIsLoading(true);
        if (autoUpload) {
            uploadSelectedWorklogs(selectedWorklogs);
        } else {
            const savedWorklogs = selectedWorklogs.map((wl) => {
                const { ticketNo, startDate, timespent, comment } = wl;
                const hour = Math.floor((timespent as number) / (60 * 60));
                const mins = Math.floor(((timespent as number) % (60 * 60)) / 60);
                const ts = `${hour.pad(2)}:${mins.pad(2)}`;

                const entry = { ticketNo, dateStarted: startDate as Date, timeSpent: ts, description: comment };

                return $worklog.saveWorklog(entry).then(
                    (s) => {
                        wl.id = parseInt(s.id) || 0;
                        wl.selected = false;
                        wl.disabled = true;
                        wl.status = 'Imported. Not Uploaded';
                    },
                    (err: unknown) => {
                        // A failed local import remains available for retry.
                        wl.selected = true;
                        wl.disabled = false;
                        wl.status = wlStatusError;
                        wl.error = getErrorMessage(err, t('worklogImport.error.saveFailed'));
                    },
                );
            });

            Promise.all(savedWorklogs).then(() => {
                $message.info(t('worklogImport.message.importCompleted'));
                setWorklogData((prev) => (prev ? [...prev] : null));
                setSelectedCount(worklogData.filter((worklog) => worklog.selected).length || '');
                setIsLoading(false);
            });
        }
    }, [worklogData, autoUpload, uploadSelectedWorklogs, $worklog, $message, t]);

    const toggleAllRows = useCallback(() => {
        if (!worklogData) return;

        const newSelectAll = !selectAll;
        const status = newSelectAll ? wlStatusWillImport : wlStatusExcluded;

        const updated = worklogData.map((w) => {
            if (!w.disabled) {
                w.selected = newSelectAll;
                w.status = status;
            }
            return w;
        });

        setSelectAll(newSelectAll);
        setWorklogData(updated);
        setSelectedCount(getSelectedLogs(updated).length || '');
    }, [worklogData, selectAll, getSelectedLogs]);

    const toggleSelection = useCallback(
        (row: WorklogRow) => {
            if (!worklogData) return;

            row.selected = !row.selected;
            row.status = row.selected ? wlStatusWillImport : wlStatusExcluded;

            setWorklogData([...worklogData]);
            setSelectedCount(getSelectedLogs(worklogData).length || '');
        },
        [worklogData, getSelectedLogs],
    );

    const downloadTemplate = useCallback(() => {
        return downloadXlsx(getWorklogTemplateRows(), 'sample_worklog', 'Worklogs');
    }, []);

    const clearWorklogs = useCallback(() => {
        $q.reset();
        setIsLoading(false);
        setSelectedCount('');
        setWorklogData(null);
        setTicketSummary({});
        setSelectAll(false);
        rawRowsRef.current = null;
    }, [$q]);

    const formatDate = useCallback(
        (value: Date | string) => {
            if (value instanceof Date) {
                return $userutils.formatDateTime(value);
            }
            return value;
        },
        [$userutils],
    );

    const formatTimespent = useCallback(
        (value: number | string) => {
            if (typeof value === 'number') {
                return $utils.formatSecs(value);
            }
            return value;
        },
        [$utils],
    );

    return (
        <div className="bulk-import-worklog-page">
            <WorklogPageHeader
                isLoading={isLoading || isReadingFile}
                dateOrder={dateOrder}
                onDateOrderChange={dateOrderChanged}
                onDownloadTemplate={downloadTemplate}
                onUploadClick={() => fileSelectorRef.current?.click()}
                fileSelectorProps={{ ref: fileSelectorRef, onChange: fileSelected }}
            />

            {isReadingFile && (
                <div className="mx-4 sm:mx-6 mt-4 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700 dark:border-blue-800 dark:bg-blue-950/30 dark:text-blue-300">
                    <i className="fa fa-spinner fa-spin mr-2" /> Reading XLSX file...
                </div>
            )}
            {!!fileError && (
                <div className="mx-4 sm:mx-6 mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/30 dark:text-red-300">
                    <i className="fa fa-exclamation-circle mr-2" /> {fileError}
                </div>
            )}

            {worklogData ? (
                <div className="import-content">
                    <div className="table-container">
                        <ScrollableTable dataset={worklogData} className="w-full" height="100%">
                            <THead>
                                <TRow>
                                    <Column className="w-10 min-w-10" noExport>
                                        <Checkbox checked={selectAll} onChange={toggleAllRows} />
                                    </Column>
                                    <Column sortBy="ticketNo">{t('worklogImport.column.ticket')}</Column>
                                    <Column>{t('worklogImport.column.issueType')}</Column>
                                    <Column>{t('worklogImport.column.summary')}</Column>
                                    <Column sortBy="startDate">{t('worklogImport.column.logDate')}</Column>
                                    <Column sortBy="timespent">{t('worklogImport.column.timespent')}</Column>
                                    <Column>{t('worklogImport.column.comment')}</Column>
                                    <Column>{t('worklogImport.column.assignee')}</Column>
                                    <Column sortBy="status">{t('worklogImport.column.status')}</Column>
                                </TRow>
                            </THead>
                            <TBody>
                                {(row: WorklogRow, i: number) => {
                                    const rawTicket = ticketSummary[row.ticketNo] || null;
                                    const ticket = rawTicket || { summary: t('worklogImport.status.unavailable') };

                                    return (
                                        <WorklogTableRow
                                            key={i}
                                            row={row}
                                            index={i}
                                            ticket={ticket}
                                            hasTicketInfo={!!rawTicket}
                                            ticketUrl={$userutils.getTicketUrl(row.ticketNo) || ''}
                                            worklogUrl={$userutils.getWorklogUrl(row.ticketNo, row.worklogId!)}
                                            formattedDate={formatDate(row.startDate)}
                                            formattedTimespent={formatTimespent(row.timespent)}
                                            onToggle={() => toggleSelection(row)}
                                        />
                                    );
                                }}
                            </TBody>
                            <NoDataRow span={9}>
                                {t('worklogImport.noData.before')} (<i className="fa fa-upload" />){' '}
                                <span className="text-blue-600 cursor-pointer hover:underline" onClick={downloadTemplate}>
                                    {t('worklogImport.noData.link')}
                                </span>{' '}
                                {t('worklogImport.noData.after')}
                            </NoDataRow>
                        </ScrollableTable>
                    </div>

                    <WorklogActionBar
                        autoUpload={autoUpload}
                        isLoading={isLoading}
                        selectedCount={selectedCount}
                        onAutoUploadChange={setAutoUpload}
                        onClear={clearWorklogs}
                        onImport={importWorklogs}
                    />
                </div>
            ) : (
                <div className="empty-state-wrapper">
                    <WorklogEmptyState onDownloadTemplate={downloadTemplate} onUploadClick={() => fileSelectorRef.current?.click()} />
                </div>
            )}
        </div>
    );
}
