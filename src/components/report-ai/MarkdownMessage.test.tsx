import { describe, expect, it } from 'vitest';

import { normalizeAiMarkdown } from './MarkdownMessage';

describe('normalizeAiMarkdown', () => {
    it('removes escaping added to markdown responses', () => {
        expect(normalizeAiMarkdown('\\## Hallazgos\\\n\\- \\*\\*Hecho:\\*\\* Dato')).toBe('## Hallazgos\n- **Hecho:** Dato');
    });

    it('converts literal newline sequences', () => {
        expect(normalizeAiMarkdown('## Resumen\\n\\n1\\. Primera decisión')).toBe('## Resumen\n\n1. Primera decisión');
    });
});
