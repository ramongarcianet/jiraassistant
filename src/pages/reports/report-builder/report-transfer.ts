import type { ReportDefinition } from '@components/report-builder';

import type { SavedBuilderReport } from './report-store';

const builderReportType = 'builder' as const;

export const builderTransferFormat = 'jirasynk-report-builder';
export const builderTransferVersion = 1;
export const maxBuilderTransferBytes = 2 * 1024 * 1024;
export const builderTransferExtension = '.jirasynk-report.json';

interface TransferEnvelope {
    format: typeof builderTransferFormat;
    version: typeof builderTransferVersion;
    exportedAt: string;
    report: SavedBuilderReport;
}

function record(value: unknown): Record<string, unknown> | null {
    return value !== null && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

function validDefinition(value: unknown): value is ReportDefinition {
    const definition = record(value);
    return (
        !!definition &&
        !!record(definition.metadata) &&
        Array.isArray(definition.datasources) &&
        Array.isArray(definition.parameters) &&
        Array.isArray(definition.components)
    );
}

function portableReport(value: unknown): SavedBuilderReport {
    const candidate = record(value);
    if (!candidate || candidate.reportType !== builderReportType || !validDefinition(candidate.definition)) {
        throw new Error('El archivo no contiene una configuración válida de Report Builder.');
    }

    const definition = structuredClone(candidate.definition);
    const queryName = String(candidate.queryName || definition.metadata.title || 'Reporte importado').trim() || 'Reporte importado';
    return {
        queryName,
        reportType: builderReportType,
        definition: { ...definition, metadata: { ...definition.metadata, title: queryName } },
    };
}

export function createBuilderTransfer(report: SavedBuilderReport): TransferEnvelope {
    return {
        format: builderTransferFormat,
        version: builderTransferVersion,
        exportedAt: new Date().toISOString(),
        report: portableReport(report),
    };
}

export function parseBuilderTransfer(text: string): SavedBuilderReport {
    let value: unknown;
    try {
        value = JSON.parse(text);
    } catch {
        throw new Error('El archivo no es un JSON válido o está dañado.');
    }

    const root = record(value);
    if (!root) throw new Error('El archivo de configuración está vacío o no es válido.');

    if (root.format === builderTransferFormat) {
        if (root.version !== builderTransferVersion) throw new Error(`La versión ${String(root.version)} del archivo no es compatible.`);
        return portableReport(root.report);
    }

    if (Array.isArray(root.reports)) {
        const builders = root.reports.filter((item) => record(item)?.reportType === builderReportType);
        if (builders.length !== 1) throw new Error('El archivo .jrd debe contener exactamente un reporte de tipo Report Builder.');
        return portableReport(builders[0]);
    }

    return portableReport(root);
}

function safeFileName(value: string): string {
    const normalized = value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9_-]+/gi, '-')
        .replace(/^-+|-+$/g, '');
    return normalized.toLowerCase() || 'reporte';
}

export function downloadBuilderTransfer(report: SavedBuilderReport): void {
    const envelope = createBuilderTransfer(report);
    const blob = new Blob([JSON.stringify(envelope, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${safeFileName(envelope.report.queryName)}${builderTransferExtension}`;
    link.click();
    URL.revokeObjectURL(url);
}
