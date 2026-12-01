import { describe, expect, it } from 'vitest';

import { isUserExpanded } from './user-expansion';

describe('worklog report user expansion', () => {
    it('keeps a large single-user group collapsed', () => {
        expect(isUserExpanded({}, 'user', false, 1, 1000)).toBe(false);
    });

    it('automatically expands only small groups with few tickets', () => {
        expect(isUserExpanded({}, 'user', false, 1, 2)).toBe(true);
        expect(isUserExpanded({}, 'user', false, 10, 2)).toBe(false);
    });

    it('protects large reports from a saved expand-all setting', () => {
        expect(isUserExpanded({}, 'user', true, 1, 1000)).toBe(false);
        expect(isUserExpanded({}, 'user', true, 1, 25)).toBe(true);
    });

    it('honors a direct user expansion', () => {
        expect(isUserExpanded({ user: true }, 'user', false, 1, 1000)).toBe(true);
    });
});
