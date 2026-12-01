import * as Excel from 'exceljs';

import { parseImportDate, parseTimespent } from '@utils';

import { fieldMapping } from '../bulk-import/worklog/worklog-utils';
import { readXlsxFile } from '../bulk-import/xlsx';

import { calculateEstimate, authorsMatch, buildCapacityRow, classifyFlow, discoverCustomFields, isNonOperational } from './jirasynk-calculations';
import { buildCapacityJql, buildDailyJql, buildNonOperationalJql, buildRangeJql, buildVacationJql, getJiraUserId } from './jirasynk-queries';
import type {
    CapacityDetail,
    CapacityRow,
    JiraSynkFilters,
    JiraSynkReportRow,
    JiraSynkUser,
    VacationRow,
    WorklogDeleteMatch,
    WorklogDraftRow,
} from './types';

export interface JiraSynkDependencies {
    jira: {
        searchTickets: (jql: string, fields?: string[], token?: string, opts?: Record<string, unknown>) => Promise<any[]>;
        getWorklogs: (key: string, start?: Date, end?: Date) => Promise<{ worklogs?: any[] }>;
        getCustomFields: () => Promise<any[]>;
    };
    worklog: {
        upload: (key: string, started: Date, timeSpent: string, comment: string) => Promise<any>;
    };
    ajax: {
        delete: (url: string, ...params: any[]) => Promise<any>;
    };
    userutils?: { getTicketUrl: (key: string) => string | undefined };
}

const reportFields = ['key', 'summary', 'parent', 'timetracking', 'worklog', 'status', 'components', 'duedate', 'assignee', 'issuetype'];

async function enrichParentFields(deps: JiraSynkDependencies, issues: any[]): Promise<void> {
    const keys = [...new Set(issues.map((issue) => issue.fields?.parent?.key).filter(Boolean))];
    if (!keys.length) return;
    const parents = await deps.jira.searchTickets(`key in (${keys.map((key) => `"${String(key).replace(/"/g, '\\"')}"`).join(', ')})`, ['key', 'summary', 'components', 'issuetype'], undefined, { ignoreWarnings: true });
    const byKey = new Map(parents.map((parent) => [parent.key, parent.fields || {}]));
    for (const issue of issues) {
        const parent = issue.fields?.parent;
        if (parent?.key && byKey.has(parent.key)) parent.fields = { ...(parent.fields || {}), ...byKey.get(parent.key) };
    }
}

function dateOnly(value: unknown): string {
    if (value instanceof Date) return value.toISOString().slice(0, 10);
    const text = String(value ?? '').trim();
    const match = text.match(/^\d{4}-\d{2}-\d{2}/);
    return match?.[0] || '';
}

function commentText(comment: unknown): string {
    if (typeof comment === 'string') return comment;
    if (!comment || typeof comment !== 'object') return '';
    const parts: string[] = [];
    const visit = (node: any) => {
        if (typeof node?.text === 'string') parts.push(node.text);
        if (Array.isArray(node?.content)) node.content.forEach(visit);
    };
    visit(comment);
    return parts.join(' ');
}

function issueHours(fields: any) {
    const tracking = fields.timetracking || {};
    const original = Number(tracking.originalEstimateSeconds ?? fields.timeoriginalestimate ?? 0) / 3600;
    const executed = Number(tracking.timeSpentSeconds ?? fields.timespent ?? 0) / 3600;
    const remaining = Number(tracking.remainingEstimateSeconds ?? fields.timeestimate ?? 0) / 3600;
    return calculateEstimate(original, executed, remaining);
}

async function loadUsableWorklogs(
    deps: JiraSynkDependencies,
    issue: any,
    user: JiraSynkUser,
    startDate: string,
    endDate: string,
): Promise<any[]> {
    const embedded = issue.fields?.worklog;
    const result = embedded?.worklogs?.length >= Number(embedded?.total || 0)
        ? embedded
        : await deps.jira.getWorklogs(issue.key, new Date(`${startDate}T00:00:00`), new Date(`${endDate}T23:59:59`));
    return (result?.worklogs || []).filter((worklog: any) => {
        const date = dateOnly(worklog.started);
        return date >= startDate && date <= endDate && Number(worklog.timeSpentSeconds) > 0 && authorsMatch(worklog.author, user);
    });
}

function toReportRow(deps: JiraSynkDependencies, issue: any, user: JiraSynkUser, worklogs: any[]): JiraSynkReportRow {
    const fields = issue.fields || {};
    const parent = fields.parent || {};
    const estimate = issueHours(fields);
    const loggedHours = worklogs.reduce((sum, worklog) => sum + Number(worklog.timeSpentSeconds || 0), 0) / 3600;
    const jiraStatus = fields.status?.name || '';
    return {
        user: user.displayName || user.emailAddress || getJiraUserId(user),
        userId: getJiraUserId(user),
        issueKey: issue.key,
        summary: fields.summary || '',
        parentKey: parent.key || '',
        parentSummary: parent.fields?.summary || parent.summary || '',
        component: fields.components?.[0]?.name || parent.fields?.components?.[0]?.name || 'Sin componente',
        issueType: fields.issuetype?.name || '',
        loggedHours,
        dueDate: fields.duedate || '',
        jiraStatus,
        classification: classifyFlow(jiraStatus),
        comments: worklogs.map((worklog) => commentText(worklog.comment)).filter(Boolean).join('\n'),
        issueUrl: deps.userutils?.getTicketUrl(issue.key),
        ...estimate,
    };
}

export async function generateWorklogReport(
    deps: JiraSynkDependencies,
    filters: JiraSynkFilters,
    mode: 'daily' | 'range' | 'non-operational',
): Promise<JiraSynkReportRow[]> {
    const rows: JiraSynkReportRow[] = [];
    const endDate = mode === 'daily' ? filters.startDate : filters.endDate;
    const issues = filters.users.length
        ? await deps.jira.searchTickets(
            mode === 'daily'
                ? buildDailyJql(filters, filters.users)
                : mode === 'non-operational'
                    ? buildNonOperationalJql(filters, filters.users)
                    : buildRangeJql(filters, filters.users),
            reportFields,
            undefined,
            {
                ignoreWarnings: true,
                worklogStartDate: new Date(`${filters.startDate}T00:00:00`),
                worklogEndDate: new Date(`${endDate}T23:59:59`),
            },
        )
        : [];
    await enrichParentFields(deps, issues);
    for (const user of filters.users) {
        for (const issue of issues) {
            const worklogs = await loadUsableWorklogs(deps, issue, user, filters.startDate, endDate);
            if (!worklogs.length) continue;
            const row = toReportRow(deps, issue, user, worklogs);
            const nonOperational = isNonOperational(row.issueType, issue.fields?.parent?.fields?.issuetype?.name);
            if ((mode === 'non-operational') === nonOperational) rows.push(row);
        }
    }
    return rows.sort((a, b) => a.user.localeCompare(b.user) || a.parentKey.localeCompare(b.parentKey) || a.issueKey.localeCompare(b.issueKey));
}

function findRitm(fields: any): string {
    for (const [key, value] of Object.entries(fields || {})) {
        if (key.startsWith('customfield_')) {
            const match = String(value ?? '').match(/RITM\d+/i);
            if (match) return match[0].toUpperCase();
        }
    }
    return String(fields?.summary || '').match(/RITM\d+/i)?.[0]?.toUpperCase() || '';
}

function customFieldText(value: unknown): string {
    if (Array.isArray(value)) return value.map(customFieldText).filter(Boolean).join(', ');
    if (typeof value === 'string' || typeof value === 'number') return String(value);
    if (value && typeof value === 'object') {
        const field = value as Record<string, unknown>;
        return customFieldText(field.value ?? field.name ?? field.displayName ?? field.key);
    }
    return '';
}

export async function generateCapacityReport(deps: JiraSynkDependencies, filters: JiraSynkFilters): Promise<CapacityRow[]> {
    const customFields = await deps.jira.getCustomFields();
    const discovery = discoverCustomFields(customFields);
    const extraFields = [discovery.requestFieldId, discovery.expectedDateFieldId].filter((value): value is string => !!value);
    const fields = ['key', 'summary', 'parent', 'timetracking', 'assignee', 'issuetype', 'status', 'components', 'duedate', 'created', ...extraFields];
    const rows: CapacityRow[] = [];
    const issues = filters.users.length
        ? await deps.jira.searchTickets(buildCapacityJql(filters, filters.users), fields, undefined, { ignoreWarnings: true })
        : [];
    await enrichParentFields(deps, issues);

    for (const user of filters.users) {
        const seen = new Set<string>();
        const details: CapacityDetail[] = [];
        for (const issue of issues) {
            const issueFields = issue.fields || {};
            if (!authorsMatch(issueFields.assignee, user)) continue;
            const parentFields = issueFields.parent?.fields || {};
            const remainingHours = Number(issueFields.timetracking?.remainingEstimateSeconds ?? issueFields.timeestimate ?? 0) / 3600;
            const key = `${issue.key}|${getJiraUserId(user)}`;
            if (seen.has(key) || remainingHours <= 0 || isNonOperational(issueFields.issuetype?.name, parentFields.issuetype?.name) || classifyFlow(issueFields.status?.name) === 'Bloqueada') continue;
            seen.add(key);
            const requestId = String(issueFields[discovery.requestFieldId || ''] || findRitm(issueFields) || issueFields.parent?.key || issue.key);
            const components = (parentFields.components?.length ? parentFields.components : issueFields.components || []).map((item: any) => item.name).join(', ') || 'Sin componente';
            details.push({
                requestId,
                issueKey: issue.key,
                issueUrl: deps.userutils?.getTicketUrl(issue.key),
                remainingHours,
                components,
                expectedDate: String(issueFields[discovery.expectedDateFieldId || ''] || issueFields.duedate || ''),
            });
        }
        rows.push(buildCapacityRow(user.displayName || getJiraUserId(user), getJiraUserId(user), details));
    }
    return rows.sort((a, b) => a.user.localeCompare(b.user));
}

export async function generateVacationReport(deps: JiraSynkDependencies, filters: JiraSynkFilters): Promise<VacationRow[]> {
    const rows: VacationRow[] = [];
    const seen = new Set<string>();
    const customFields = await deps.jira.getCustomFields();
    const typologyFieldId = discoverCustomFields(customFields).absenceTypologyFieldId;
    if (!typologyFieldId) throw new Error('No se encontró el campo Jira "Tipología de Ausencia".');
    const issues = filters.users.length
        ? await deps.jira.searchTickets(
            buildVacationJql(filters, filters.users),
            ['key', 'summary', 'assignee', 'status', 'issuetype', 'worklog', typologyFieldId],
            undefined,
            {
                ignoreWarnings: true,
                worklogStartDate: new Date(`${filters.startDate}T00:00:00`),
                worklogEndDate: new Date(`${filters.endDate}T23:59:59`),
            },
        )
        : [];
    for (const user of filters.users) {
        for (const issue of issues) {
            const worklogs = await loadUsableWorklogs(deps, issue, user, filters.startDate, filters.endDate);
            for (const worklog of worklogs) {
                const date = dateOnly(worklog.started);
                const unique = `${issue.key}|${getJiraUserId(user)}|${date}`;
                if (seen.has(unique)) continue;
                seen.add(unique);
                const parsed = new Date(`${date}T12:00:00`);
                rows.push({
                    collaborator: user.displayName || getJiraUserId(user), userId: getJiraUserId(user), issueKey: issue.key,
                    summary: issue.fields?.summary || '', date, month: parsed.toLocaleDateString('es-PE', { month: 'long', year: 'numeric' }),
                    workingDay: parsed.getDay() !== 0 && parsed.getDay() !== 6, jiraStatus: issue.fields?.status?.name || '',
                    type: issue.fields?.issuetype?.name || 'Sub-Absence', usable: true,
                    absenceTypology: customFieldText(issue.fields?.[typologyFieldId]),
                    issueUrl: deps.userutils?.getTicketUrl(issue.key),
                });
            }
        }
    }
    return rows.sort((a, b) => a.date.localeCompare(b.date) || a.collaborator.localeCompare(b.collaborator));
}

function excelDate(value: Excel.CellValue): string {
    if (value instanceof Date) {
        const year = value.getFullYear();
        const month = String(value.getMonth() + 1).padStart(2, '0');
        const day = String(value.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }
    const text = String(value ?? '').trim();
    const match = text.match(/^(\d{2})[/-](\d{2})[/-](\d{4})$/);
    if (match) return `${match[3]}-${match[2]}-${match[1]}`;
    return /^\d{4}-\d{2}-\d{2}$/.test(text) ? text : '';
}

async function loadWorkbook(file: File, sheetName: string): Promise<Excel.Worksheet> {
    const workbook = new Excel.Workbook();
    await workbook.xlsx.load(await file.arrayBuffer());
    const sheet = workbook.getWorksheet(sheetName);
    if (!sheet) throw new Error(`No se encontró la hoja obligatoria "${sheetName}".`);
    return sheet;
}

export async function parseBulkWorklogWorkbook(file: File): Promise<WorklogDraftRow[]> {
    const table = await readXlsxFile(file, 100);
    const legacyMapping: Record<string, string> = { tarea: 'ticketNo', fecha: 'startDate', horas: 'timespent', descripcion: 'comment' };
    const mappedHeaders = table.headers.map((header) => {
        const normalized = header.replace(/[ "._-]/g, '').toLowerCase();
        return fieldMapping[normalized] || legacyMapping[normalized] || '';
    });
    const required = ['ticketNo', 'startDate', 'timespent', 'comment'];
    if (required.some((field) => !mappedHeaders.includes(field))) {
        throw new Error('La plantilla debe contener las columnas: Ticket No, Start Date, Timespent y Comment.');
    }

    return table.records.map(({ line, values }) => {
        const data = mappedHeaders.reduce<Record<string, string>>((record, field, index) => {
            if (field) record[field] = values[index] || '';
            return record;
        }, {});
        const issueKey = (data.ticketNo || '').trim().toUpperCase();
        const dateText = (data.startDate || '').trim();
        let parsedDate = parseImportDate(dateText);
        if (parsedDate.ambiguous) parsedDate = parseImportDate(dateText, 'dmy');
        const dateValue = parsedDate.date;
        const date = dateValue
            ? `${dateValue.getFullYear()}-${String(dateValue.getMonth() + 1).padStart(2, '0')}-${String(dateValue.getDate()).padStart(2, '0')}`
            : '';
        const timeText = (data.timespent || '').trim();
        const legacyDecimalHours = /^(\d+(?:[.,]\d+)?)h$/i.exec(timeText);
        const hours = legacyDecimalHours ? Number(legacyDecimalHours[1].replace(',', '.')) : parseTimespent(timeText) / 3600;
        const description = (data.comment || '').trim();
        const errors: string[] = [];
        if (!/^[A-Z][A-Z0-9_]*-\d+$/.test(issueKey)) errors.push('Tarea inválida');
        if (!date) errors.push('Fecha inválida');
        if (!(hours > 0)) errors.push('El tiempo empleado debe ser mayor que 0');
        if (!description) errors.push('La descripción es obligatoria');
        const parsed = date ? new Date(`${date}T12:00:00`) : null;
        if (parsed && (parsed.getDay() === 0 || parsed.getDay() === 6)) errors.push('Se omiten sábados y domingos');
        return { row: line, issueKey, date, hours, description, selected: !errors.length, status: errors.length ? 'Error' : 'Pendiente', error: errors.join('. ') };
    });
}

export async function parseDeleteWorkbook(file: File): Promise<WorklogDraftRow[]> {
    const sheet = await loadWorkbook(file, 'EliminarIncurridos');
    const headers = ['Tarea', 'Fecha', 'Descripcion'];
    headers.forEach((header, index) => {
        if (String(sheet.getRow(1).getCell(index + 1).value || '').trim() !== header) throw new Error(`La columna ${index + 1} debe llamarse "${header}".`);
    });
    const rows: WorklogDraftRow[] = [];
    sheet.eachRow((row, rowNumber) => {
        if (rowNumber === 1) return;
        const issueKey = String(row.getCell(1).value || '').trim().toUpperCase();
        const date = excelDate(row.getCell(2).value);
        const description = String(row.getCell(3).value || '').trim();
        const error = !/^[A-Z][A-Z0-9_]*-\d+$/.test(issueKey) ? 'Tarea inválida' : !date ? 'Fecha inválida' : '';
        rows.push({ row: rowNumber, issueKey, date, hours: 0, description, selected: !error, status: error ? 'Error' : 'Pendiente', error });
    });
    return rows;
}

export async function validateDraftIssues(deps: JiraSynkDependencies, rows: WorklogDraftRow[]): Promise<WorklogDraftRow[]> {
    const keys = [...new Set(rows.filter((row) => row.selected).map((row) => row.issueKey))];
    if (!keys.length) return rows;
    const escaped = keys.map((key) => `"${key}"`).join(', ');
    const issues = await deps.jira.searchTickets(`key in (${escaped})`, ['key'], undefined, { ignoreWarnings: true });
    const found = new Set(issues.map((issue) => String(issue.key).toUpperCase()));
    return rows.map((row) => found.has(row.issueKey) || !row.selected ? { ...row, status: row.selected ? 'Válido' : row.status } : { ...row, selected: false, status: 'Error', error: 'La tarea no existe o no es accesible' });
}

export async function runWithConcurrency<T>(items: T[], limit: number, worker: (item: T) => Promise<void>): Promise<void> {
    let index = 0;
    const next = async (): Promise<void> => {
        const current = index++;
        if (current >= items.length) return;
        await worker(items[current]);
        await next();
    };
    await Promise.all(Array.from({ length: Math.min(limit, items.length) }, next));
}

export async function uploadDraftRows(deps: JiraSynkDependencies, rows: WorklogDraftRow[], startTime: string, onUpdate: () => void): Promise<void> {
    const [startHour, startMinute] = startTime.split(':').map(Number);
    if (!Number.isInteger(startHour) || !Number.isInteger(startMinute) || startHour < 0 || startHour > 23 || startMinute < 0 || startMinute > 59) {
        throw new Error('La hora de inicio predeterminada no es válida.');
    }
    await runWithConcurrency(rows.filter((row) => row.selected && row.status !== 'Error'), 4, async (row) => {
        row.status = 'Registrando';
        onUpdate();
        try {
            const totalMinutes = Math.round(row.hours * 60);
            const hourPart = Math.floor(totalMinutes / 60);
            const minutePart = totalMinutes % 60;
            const timeSpent = [hourPart ? `${hourPart}h` : '', minutePart ? `${minutePart}m` : ''].filter(Boolean).join(' ');
            const started = new Date(`${row.date}T00:00:00`);
            started.setHours(startHour, startMinute, 0, 0);
            await deps.worklog.upload(row.issueKey, started, timeSpent, row.description);
            row.status = 'Registrado';
            row.selected = false;
        } catch (error: any) {
            row.status = 'Error';
            row.error = error?.message || 'No se pudo registrar el worklog';
        }
        onUpdate();
    });
}

export async function findDeleteMatches(deps: JiraSynkDependencies, requests: WorklogDraftRow[], currentUser: JiraSynkUser): Promise<WorklogDeleteMatch[]> {
    const matches: WorklogDeleteMatch[] = [];
    for (const request of requests.filter((row) => row.selected)) {
        const result = await deps.jira.getWorklogs(request.issueKey, new Date(`${request.date}T00:00:00`), new Date(`${request.date}T23:59:59`));
        for (const worklog of result.worklogs || []) {
            const comment = commentText(worklog.comment);
            if (dateOnly(worklog.started) !== request.date || !authorsMatch(worklog.author, currentUser)) continue;
            matches.push({ ...request, worklogId: String(worklog.id), author: worklog.author?.displayName || getJiraUserId(worklog.author), seconds: Number(worklog.timeSpentSeconds || 0), comment, selected: true, status: 'Válido' });
        }
    }
    return matches;
}

export async function deleteOwnWorklogs(deps: JiraSynkDependencies, rows: WorklogDeleteMatch[], currentUser: JiraSynkUser, onUpdate: () => void): Promise<void> {
    for (const row of rows.filter((item) => item.selected)) {
        const refreshed = await deps.jira.getWorklogs(row.issueKey);
        const worklog = (refreshed.worklogs || []).find((item) => String(item.id) === row.worklogId);
        if (!worklog || !authorsMatch(worklog.author, currentUser)) {
            row.status = 'Error';
            row.error = 'El worklog ya no existe o no pertenece al usuario autenticado';
            onUpdate();
            continue;
        }
        try {
            await deps.ajax.delete('~/rest/api/2/issue/{0}/worklog/{1}', row.issueKey, row.worklogId);
            row.status = 'Registrado';
            row.selected = false;
        } catch (error: any) {
            row.status = 'Error';
            row.error = error?.message || 'No se pudo eliminar el worklog';
        }
        onUpdate();
    }
}
