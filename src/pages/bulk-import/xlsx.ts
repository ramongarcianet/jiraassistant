import type { Cell } from 'exceljs';

import { saveAs } from '@utils';

export interface XlsxRecord {
    line: number;
    values: string[];
}

export interface XlsxTable {
    headers: string[];
    records: XlsxRecord[];
}

const xlsxMimeType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

function cellText(cell: Cell): string {
    return cell.text.trim();
}

export async function readXlsxFile(file: File, maxRows: number): Promise<XlsxTable> {
    const Excel = await import('exceljs');
    const workbook = new Excel.Workbook();
    await workbook.xlsx.load(await file.arrayBuffer());

    const worksheet = workbook.worksheets[0];
    if (!worksheet) {
        throw new Error('The workbook does not contain a worksheet.');
    }

    const populatedRows = worksheet.getRows(1, worksheet.rowCount)?.filter((row) => row.hasValues);
    const headerRow = populatedRows?.[0];
    if (!headerRow) {
        throw new Error('The file is empty. First row of the worksheet must contain the column headers.');
    }

    let headerWidth = headerRow.cellCount;
    while (headerWidth > 0 && !cellText(headerRow.getCell(headerWidth))) {
        headerWidth--;
    }
    const headers = Array.from({ length: headerWidth }, (_, index) => cellText(headerRow.getCell(index + 1)));
    const dataRows = (populatedRows || []).slice(1);

    if (!dataRows.length) {
        throw new Error('No records found in the worksheet. Add data below the column headers.');
    }
    if (dataRows.length > maxRows) {
        throw new Error(`The file has ${dataRows.length} rows. A maximum of ${maxRows} rows can be imported at once.`);
    }

    return {
        headers,
        records: dataRows.map((row) => ({
            line: row.number,
            values: headers.map((_, index) => cellText(row.getCell(index + 1))),
        })),
    };
}

export async function downloadXlsx(rows: Array<Array<string | number | Date>>, fileName: string, sheetName: string): Promise<void> {
    const Excel = await import('exceljs');
    const workbook = new Excel.Workbook();
    const worksheet = workbook.addWorksheet(sheetName);
    worksheet.addRows(rows);
    worksheet.views = [{ state: 'frozen', ySplit: 1 }];

    const header = worksheet.getRow(1);
    header.font = { bold: true };
    header.eachCell((cell) => {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD9EAF7' } };
    });

    worksheet.columns.forEach((column) => {
        let width = 12;
        column.eachCell?.({ includeEmpty: false }, (cell) => {
            width = Math.min(50, Math.max(width, cell.text.length + 2));
        });
        column.width = width;
    });

    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(new Blob([buffer], { type: xlsxMimeType }), `${fileName}.xlsx`);
}
