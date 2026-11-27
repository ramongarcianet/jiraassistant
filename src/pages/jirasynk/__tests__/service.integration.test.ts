import * as Excel from 'exceljs';

import { describe, expect, it, vi } from 'vitest';

import { deleteOwnWorklogs, findDeleteMatches, generateWorklogReport, parseBulkWorklogWorkbook, runWithConcurrency, uploadDraftRows, validateDraftIssues, type JiraSynkDependencies } from '../jirasynk-service';
import type { JiraSynkFilters, WorklogDeleteMatch, WorklogDraftRow } from '../types';

function deps(overrides: Partial<JiraSynkDependencies> = {}): JiraSynkDependencies {
    return {
        jira: { searchTickets: vi.fn().mockResolvedValue([]), getWorklogs: vi.fn().mockResolvedValue({ worklogs: [] }), getCustomFields: vi.fn().mockResolvedValue([]) },
        worklog: { upload: vi.fn().mockResolvedValue({ id: '1' }) }, ajax: { delete: vi.fn().mockResolvedValue({}) }, ...overrides,
    };
}

describe('integración JiraSynk con mocks', () => {
    it('importa la hoja XLSX obligatoria', async () => {
        const book = new Excel.Workbook(); const sheet = book.addWorksheet('RegistroIncurridosTarea');
        sheet.addRow(['Tarea', 'Fecha', 'Horas', 'Descripcion']); sheet.addRow(['ABC-1', '27/11/2026', '1,5h', 'Trabajo']);
        const buffer = await book.xlsx.writeBuffer(); const file = new File([buffer], 'worklogs.xlsx');
        const rows = await parseBulkWorklogWorkbook(file); expect(rows[0]).toMatchObject({ issueKey: 'ABC-1', date: '2026-11-27', hours: 1.5 });
    });
    it('valida incidencias y registra la vista previa', async () => {
        const api = deps(); vi.mocked(api.jira.searchTickets).mockResolvedValue([{ key: 'ABC-1' }]);
        const rows: WorklogDraftRow[] = [{ row: 2, issueKey: 'ABC-1', date: '2026-11-27', hours: 1, description: 'x', selected: true, status: 'Pendiente' }];
        const valid = await validateDraftIssues(api, rows); await uploadDraftRows(api, valid, '09:00', () => {});
        expect(valid[0].status).toBe('Registrado'); expect(api.worklog.upload).toHaveBeenCalledOnce();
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
    it('solo encuentra y elimina worklogs del usuario autenticado', async () => {
        const api = deps(); vi.mocked(api.jira.getWorklogs).mockResolvedValue({ worklogs: [{ id: '10', started: '2026-11-27T09:00:00Z', timeSpentSeconds: 3600, author: { accountId: 'me', displayName: 'Yo' }, comment: 'borrar' }, { id: '11', started: '2026-11-27T09:00:00Z', timeSpentSeconds: 3600, author: { accountId: 'other' }, comment: 'borrar' }] });
        const request: WorklogDraftRow = { row: 2, issueKey: 'ABC-1', date: '2026-11-27', hours: 0, description: 'borrar', selected: true, status: 'Pendiente' };
        const matches = await findDeleteMatches(api, [request], { accountId: 'me' }); expect(matches.map((row) => row.worklogId)).toEqual(['10']);
        await deleteOwnWorklogs(api, matches as WorklogDeleteMatch[], { accountId: 'me' }, () => {}); expect(api.ajax.delete).toHaveBeenCalledOnce();
    });
});
