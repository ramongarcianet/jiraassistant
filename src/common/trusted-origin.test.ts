import { describe, expect, it } from 'vitest';

import { isJAWebAppOrigin } from './trusted-origin';

describe('isJAWebAppOrigin', () => {
    it('allows localhost when local development is enabled', () => {
        expect(isJAWebAppOrigin('https://localhost:443', true)).toBe(true);
    });

    it('does not allow localhost when local development is disabled', () => {
        expect(isJAWebAppOrigin('https://localhost:443', false)).toBe(false);
    });
});
