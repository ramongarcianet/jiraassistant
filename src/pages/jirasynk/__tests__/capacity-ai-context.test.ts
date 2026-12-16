import { describe, expect, it } from 'vitest';

import { buildCapacityAiContext } from '../capacity-ai-context';
import type { CapacityRow } from '../types';

describe('buildCapacityAiContext', () => {
    it('builds executive totals without exposing Jira URLs or user ids', () => {
        const rows: CapacityRow[] = [{
            user: 'Ada Lovelace',
            userId: 'sensitive-user-id',
            totalRemainingHours: 18,
            pendingDays: 2,
            plannedDays: 2,
            releaseDate: '2026-12-17',
            details: [
                { requestId: 'REQ-1', issueKey: 'ABC-1', issueUrl: 'https://jira/ABC-1', remainingHours: 9, components: 'API', expectedDate: '2026-12-10' },
                { requestId: 'REQ-2', issueKey: 'ABC-2', remainingHours: 9, components: 'Web', expectedDate: '' },
            ],
        }];

        const context = buildCapacityAiContext(rows, { projectKey: 'ABC', capacityMinCreated: '2026-01-01' }, new Date('2026-12-15T12:00:00Z'));

        expect(context.summary).toMatchObject({
            collaborators: 1,
            requests: 2,
            totalRemainingHours: 18,
            totalPlannedDays: 2,
            requestsWithoutExpectedDate: 1,
            overdueRequests: 1,
        });
        expect(JSON.stringify(context)).not.toContain('sensitive-user-id');
        expect(JSON.stringify(context)).not.toContain('https://jira/ABC-1');
    });
});
