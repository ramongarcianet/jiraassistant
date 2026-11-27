import { describe, expect, it } from 'vitest';

import { buildCapacityJql, buildDailyJql, buildRangeJql, buildVacationJql, escapeJqlValue, validateProjectKey } from '../jirasynk-queries';
import type { JiraSynkFilters, JiraSynkUser } from '../types';

const user: JiraSynkUser = { accountId: 'abc"\\123' };
const filters: JiraSynkFilters = { projectKey: 'pro_1', startDate: '2026-11-01', endDate: '2026-11-30', users: [user], includeCurrentUser: false, capacityMinCreated: '2025-01-01' };

describe('JiraSynk JQL', () => {
    it('escapa comillas y barras invertidas', () => expect(escapeJqlValue('a"\\b')).toBe('a\\"\\\\b'));
    it('valida el proyecto', () => { expect(validateProjectKey('abc_1')).toBe('ABC_1'); expect(() => validateProjectKey('ABC OR 1=1')).toThrow(); });
    it('genera el JQL diario con proyecto', () => expect(buildDailyJql(filters, user)).toBe('project = "PRO_1" AND worklogAuthor = "abc\\"\\\\123" AND worklogDate = "2026-11-01"'));
    it('omite el proyecto opcional', () => expect(buildDailyJql({ ...filters, projectKey: '' }, user)).toBe('worklogAuthor = "abc\\"\\\\123" AND worklogDate = "2026-11-01"'));
    it('genera el JQL por rango', () => expect(buildRangeJql(filters, user)).toContain('worklogDate >= "2026-11-01" AND worklogDate <= "2026-11-30"'));
    it('genera el JQL de cargabilidad', () => expect(buildCapacityJql(filters, user)).toContain('statusCategory != Done AND created >= "2025-01-01" ORDER BY key ASC'));
    it('genera el JQL de vacaciones', () => expect(buildVacationJql(filters, user)).toContain('issuetype = "Sub-Absence"'));
});
