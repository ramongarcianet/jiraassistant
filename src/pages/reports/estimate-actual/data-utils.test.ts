import { beforeEach, describe, expect, it, vi } from 'vitest';

import '@/common/linq';

import { inject } from '@services';

import { fetchEstimateActualData } from './data-utils';

vi.mock('@services', () => ({ inject: vi.fn() }));
vi.mock('./chart-config', () => ({ chartColours: [{ backgroundColor: '#000', borderColor: '#000' }, { backgroundColor: '#111', borderColor: '#111' }] }));

describe('fetchEstimateActualData', () => {
    const searchTickets = vi.fn();

    beforeEach(() => {
        searchTickets.mockReset().mockResolvedValue([]);
        vi.mocked(inject).mockReturnValue({
            $jira: { searchTickets },
            $analytics: { trackEvent: vi.fn() },
        } as never);
    });

    const makeParams = (ticketsList = '') => ({
        dateRange: {
            fromDate: new Date('2026-01-01T00:00:00.000Z'),
            toDate: new Date('2026-01-31T00:00:00.000Z'),
        },
        groups: [
            {
                name: 'Team',
                users: [
                    { name: 'alice', displayName: 'Alice' },
                    { name: 'bob', displayName: 'Bob' },
                ],
            },
        ],
        projects: [],
        ticketsList,
        estimationField: 'timeoriginalestimate',
        storyPointHour: null,
        noMatchingDataLabel: 'No matching data',
    });

    it('shows all selected users with zero values when there are no matching worklogs', async () => {
        const result = await fetchEstimateActualData(makeParams());

        expect(result.chartData.labels).toEqual(['Alice', 'Bob']);
        expect(result.chartData.datasets.map(({ data }) => data)).toEqual([
            [0, 0],
            [0, 0],
        ]);
    });

    it('keeps selected tickets and zero values when no users logged work on them', async () => {
        const result = await fetchEstimateActualData(makeParams('PROJ-1, PROJ-2'));

        expect(result.chartData.labels).toEqual(['Alice', 'Bob']);
        expect(result.chartData.datasets.map(({ label, data }) => [label, data])).toEqual([
            ['PROJ-1 (estimate)', [0, 0]],
            ['PROJ-1 (spent)', [0, 0]],
            ['PROJ-2 (estimate)', [0, 0]],
            ['PROJ-2 (spent)', [0, 0]],
        ]);
    });
});
