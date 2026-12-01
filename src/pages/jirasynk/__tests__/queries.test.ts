import { describe, expect, it } from 'vitest';

import { buildCapacityJql, buildDailyJql, buildNonOperationalJql, buildRangeJql, buildVacationJql, escapeJqlValue, validateProjectKey } from '../jirasynk-queries';
import type { JiraSynkFilters, JiraSynkUser } from '../types';

const user: JiraSynkUser = { accountId: 'abc"\\123' };
const filters: JiraSynkFilters = { projectKey: 'pro_1', startDate: '2026-11-01', endDate: '2026-11-30', users: [user], includeCurrentUser: false, capacityMinCreated: '2025-01-01' };

describe('JiraSynk JQL', () => {
    it('escapa comillas y barras invertidas', () => expect(escapeJqlValue('a"\\b')).toBe('a\\"\\\\b'));
    it('valida el proyecto', () => { expect(validateProjectKey('abc_1')).toBe('ABC_1'); expect(() => validateProjectKey('ABC OR 1=1')).toThrow(); });
    it('genera el JQL diario con proyecto y todos los usuarios seleccionados', () =>
        expect(buildDailyJql({ ...filters, users: [user, { name: 'user2' }] }, [user, { name: 'user2' }])).toBe(
            'project = "PRO_1" AND worklogAuthor in ("abc\\"\\\\123", "user2") AND worklogDate = "2026-11-01"',
        ));
    it('omite el proyecto opcional', () =>
        expect(buildDailyJql({ ...filters, projectKey: '' }, user)).toBe('worklogAuthor in ("abc\\"\\\\123") AND worklogDate = "2026-11-01"'));
    it('genera el JQL por rango incluyendo los usuarios', () =>
        expect(buildRangeJql(filters, user)).toContain(
            'worklogAuthor in ("abc\\"\\\\123") AND worklogDate >= "2026-11-01" AND worklogDate <= "2026-11-30"',
        ));
    it('agrega el tipo no operativo sin omitir proyecto, usuarios ni fechas', () =>
        expect(buildNonOperationalJql(filters, [user, { name: 'user2' }])).toBe(
            'project = "PRO_1" AND issuetype = "No Operativa" AND worklogAuthor in ("abc\\"\\\\123", "user2") AND worklogDate >= "2026-11-01" AND worklogDate <= "2026-11-30"',
        ));
    it('genera el JQL de cargabilidad con todos los asignados y la fecha mínima configurada', () => {
        const users = [user, { name: 'user2' }];
        expect(buildCapacityJql(filters, users)).toBe(
            'project = "PRO_1" AND assignee in ("abc\\"\\\\123", "user2") AND statusCategory != Done AND created >= "2025-01-01" ORDER BY key ASC',
        );
    });
    it('genera el JQL de vacaciones', () => expect(buildVacationJql(filters, user)).toContain('issuetype = "Sub-Absence"'));
});
