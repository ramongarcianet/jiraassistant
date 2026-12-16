import type { CapacityRow, JiraSynkFilters } from './types';

const maxDetailsSentToAi = 500;

export interface CapacityAiContext {
    report: 'jirasynk/capacity-report';
    generatedAt: string;
    filters: {
        projectKey: string;
        createdFrom: string;
    };
    summary: {
        collaborators: number;
        requests: number;
        totalRemainingHours: number;
        totalPlannedDays: number;
        latestReleaseDate: string;
        requestsWithoutExpectedDate: number;
        overdueRequests: number;
        omittedDetails: number;
    };
    capacity: Array<{
        collaborator: string;
        totalRemainingHours: number;
        pendingDays: number;
        plannedDays: number;
        releaseDate: string;
        details: Array<{
            requestId: string;
            issueKey: string;
            remainingHours: number;
            components: string;
            expectedDate: string;
        }>;
    }>;
}

function round(value: number): number {
    return Math.round(value * 100) / 100;
}

export function buildCapacityAiContext(
    rows: CapacityRow[],
    filters: Pick<JiraSynkFilters, 'projectKey' | 'capacityMinCreated'>,
    now = new Date(),
): CapacityAiContext {
    const today = now.toISOString().slice(0, 10);
    const allDetails = rows.flatMap((row) => row.details.map((detail) => ({ row, detail })));
    const includedDetails = new Set(allDetails.slice(0, maxDetailsSentToAi).map(({ detail }) => detail));

    return {
        report: 'jirasynk/capacity-report',
        generatedAt: now.toISOString(),
        filters: {
            projectKey: filters.projectKey?.trim() || 'Todos',
            createdFrom: filters.capacityMinCreated,
        },
        summary: {
            collaborators: rows.length,
            requests: allDetails.length,
            totalRemainingHours: round(rows.reduce((sum, row) => sum + row.totalRemainingHours, 0)),
            totalPlannedDays: rows.reduce((sum, row) => sum + row.plannedDays, 0),
            latestReleaseDate: rows.reduce((latest, row) => row.releaseDate > latest ? row.releaseDate : latest, ''),
            requestsWithoutExpectedDate: allDetails.filter(({ detail }) => !detail.expectedDate).length,
            overdueRequests: allDetails.filter(({ detail }) => !!detail.expectedDate && detail.expectedDate < today).length,
            omittedDetails: Math.max(0, allDetails.length - maxDetailsSentToAi),
        },
        capacity: rows.map((row) => ({
            collaborator: row.user,
            totalRemainingHours: round(row.totalRemainingHours),
            pendingDays: round(row.pendingDays),
            plannedDays: row.plannedDays,
            releaseDate: row.releaseDate,
            details: row.details
                .filter((detail) => includedDetails.has(detail))
                .map((detail) => ({
                    requestId: detail.requestId,
                    issueKey: detail.issueKey,
                    remainingHours: round(detail.remainingHours),
                    components: detail.components,
                    expectedDate: detail.expectedDate,
                })),
        })),
    };
}

export function serializeCapacityAiContext(
    rows: CapacityRow[],
    filters: Pick<JiraSynkFilters, 'projectKey' | 'capacityMinCreated'>,
): string {
    const context = buildCapacityAiContext(rows, filters);
    const serialized = JSON.stringify(context);
    if (serialized.length <= 60_000) return serialized;
    return JSON.stringify({
        report: context.report,
        generatedAt: context.generatedAt,
        summary: context.summary,
        truncated: true,
        note: 'Los detalles se compactaron por tamaño. No extrapoles datos que no estén en la muestra.',
        detailsPreview: serialized.slice(0, 25_000),
    });
}
