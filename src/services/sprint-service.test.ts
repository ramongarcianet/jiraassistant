import { describe, expect, it, vi } from 'vitest';

import SprintService from './sprint-service';

describe('SprintService.computeAverageSprintVelocity', () => {
    it('handles a sprint changelog entry with no previous sprint value', async () => {
        const sprint = {
            id: 12,
            name: 'Sprint 12',
            startDate: new Date('2026-01-01T00:00:00.000Z'),
            completeDate: new Date('2026-01-08T00:00:00.000Z'),
        };
        const issue = {
            id: 'TEST-1',
            key: 'TEST-1',
            fields: {
                created: '2025-12-30T00:00:00.000Z',
                resolutiondate: '2026-01-03T00:00:00.000Z',
                customfield_10004: 5,
            },
        };
        const sprintIssuesPromise = Promise.resolve({ 12: [issue] });
        const getSprintIssues = vi.fn(() => Object.assign(sprintIssuesPromise, { progress: () => sprintIssuesPromise }));
        const jira = {
            getRapidSprintList: vi.fn().mockResolvedValue([sprint]),
            getBoardConfig: vi.fn().mockResolvedValue({ columnConfig: { columns: [] } }),
            getSprintIssues,
            getBulkIssueChangelogs: vi.fn().mockResolvedValue({
                'TEST-1': [
                    {
                        fieldId: 'customfield_10020',
                        from: null,
                        to: '12',
                        created: '2026-01-02T00:00:00.000Z',
                    },
                ],
            }),
        };
        const service = new SprintService(jira as never);

        const result = await service.computeAverageSprintVelocity(1, 1, 'customfield_10004', 'customfield_10020', 1);

        expect(result.closedSprintLists[0].completedStoryPoints).toBe(5);
        expect(result.closedSprintLists[0].committedStoryPoints).toBe(0);
        expect(result.closedSprintLists[0].sayDoRatio).toBe(100);
    });
});
