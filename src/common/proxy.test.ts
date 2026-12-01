import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
});

describe('executeService', () => {
    it('uses the extension runtime when it becomes available after module load', async () => {
        vi.resetModules();
        vi.stubGlobal('chrome', undefined);
        vi.stubGlobal('browser', undefined);
        vi.stubGlobal('window', {});

        const { executeService } = await import('./proxy');
        const sendMessage = vi.fn((_id: string, _request: unknown, callback: (response: unknown) => void) => {
            callback({ success: 3, messages: [] });
        });
        vi.stubGlobal('chrome', { runtime: { sendMessage } });

        await expect(executeService('SELF', 'VERSION')).resolves.toBe(3);
        expect(sendMessage).toHaveBeenCalledOnce();
    });
});
