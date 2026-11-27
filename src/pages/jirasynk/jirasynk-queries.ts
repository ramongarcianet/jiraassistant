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
    return user.accountId || user.name || user.key || user.emailAddress || user.displayName || '';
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

export function buildDailyJql(filters: JiraSynkFilters, user: JiraSynkUser): string {
    const date = requireDate(filters.startDate, 'La fecha');
    return `${projectPrefix(filters.projectKey)}worklogAuthor = ${quoted(requireUser(user))} AND worklogDate = ${quoted(date)}`;
}

export function buildRangeJql(filters: JiraSynkFilters, user: JiraSynkUser): string {
    const start = requireDate(filters.startDate, 'La fecha inicial');
    const end = requireDate(filters.endDate, 'La fecha final');
    return `${projectPrefix(filters.projectKey)}worklogAuthor = ${quoted(requireUser(user))} AND worklogDate >= ${quoted(start)} AND worklogDate <= ${quoted(end)}`;
}

export function buildCapacityJql(filters: JiraSynkFilters, user: JiraSynkUser): string {
    const minDate = requireDate(filters.capacityMinCreated || '2025-01-01', 'La fecha mínima');
    return `${projectPrefix(filters.projectKey)}assignee = ${quoted(requireUser(user))} AND statusCategory != Done AND created >= ${quoted(minDate)} ORDER BY key ASC`;
}

export function buildVacationJql(filters: JiraSynkFilters, user: JiraSynkUser): string {
    const start = requireDate(filters.startDate, 'La fecha inicial');
    const end = requireDate(filters.endDate, 'La fecha final');
    return `${projectPrefix(filters.projectKey)}issuetype = ${quoted('Sub-Absence')} AND worklogAuthor = ${quoted(requireUser(user))} AND worklogDate >= ${quoted(start)} AND worklogDate <= ${quoted(end)} ORDER BY key ASC`;
}
