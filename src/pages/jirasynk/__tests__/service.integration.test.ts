import * as Excel from 'exceljs';
import { describe, expect, it, vi } from 'vitest';

import { deleteOwnWorklogs, findDeleteMatches, generateCapacityReport, generateVacationReport, generateWorklogReport, parseBulkWorklogWorkbook, runWithConcurrency, uploadDraftRows, validateDraftIssues, type JiraSynkDependencies } from '../jirasynk-service';
import type { JiraSynkFilters, WorklogDeleteMatch, WorklogDraftRow } from '../types';

function deps(overrides: Partial<JiraSynkDependencies> = {}): JiraSynkDependencies {
    return {
        jira: { searchTickets: vi.fn().mockResolvedValue([]), getWorklogs: vi.fn().mockResolvedValue({ worklogs: [] }), getCustomFields: vi.fn().mockResolvedValue([]) },
        worklog: { upload: vi.fn().mockResolvedValue({ id: '1' }) }, ajax: { delete: vi.fn().mockResolvedValue({}) }, ...overrides,
    };
}

describe('integración JiraSynk con mocks', () => {
    it('importa la misma plantilla XLSX del importador de worklogs', async () => {
        const book = new Excel.Workbook(); const sheet = book.addWorksheet('Worklogs');
        sheet.addRow(['Ticket No', 'Start Date', 'Timespent', 'Comment']); sheet.addRow(['ABC-1', '27-Nov-2026 09:30:00', '1h 30m', 'Trabajo']);
        const buffer = await book.xlsx.writeBuffer(); const file = new File([buffer], 'worklogs.xlsx');
        const rows = await parseBulkWorklogWorkbook(file); expect(rows[0]).toMatchObject({ issueKey: 'ABC-1', date: '2026-11-27', hours: 1.5, description: 'Trabajo' });
    });
    it('valida incidencias y registra la vista previa', async () => {
        const api = deps(); vi.mocked(api.jira.searchTickets).mockResolvedValue([{ key: 'ABC-1' }]);
        const rows: WorklogDraftRow[] = [{ row: 2, issueKey: 'ABC-1', date: '2026-11-27', hours: 1.5, description: 'x', selected: true, status: 'Pendiente' }];
        const valid = await validateDraftIssues(api, rows); await uploadDraftRows(api, valid, '07:45', () => {});
        expect(valid[0].status).toBe('Registrado');
        const started = vi.mocked(api.worklog.upload).mock.calls[0][1];
        expect(started.getHours()).toBe(7); expect(started.getMinutes()).toBe(45);
        expect(api.worklog.upload).toHaveBeenCalledWith('ABC-1', expect.any(Date), '1h 30m', 'x');
    });
    it('limita la concurrencia', async () => {
        let active = 0; let maximum = 0;
        await runWithConcurrency([1,2,3,4,5,6,7,8], 4, async () => { active++; maximum = Math.max(maximum, active); await new Promise((resolve) => setTimeout(resolve, 2)); active--; });
        expect(maximum).toBeLessThanOrEqual(4);
    });
    it('revalida autor y fecha del reporte localmente', async () => {
        const api = deps(); vi.mocked(api.jira.searchTickets).mockResolvedValue([{ key: 'ABC-1', fields: { summary: 'Tarea', status: { name: 'En curso' }, issuetype: { name: 'Task' }, timetracking: {} } }]);
        vi.mocked(api.jira.getWorklogs).mockResolvedValue({ worklogs: [{ id: '1', started: '2026-11-27T09:00:00.000+0000', timeSpentSeconds: 3600, author: { accountId: 'me' }, comment: 'ok' }, { id: '2', started: '2026-11-26T09:00:00.000+0000', timeSpentSeconds: 3600, author: { accountId: 'me' } }] });
        const filters: JiraSynkFilters = { startDate: '2026-11-27', endDate: '2026-11-27', users: [{ accountId: 'me' }], includeCurrentUser: false, capacityMinCreated: '2025-01-01' };
        const rows = await generateWorklogReport(api, filters, 'daily'); expect(rows).toHaveLength(1); expect(rows[0].loggedHours).toBe(1);
    });
    it('busca incidencias No Operativa con el JQL del rango y conserva sus worklogs', async () => {
        const api = deps();
        const filters: JiraSynkFilters = {
            projectKey: 'ABC',
            startDate: '2026-09-01',
            endDate: '2026-09-18',
            users: [{ name: 'usuario1' }, { name: 'usuario2' }],
            includeCurrentUser: false,
            capacityMinCreated: '2025-01-01',
        };
        vi.mocked(api.jira.searchTickets).mockResolvedValue([{
            key: 'ABC-4',
            fields: {
                summary: 'Tarea no operativa',
                issuetype: { name: 'No Operativa' },
                status: { name: 'En curso' },
                timetracking: {},
                worklog: {
                    total: 1,
                    worklogs: [{ id: '1', started: '2026-09-10T09:00:00.000+0000', timeSpentSeconds: 3600, author: { name: 'usuario2' } }],
                },
            },
        }]);

        const rows = await generateWorklogReport(api, filters, 'non-operational');

        expect(api.jira.searchTickets).toHaveBeenCalledWith(
            'project = "ABC" AND issuetype = "No Operativa" AND worklogAuthor in ("usuario1", "usuario2") AND worklogDate >= "2026-09-01" AND worklogDate <= "2026-09-18"',
            expect.arrayContaining(['key', 'summary', 'parent', 'timetracking', 'worklog', 'status']),
            undefined,
            expect.objectContaining({ ignoreWarnings: true }),
        );
        expect(rows.map((row) => [row.issueKey, row.userId, row.loggedHours])).toEqual([['ABC-4', 'usuario2', 1]]);
    });
    it('encuentra el worklog del ejemplo cuando su autor no es el primer usuario seleccionado', async () => {
        const api = deps();
        const users = [
            { name: 'jlimachi', displayName: 'Jorge Limachi' },
            { name: 'jvinceso', displayName: 'Jose Alexander Vinces Ortiz' },
            { name: 'wsotogom', displayName: 'Wilson Sotogom' },
        ];
        vi.mocked(api.jira.searchTickets).mockResolvedValue([
            {
                key: 'DGEDIAL3-15888',
                fields: {
                    summary: 'Unpaid Licence',
                    status: { name: 'En curso' },
                    issuetype: { name: 'Task' },
                    timetracking: {
                        originalEstimateSeconds: 60000,
                        timeSpentSeconds: 18000,
                        remainingEstimateSeconds: 42000,
                    },
                    worklog: {
                        total: 1,
                        worklogs: [
                            {
                                id: '1',
                                started: '2026-12-01T09:00:00.000+0000',
                                timeSpentSeconds: 18000,
                                author: { name: 'jvinceso' },
                            },
                        ],
                    },
                },
            },
        ]);
        const filters: JiraSynkFilters = {
            projectKey: 'DGEDIAL3',
            startDate: '2026-12-01',
            endDate: '2026-12-01',
            users,
            includeCurrentUser: false,
            capacityMinCreated: '2025-01-01',
        };

        const rows = await generateWorklogReport(api, filters, 'daily');

        expect(api.jira.searchTickets).toHaveBeenCalledWith(
            'project = "DGEDIAL3" AND worklogAuthor in ("jlimachi", "jvinceso", "wsotogom") AND worklogDate = "2026-12-01"',
            expect.arrayContaining(['key', 'summary', 'parent', 'timetracking', 'worklog', 'status']),
            undefined,
            expect.objectContaining({ ignoreWarnings: true }),
        );
        expect(rows.map((row) => [row.user, row.loggedHours])).toEqual([
            ['Jose Alexander Vinces Ortiz', 5],
        ]);
    });
    it('consulta cargabilidad con todos los asignados y agrupa las estimaciones pendientes', async () => {
        const api = deps();
        const users = [{ name: 'user1', displayName: 'Usuario 1' }, { name: 'user2', displayName: 'Usuario 2' }];
        vi.mocked(api.jira.searchTickets).mockResolvedValue([{
            key: 'ABC-2',
            fields: {
                summary: 'Pendiente',
                assignee: { name: 'user2', displayName: 'Usuario 2' },
                issuetype: { name: 'Task' },
                status: { name: 'En curso' },
                timetracking: { remainingEstimateSeconds: 18 * 3600 },
            },
        }]);
        const filters: JiraSynkFilters = {
            projectKey: 'ABC',
            startDate: '2026-12-01',
            endDate: '2026-12-01',
            users,
            includeCurrentUser: false,
            capacityMinCreated: '2025-01-01',
        };

        const rows = await generateCapacityReport(api, filters);

        expect(api.jira.searchTickets).toHaveBeenCalledWith(
            'project = "ABC" AND assignee in ("user1", "user2") AND statusCategory != Done AND created >= "2025-01-01" ORDER BY key ASC',
            expect.arrayContaining(['key', 'summary', 'parent', 'timetracking', 'status', 'components', 'duedate', 'assignee', 'issuetype']),
            undefined,
            { ignoreWarnings: true },
        );
        expect(rows.map((row) => [row.userId, row.totalRemainingHours])).toEqual([['user1', 0], ['user2', 18]]);
    });
    it('incluye la tipología de ausencia en las filas sin cambiar el JQL del reporte', async () => {
        const api = deps();
        const user = { accountId: 'ana', displayName: 'Ana' };
        vi.mocked(api.jira.getCustomFields).mockResolvedValue([{ id: 'customfield_123', name: 'Tipología de Ausencia' }]);
        vi.mocked(api.jira.searchTickets).mockResolvedValue([{
            key: 'ABC-3',
            fields: {
                summary: 'Vacaciones',
                issuetype: { name: 'Sub-Absence' },
                status: { name: 'Aprobado' },
                customfield_123: { value: 'Vacation' },
                worklog: {
                    total: 1,
                    worklogs: [{ id: '1', started: '2026-11-03T09:00:00.000+0000', timeSpentSeconds: 3600, author: { accountId: 'ana' } }],
                },
            },
        }]);
        const filters: JiraSynkFilters = {
            projectKey: 'ABC',
            startDate: '2026-11-01',
            endDate: '2026-11-30',
            users: [user],
            includeCurrentUser: false,
            capacityMinCreated: '2025-01-01',
        };

        const rows = await generateVacationReport(api, filters);

        expect(api.jira.searchTickets).toHaveBeenCalledWith(
            'project = "ABC" AND worklogAuthor in ("ana") AND issuetype = "Sub-Absence" AND worklogDate >= "2026-11-01" AND worklogDate <= "2026-11-30" ORDER BY key ASC',
            expect.arrayContaining(['key', 'summary', 'assignee', 'status', 'issuetype', 'worklog', 'customfield_123']),
            undefined,
            expect.objectContaining({ ignoreWarnings: true }),
        );
        expect(rows[0].absenceTypology).toBe('Vacation');
    });
    it('solo encuentra y elimina worklogs del usuario autenticado', async () => {
        const api = deps(); vi.mocked(api.jira.getWorklogs).mockResolvedValue({ worklogs: [{ id: '10', started: '2026-11-27T09:00:00Z', timeSpentSeconds: 3600, author: { accountId: 'me', displayName: 'Yo' }, comment: 'borrar' }, { id: '11', started: '2026-11-27T09:00:00Z', timeSpentSeconds: 3600, author: { accountId: 'other' }, comment: 'borrar' }] });
        const request: WorklogDraftRow = { row: 2, issueKey: 'ABC-1', date: '2026-11-27', hours: 0, description: 'una descripción diferente', selected: true, status: 'Pendiente' };
        const matches = await findDeleteMatches(api, [request], { accountId: 'me' }); expect(matches.map((row) => row.worklogId)).toEqual(['10']);
        await deleteOwnWorklogs(api, matches as WorklogDeleteMatch[], { accountId: 'me' }, () => {}); expect(api.ajax.delete).toHaveBeenCalledOnce();
    });
});
