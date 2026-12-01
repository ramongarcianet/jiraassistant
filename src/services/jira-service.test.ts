import { describe, expect, it, vi } from 'vitest';

import JiraService from './jira-service';

describe('JiraService.searchTicketsUpTo', () => {
    it('uses bounded POST pages for Jira Data Center and reports when more issues exist', async () => {
        const ajax = {
            get: vi.fn(),
            post: vi
                .fn()
                .mockResolvedValueOnce({ issues: [{ key: 'JA-1' }, { key: 'JA-2' }], total: 5 })
                .mockResolvedValueOnce({ issues: [{ key: 'JA-3' }], total: 5 }),
        };
        const service = new JiraService(
            ajax as never,
            {} as never,
            {} as never,
            { CurrentUser: { isAtlasCloud: false } } as never,
        );

        const result = await service.searchTicketsUpTo('project = JA', ['key'], 2);

        expect(result).toEqual({ issues: [{ key: 'JA-1' }, { key: 'JA-2' }], hasMore: true });
        expect(ajax.post).toHaveBeenNthCalledWith(
            1,
            expect.any(String),
            { jql: 'project = JA', fields: ['key'], maxResults: 3, startAt: 0 },
        );
        expect(ajax.post).toHaveBeenNthCalledWith(
            2,
            expect.any(String),
            { jql: 'project = JA', fields: ['key'], maxResults: 1, startAt: 2 },
        );
    });
});
