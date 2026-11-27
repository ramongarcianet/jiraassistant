import * as Excel from 'exceljs';

import { saveAs } from '@/utils/helpers';

import { protectExcelFormula } from './jirasynk-calculations';

export interface JiraSynkSheet {
    name: string;
    rows: Array<Record<string, unknown>>;
}

const headerFill = 'FFEEF3F8';
const headerText = 'FF445A73';
const borderColor = 'FFEDF1F5';

export async function exportJiraSynkWorkbook(fileName: string, sheets: JiraSynkSheet[]): Promise<void> {
    const workbook = new Excel.Workbook();
    workbook.creator = 'JiraSynk para Jira Assistant';
    workbook.created = new Date();

    for (const definition of sheets) {
        const sheet = workbook.addWorksheet(definition.name.slice(0, 31));
        const columns = [...new Set(definition.rows.flatMap((row) => Object.keys(row)))];
        sheet.columns = columns.map((key) => ({ header: key, key, width: Math.min(45, Math.max(14, key.length + 2)) }));
        for (const row of definition.rows) {
            const safe = Object.fromEntries(Object.entries(row).map(([key, value]) => [key, protectExcelFormula(value)]));
            sheet.addRow(safe);
        }
        sheet.views = [{ state: 'frozen', ySplit: 1 }];
        sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: Math.max(1, columns.length) } };
        const header = sheet.getRow(1);
        header.font = { bold: true, color: { argb: headerText } };
        header.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: headerFill } };
        header.alignment = { vertical: 'middle', wrapText: true };
        sheet.eachRow((row) => {
            row.eachCell((cell) => {
                cell.alignment = { ...cell.alignment, vertical: 'top', wrapText: true };
                cell.border = { bottom: { style: 'thin', color: { argb: borderColor } } };
                const length = String(cell.value ?? '').length + 2;
                if (length > (sheet.getColumn(cell.col).width || 0)) sheet.getColumn(cell.col).width = Math.min(45, length);
            });
        });
    }

    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), `${fileName}.xlsx`);
}

export function escapeHtml(value: unknown): string {
    return String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!);
}

export function renderDailyMail(
    rows: Array<Record<string, unknown>>,
    options: { subject: string; date: string; senderName: string; details: string; template?: string; tableOnly?: boolean },
): string {
    const columns = [...new Set(rows.flatMap((row) => Object.keys(row)))];
    const table = `<table style="border-collapse:collapse;width:100%;font-family:Arial,sans-serif;font-size:12px"><thead><tr>${columns.map((column) => `<th style="background:#EEF3F8;color:#445A73;border:1px solid #DCE5EF;padding:7px;text-align:left">${escapeHtml(column)}</th>`).join('')}</tr></thead><tbody>${rows.map((row) => `<tr>${columns.map((column) => `<td style="border:1px solid #EDF1F5;padding:7px;vertical-align:top">${escapeHtml(row[column])}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    if (options.tableOnly) return table;
    const base = options.template || '<h2>{{subject}}</h2><p><strong>Fecha:</strong> {{date}}</p><p>{{details}}</p>{{table}}<p>{{sender_name}}</p>';
    const tokens: Record<string, string> = {
        subject: escapeHtml(options.subject), date: escapeHtml(options.date), sender_name: escapeHtml(options.senderName),
        details: escapeHtml(options.details).replace(/\n/g, '<br>'), table,
    };
    return base.replace(/\{\{(subject|date|sender_name|details|table)\}\}/g, (_, key: string) => tokens[key]);
}

export function downloadEml(options: { to: string; cc: string; subject: string; html: string }): void {
    const message = [
        `To: ${options.to}`, `Cc: ${options.cc}`, `Subject: ${options.subject}`,
        'MIME-Version: 1.0', 'Content-Type: text/html; charset=UTF-8', '', options.html,
    ].join('\r\n');
    saveAs(new Blob([message], { type: 'message/rfc822;charset=utf-8' }), 'reporte-diario.eml');
}
