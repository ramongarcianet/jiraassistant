import * as Excel from 'exceljs';
import { describe, expect, it } from 'vitest';

import { readXlsxFile } from './xlsx';

describe('readXlsxFile', () => {
    it('reads the first worksheet and preserves source row numbers', async () => {
        const workbook = new Excel.Workbook();
        const sheet = workbook.addWorksheet('Worklogs');
        sheet.addRow(['Ticket No', 'Timespent', 'Comment']);
        sheet.addRow(['JA-101', '1h 30m', 'Implemented feature']);
        sheet.addRow([]);
        sheet.addRow(['JA-102', 8, 'Fixed bug']);
        const buffer = await workbook.xlsx.writeBuffer();
        const file = new File([buffer], 'worklogs.xlsx', {
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });

        await expect(readXlsxFile(file, 10)).resolves.toEqual({
            headers: ['Ticket No', 'Timespent', 'Comment'],
            records: [
                { line: 2, values: ['JA-101', '1h 30m', 'Implemented feature'] },
                { line: 4, values: ['JA-102', '8', 'Fixed bug'] },
            ],
        });
    });
});
