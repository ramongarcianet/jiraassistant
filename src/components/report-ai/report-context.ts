const maxArrayItems = 80;
const maxObjectKeys = 100;
const maxStringLength = 1500;
const maxDepth = 6;
const maxSerializedChars = 60_000;
const blockedKey = /(password|secret|token|authorization|cookie)/i;

function sanitize(value: unknown, depth: number, seen: WeakSet<object>): unknown {
    if (value == null || typeof value === 'boolean' || typeof value === 'number') return value;
    if (typeof value === 'string') return value.slice(0, maxStringLength);
    if (value instanceof Date) return value.toISOString();
    if (typeof value !== 'object' || depth >= maxDepth) return String(value).slice(0, maxStringLength);
    if (seen.has(value)) return '[referencia circular omitida]';
    seen.add(value);

    if (Array.isArray(value)) {
        const result = value.slice(0, maxArrayItems).map((item) => sanitize(item, depth + 1, seen));
        if (value.length > maxArrayItems) result.push(`[${value.length - maxArrayItems} elementos omitidos]`);
        return result;
    }

    const result: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value).slice(0, maxObjectKeys)) {
        if (!blockedKey.test(key) && typeof item !== 'function') result[key] = sanitize(item, depth + 1, seen);
    }
    return result;
}

export function captureRenderedReport(element: HTMLElement | null): Record<string, unknown> {
    if (!element) return { note: 'No se encontró contenido renderizado.' };
    const tables = [...element.querySelectorAll('table')].slice(0, 10).map((table, tableIndex) => {
        const headers = [...table.querySelectorAll('thead th')].map((cell) => cell.textContent?.trim() || '');
        const rows = [...table.querySelectorAll('tbody tr')].slice(0, 100).map((row) =>
            [...row.querySelectorAll('th,td')].map((cell) => cell.textContent?.replace(/\s+/g, ' ').trim() || ''),
        );
        return { name: table.getAttribute('data-export-sheet-name') || `Tabla ${tableIndex + 1}`, headers, rows };
    });
    const headings = [...element.querySelectorAll('h1,h2,h3,h4,[role="tab"]')]
        .map((item) => item.textContent?.replace(/\s+/g, ' ').trim())
        .filter(Boolean)
        .slice(0, 100);
    const visibleText = (element.innerText || '').replace(/\n{3,}/g, '\n\n').slice(0, 15000);
    return { headings, tables, visibleText };
}

export function serializeReportContext(reportId: string, title: string, data: unknown, rendered?: unknown): string {
    const payload = {
        report: reportId,
        title,
        generatedAt: new Date().toISOString(),
        data: sanitize(data, 0, new WeakSet()),
        rendered: rendered ? sanitize(rendered, 0, new WeakSet()) : undefined,
    };
    const serialized = JSON.stringify(payload);
    if (serialized.length <= maxSerializedChars) return serialized;

    // Keep the request safely below the model window. The preview remains inside
    // valid JSON and explicitly tells the model that it is a representative sample.
    let previewLength = 40_000;
    let compact = '';
    do {
        compact = JSON.stringify({
            report: reportId,
            title,
            generatedAt: payload.generatedAt,
            truncated: true,
            note: 'Contexto compactado por tamaño; analiza sólo la muestra disponible y no extrapoles datos ausentes.',
            contextPreview: serialized.slice(0, previewLength),
        });
        previewLength = Math.floor(previewLength * 0.8);
    } while (compact.length > maxSerializedChars && previewLength > 1000);
    return compact;
}
