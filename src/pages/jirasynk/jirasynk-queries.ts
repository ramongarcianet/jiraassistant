import type { JiraSynkFilters, JiraSynkUser } from './types';

const projectKeyPattern = /^[A-Z][A-Z0-9_]*$/i;

export function escapeJqlValue(value: string): string {
    return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

export function validateProjectKey(projectKey?: string): string {
    const value = (projectKey || '').trim();
    if (!value) return '';
    if (!projectKeyPattern.test(value)) throw new Error('La clave del proyecto no es válida.');
    return value.toUpperCase();
}

export function getJiraUserId(user: JiraSynkUser): string {
    // Jira Server/Data Center expects the legacy username while Jira Cloud
    // expects the accountId. Prefer name when both are present; callers can
    // retry the remaining compatible identifiers when a search has no rows.
    return user.name || user.accountId || user.key || user.emailAddress || user.displayName || '';
}

function quoted(value: string): string {
    return `"${escapeJqlValue(value)}"`;
}

function projectPrefix(projectKey?: string): string {
    const project = validateProjectKey(projectKey);
    return project ? `project = ${quoted(project)} AND ` : '';
}

function requireDate(value: string, label: string): string {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error(`${label} no es válida.`);
    return value;
}

function requireUser(user: JiraSynkUser): string {
    const id = getJiraUserId(user);
    if (!id) throw new Error('El usuario no tiene un identificador compatible con Jira.');
    return id;
}

function requireUsers(users: JiraSynkUser | JiraSynkUser[], field: 'assignee' | 'worklogAuthor' = 'worklogAuthor'): string {
    const identifiers = [...new Set((Array.isArray(users) ? users : [users]).map(requireUser))];
    if (!identifiers.length) throw new Error('Selecciona al menos un usuario en User Groups.');
    return `${field} in (${identifiers.map(quoted).join(', ')})`;
}

export function buildDailyJql(filters: JiraSynkFilters, users: JiraSynkUser | JiraSynkUser[]): string {
    const date = requireDate(filters.startDate, 'La fecha');
    return `${projectPrefix(filters.projectKey)}${requireUsers(users)} AND worklogDate = ${quoted(date)}`;
}

export function buildRangeJql(filters: JiraSynkFilters, users: JiraSynkUser | JiraSynkUser[]): string {
    const start = requireDate(filters.startDate, 'La fecha inicial');
    const end = requireDate(filters.endDate, 'La fecha final');
    return `${projectPrefix(filters.projectKey)}${requireUsers(users)} AND worklogDate >= ${quoted(start)} AND worklogDate <= ${quoted(end)}`;
}

export function buildNonOperationalJql(filters: JiraSynkFilters, users: JiraSynkUser | JiraSynkUser[]): string {
    const start = requireDate(filters.startDate, 'La fecha inicial');
    const end = requireDate(filters.endDate, 'La fecha final');
    return `${projectPrefix(filters.projectKey)}issuetype = ${quoted('No Operativa')} AND ${requireUsers(users)} AND worklogDate >= ${quoted(start)} AND worklogDate <= ${quoted(end)}`;
}

export function buildCapacityJql(filters: JiraSynkFilters, users: JiraSynkUser | JiraSynkUser[]): string {
    const minDate = requireDate(filters.capacityMinCreated, 'La fecha mínima de creación');
    return `${projectPrefix(filters.projectKey)}${requireUsers(users, 'assignee')} AND statusCategory != Done AND created >= ${quoted(minDate)} ORDER BY key ASC`;
}

export function buildVacationJql(filters: JiraSynkFilters, users: JiraSynkUser | JiraSynkUser[]): string {
    const start = requireDate(filters.startDate, 'La fecha inicial');
    const end = requireDate(filters.endDate, 'La fecha final');
    return `${projectPrefix(filters.projectKey)}${requireUsers(users)} AND issuetype = ${quoted('Sub-Absence')} AND worklogDate >= ${quoted(start)} AND worklogDate <= ${quoted(end)} ORDER BY key ASC`;
}
