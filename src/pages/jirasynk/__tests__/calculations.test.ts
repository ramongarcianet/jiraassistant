import { describe, expect, it } from 'vitest';

import { addWorkingDays, authorsMatch, buildCapacityRow, calculateEstimate, classifyFlow, countWorkingDays, discoverCustomFields, filterVacationRows, groupRangeRows, isNonOperational, parseJiraEstimate, protectExcelFormula } from '../jirasynk-calculations';
import type { JiraSynkReportRow, VacationRow } from '../types';

describe('cálculos JiraSynk', () => {
    it('compara todas las identidades de autor', () => { expect(authorsMatch({ accountId: 'A1' }, { name: 'x', accountId: 'a1' })).toBe(true); expect(authorsMatch({ emailAddress: 'A@B.COM' }, { emailAddress: 'a@b.com' })).toBe(true); });
    it('convierte estimaciones Jira', () => { expect(parseJiraEstimate('1d 2h 30m')).toBe(10.5); expect(parseJiraEstimate(7200)).toBe(2); });
    it('calcula desviación, progreso y estado', () => { const result = calculateEstimate(8, 6, 4); expect(result.deviationHours).toBe(2); expect(result.deviationPercent).toBe(25); expect(result.progressPercent).toBe(60); expect(result.status).toBe('Riesgo'); expect(calculateEstimate(8, 9, 0).status).toBe('Excedido'); });
    it('clasifica el flujo ignorando acentos y mayúsculas', () => { expect(classifyFlow('BLOQUEADO')).toBe('Bloqueada'); expect(classifyFlow('Delivered')).toBe('Entregada'); expect(classifyFlow('En progreso')).toBe('En curso'); });
    it('detecta no operativas en tarea o padre', () => { expect(isNonOperational('No Operativa')).toBe(true); expect(isNonOperational('Task', 'NON-OPERATIONAL')).toBe(true); expect(isNonOperational('Task', 'Epic')).toBe(false); });
    it('suma y agrega días laborables', () => { expect(countWorkingDays(new Date('2026-11-23T12:00:00'), new Date('2026-11-29T12:00:00'))).toBe(5); expect(addWorkingDays(new Date('2026-11-27T12:00:00'), 1).getDay()).toBe(1); });
    it('calcula cargabilidad a nueve horas', () => { const result = buildCapacityRow('Ana', 'ana', [{ requestId: 'RITM1', issueKey: 'A-1', remainingHours: 18, components: 'API', expectedDate: '2026-12-01' }], new Date('2026-11-27T12:00:00')); expect(result.pendingDays).toBe(2); expect(result.plannedDays).toBe(2); });
    it('descubre campos personalizados normalizados', () => expect(discoverCustomFields([{ id: 'customfield_1', name: 'ID Peticion cliente' }, { id: 'customfield_2', name: 'Expected delivery date' }, { id: 'customfield_3', name: 'Tipologia de Ausencia' }])).toEqual({ requestFieldId: 'customfield_1', expectedDateFieldId: 'customfield_2', absenceTypologyFieldId: 'customfield_3' }));
    it('filtra vacaciones por tipología, mes y colaborador sin cambiar las filas originales', () => {
        const rows: VacationRow[] = [
            { collaborator: 'Ana', userId: 'ana', issueKey: 'A-1', summary: '', date: '2026-11-02', month: 'noviembre de 2026', workingDay: true, jiraStatus: 'En curso', type: 'Sub-Absence', absenceTypology: 'Vacation', usable: true },
            { collaborator: 'Ana', userId: 'ana', issueKey: 'A-2', summary: '', date: '2026-12-02', month: 'diciembre de 2026', workingDay: true, jiraStatus: 'En curso', type: 'Sub-Absence', absenceTypology: 'Festive', usable: true },
            { collaborator: 'Luis', userId: 'luis', issueKey: 'A-3', summary: '', date: '2026-11-03', month: 'noviembre de 2026', workingDay: true, jiraStatus: 'En curso', type: 'Sub-Absence', absenceTypology: 'Vacation', usable: true },
        ];

        expect(filterVacationRows(rows, { typology: 'Vacation', month: 'noviembre de 2026', userId: 'ana' }).map((row) => row.issueKey)).toEqual(['A-1']);
        expect(rows).toHaveLength(3);
    });
    it('protege fórmulas de Excel', () => { expect(protectExcelFormula('=SUM(A1)')).toBe("'=SUM(A1)"); expect(protectExcelFormula('texto')).toBe('texto'); });
    it('agrupa rango y ordena bloqueadas primero', () => {
        const base = { user: 'Ana', userId: 'ana', issueKey: 'A-1', summary: '', parentKey: 'P-1', parentSummary: '', component: 'API', issueType: 'Task', loggedHours: 1, dueDate: '', jiraStatus: '', classification: 'En curso', comments: '', originalHours: 0, executedHours: 0, remainingHours: 0, projectedHours: 0, deviationHours: 0, deviationPercent: null, progressPercent: 0, status: '-' } satisfies JiraSynkReportRow;
        const result = groupRangeRows([{ ...base }, { ...base, issueKey: 'A-2', loggedHours: 2, classification: 'Bloqueada' }], false);
        expect(result).toHaveLength(1); expect(result[0].loggedHours).toBe(3);
        expect(groupRangeRows([{ ...base }], true)).toHaveLength(1);
    });
});
