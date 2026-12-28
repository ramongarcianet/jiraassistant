import { describe, expect, it } from 'vitest';

import type { SavedBuilderReport } from './report-store';
import { builderTransferFormat, builderTransferVersion, createBuilderTransfer, parseBuilderTransfer } from './report-transfer';

function report(): SavedBuilderReport {
    return {
        id: 42,
        queryName: 'Capacidad del equipo',
        reportType: 'builder',
        definition: {
            id: 'definition-1',
            metadata: { title: 'Capacidad del equipo' },
            parameters: [],
            datasources: [],
            components: [],
        },
    } as unknown as SavedBuilderReport;
}

describe('Report Builder configuration transfer', () => {
    it('creates a portable envelope without the local report id', () => {
        const envelope = createBuilderTransfer(report());
        expect(envelope.format).toBe(builderTransferFormat);
        expect(envelope.version).toBe(builderTransferVersion);
        expect(envelope.report.id).toBeUndefined();
        expect(envelope.report.queryName).toBe('Capacidad del equipo');
    });

    it('parses an exported configuration', () => {
        const imported = parseBuilderTransfer(JSON.stringify(createBuilderTransfer(report())));
        expect(imported.id).toBeUndefined();
        expect(imported.definition.components).toEqual([]);
    });

    it('accepts a legacy jrd file containing one builder report', () => {
        const imported = parseBuilderTransfer(JSON.stringify({ reports: [report()] }));
        expect(imported.queryName).toBe('Capacidad del equipo');
    });

    it('rejects malformed or unrelated files', () => {
        expect(() => parseBuilderTransfer('{bad json')).toThrow('JSON válido');
        expect(() => parseBuilderTransfer(JSON.stringify({ reportType: 'other' }))).toThrow('configuración válida');
    });
});
