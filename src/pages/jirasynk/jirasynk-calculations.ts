import type { CapacityDetail, CapacityRow, CustomFieldDiscovery, JiraSynkEstimate, JiraSynkReportRow, JiraSynkUser, VacationRow } from './types';

export function normalizeText(value: unknown): string {
    return String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

export function userIdentifiers(user?: JiraSynkUser | null): string[] {
    if (!user) return [];
    return [user.accountId, user.name, user.key, user.displayName, user.emailAddress]
        .filter((value): value is string => !!value)
        .map((value) => value.trim().toLowerCase());
}

export function authorsMatch(left?: JiraSynkUser | null, right?: JiraSynkUser | null): boolean {
    const leftIds = new Set(userIdentifiers(left));
    return userIdentifiers(right).some((id) => leftIds.has(id));
}

export function parseJiraEstimate(value: unknown): number {
    if (typeof value === 'number') return Number.isFinite(value) ? value / 3600 : 0;
    const text = String(value ?? '').trim().toLowerCase();
    if (!text) return 0;
    if (/^\d+(?:[.,]\d+)?$/.test(text)) return Number(text.replace(',', '.'));
    let hours = 0;
    for (const match of text.matchAll(/(\d+(?:[.,]\d+)?)\s*([hmd])/g)) {
        const amount = Number(match[1].replace(',', '.'));
        hours += match[2] === 'd' ? amount * 8 : match[2] === 'm' ? amount / 60 : amount;
    }
    return hours;
}

export function calculateEstimate(originalHours: number, executedHours: number, remainingHours: number): JiraSynkEstimate {
    const projectedHours = executedHours + remainingHours;
    const deviationHours = projectedHours - originalHours;
    const deviationPercent = originalHours > 0 ? (deviationHours / originalHours) * 100 : null;
    const progressPercent = projectedHours > 0 ? Math.min(100, (executedHours / projectedHours) * 100) : 0;
    let status: JiraSynkEstimate['status'] = 'En curso';
    if (originalHours <= 0) status = '-';
    else if (remainingHours <= 0 && executedHours > originalHours) status = 'Excedido';
    else if (remainingHours <= 0 && executedHours > 0) status = 'Completa';
    else if (projectedHours > originalHours) status = 'Riesgo';
    return { originalHours, executedHours, remainingHours, projectedHours, deviationHours, deviationPercent, progressPercent, status };
}

export function classifyFlow(status: string): JiraSynkReportRow['classification'] {
    const normalized = normalizeText(status);
    if (normalized.includes('bloque') || normalized.includes('block')) return 'Bloqueada';
    if (normalized.includes('entregad') || normalized.includes('deliver')) return 'Entregada';
    return 'En curso';
}

export function isNonOperational(issueType?: string, parentIssueType?: string): boolean {
    const matches = (value?: string) => {
        const normalized = normalizeText(value);
        return normalized.includes('no operativ') || normalized.includes('non operativ') || normalized.includes('non operat');
    };
    return matches(issueType) || matches(parentIssueType);
}

export function addWorkingDays(date: Date, days: number): Date {
    const result = new Date(date);
    let remaining = Math.max(0, Math.ceil(days));
    while (remaining > 0) {
        result.setDate(result.getDate() + 1);
        const day = result.getDay();
        if (day !== 0 && day !== 6) remaining--;
    }
    return result;
}

export function countWorkingDays(start: Date, end: Date): number {
    let count = 0;
    const cursor = new Date(start);
    cursor.setHours(0, 0, 0, 0);
    const last = new Date(end);
    last.setHours(0, 0, 0, 0);
    while (cursor <= last) {
        if (cursor.getDay() !== 0 && cursor.getDay() !== 6) count++;
        cursor.setDate(cursor.getDate() + 1);
    }
    return count;
}

export function buildCapacityRow(user: string, userId: string, details: CapacityDetail[], today = new Date()): CapacityRow {
    const totalRemainingHours = details.reduce((total, detail) => total + detail.remainingHours, 0);
    const pendingDays = totalRemainingHours / 9;
    const plannedDays = Math.ceil(pendingDays);
    return {
        user,
        userId,
        totalRemainingHours,
        pendingDays,
        plannedDays,
        releaseDate: addWorkingDays(today, plannedDays).toISOString().slice(0, 10),
        details: [...details].sort((a, b) => (a.expectedDate || '9999').localeCompare(b.expectedDate || '9999')),
    };
}

const requestFieldNames = ['ID Petición cliente', 'Customer Request ID', 'Client Request ID', 'ID Customer Request', 'ID Client Request'];
const expectedDateFieldNames = ['Fecha prevista de entrega', 'Expected delivery date', 'Planned delivery date', 'Target delivery date', 'Estimated delivery date', 'Forecast delivery date'];
const absenceTypologyFieldNames = ['Tipología de Ausencia', 'Absence Typology', 'Absence Type'];

export function discoverCustomFields(fields: Array<{ id?: string; key?: string; name?: string }>): CustomFieldDiscovery {
    const find = (names: string[]) => fields.find((field) => names.some((name) => normalizeText(field.name) === normalizeText(name)))?.id;
    return {
        requestFieldId: find(requestFieldNames),
        expectedDateFieldId: find(expectedDateFieldNames),
        absenceTypologyFieldId: find(absenceTypologyFieldNames),
    };
}

export function filterVacationRows(
    rows: VacationRow[],
    filters: { typology: string; month: string; userId: string },
): VacationRow[] {
    return rows.filter((row) =>
        (!filters.typology || row.absenceTypology.split(',').some((value) => normalizeText(value) === normalizeText(filters.typology)))
        && (!filters.month || row.month === filters.month)
        && (!filters.userId || row.userId === filters.userId),
    );
}

export function groupRangeRows(rows: JiraSynkReportRow[], includeNonOperational: boolean): JiraSynkReportRow[] {
    const groups = new Map<string, JiraSynkReportRow>();
    for (const row of rows) {
        const key = [row.parentKey || row.issueKey, row.userId, row.component, includeNonOperational ? row.issueType : ''].join('|');
        const current = groups.get(key);
        if (!current) groups.set(key, { ...row });
        else {
            current.loggedHours += row.loggedHours;
            current.issueKey = [...new Set(`${current.issueKey},${row.issueKey}`.split(','))].join(', ');
            current.summary = [...new Set([current.summary, row.summary].filter(Boolean))].join(' | ');
            current.comments = [current.comments, row.comments].filter(Boolean).join('\n');
            const estimate = calculateEstimate(
                current.originalHours + row.originalHours,
                current.executedHours + row.executedHours,
                current.remainingHours + row.remainingHours,
            );
            Object.assign(current, estimate);
        }
    }
    return [...groups.values()].sort((a, b) => {
        const rank = (row: JiraSynkReportRow) => row.classification === 'Bloqueada' ? 0 : 1;
        return rank(a) - rank(b) || a.user.localeCompare(b.user) || a.issueKey.localeCompare(b.issueKey);
    });
}

export function protectExcelFormula(value: unknown): unknown {
    return typeof value === 'string' && /^[=+\-@]/.test(value) ? `'${value}` : value;
}
