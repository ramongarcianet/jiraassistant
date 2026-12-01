import { describe, expect, it } from 'vitest';

import { renderDailyMail } from '../jirasynk-export';

describe('JiraSynk mail export', () => {
    it('renders the report details and rows for the EML body', () => {
        const html = renderDailyMail(
            [{ Usuario: 'Jose & Ana', Tarea: 'DGEDIAL3-14', Horas: 5 }],
            { subject: 'Reporte diario', date: '2026-12-01', senderName: 'JiraSynk', details: 'Resumen del día' },
        );

        expect(html).toContain('<table');
        expect(html).toContain('Reporte diario');
        expect(html).toContain('2026-12-01');
        expect(html).toContain('Resumen del día');
        expect(html).toContain('Usuario');
        expect(html).toContain('DGEDIAL3-14');
        expect(html).toContain('Jose &amp; Ana');
    });
});
