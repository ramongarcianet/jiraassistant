import { addDays, format } from 'date-fns';

import { downloadXlsx, readXlsxFile } from '../xlsx';
import { pseudoFields } from './field-kinds';
import type { ImportColumn, ImportRow } from './types';

export interface ParsedRecord {
    line: number;
    values: string[];
}

export interface ParsedFile {
    headers: string[];
    records: ParsedRecord[];
    warnings: string[];
}

const maxRowsAllowed = 5000;

export async function parseXlsxFile(file: File): Promise<ParsedFile> {
    const parsed = await readXlsxFile(file, maxRowsAllowed);
    return { ...parsed, warnings: [] };
}

export function downloadTemplate(): Promise<void> {
    const dueDate = format(addDays(new Date(), 14), 'yyyy-MM-dd');
    return downloadXlsx(
        [
            ['Issue Key', 'Clone', 'Delete', 'Project', 'Issue Type', 'Parent', 'Summary', 'Description', 'Assignee', 'Priority', 'Labels', 'Components', 'Due Date', 'Status', 'Comment'],
            ['', '', '', 'PROJ', 'Task', '', 'Create a new task', 'Multi line text is allowed', 'john@example.com', 'High', 'backend;api', '', dueDate, '', ''],
            ['', '', '', 'PROJ', 'Story', 'PROJ-10', 'Create a story under epic PROJ-10', '', '', 'Medium', '', '', '', '', ''],
            ['', '', '', '', 'Sub-task', 'PROJ-101; PROJ-102; PROJ-103', 'Write unit tests', 'Creates one sub-task under each of the 3 parents', '', '', 'testing', '', '', '', ''],
            ['', '', '', 'PROJ; OPS', 'Task', '', 'Same task created in 2 projects', '', '', '', '', '', '', '', ''],
            ['PROJ-201; PROJ-202; PROJ-203', '', '', '', '', '', '', '', 'jane@example.com', 'Highest', '', '', '', 'In Progress', 'Updated in bulk'],
            ['PROJ-204', '', '', '', '', '', 'Only summary is changed and due date is cleared', '', '', '', '', '', 'null', '', ''],
            ['PROJ-301', 'yes', '', '', '', 'PROJ-110; PROJ-111', '', '', '', '', '', '', '', '', ''],
            ['PROJ-999', '', 'yes', '', '', '', '', '', '', '', '', '', '', '', ''],
        ],
        'jira_issue_import_template',
        'Issues',
    );
}

function getCellText(row: ImportRow, column: ImportColumn): string {
    if (column.field === pseudoFields.clone) return row.clone ? 'yes' : '';
    if (column.field === pseudoFields.delete) return row.delete ? 'yes' : '';

    const cell = row.cells[column.field];
    if (cell?.clear) return 'null';
    if (column.field === pseudoFields.issuekey && row.status.resultKey && row.status.action !== 'update') return row.status.resultKey;
    return cell?.input || '';
}

export function exportRows(rows: ImportRow[], columns: ImportColumn[]): Promise<void> {
    const dataColumns = columns.filter((column) => column.role !== 'selector' && column.role !== 'rowStatus' && !column.invalid);
    const output = [dataColumns.map((column) => column.header), ...rows.map((row) => dataColumns.map((column) => getCellText(row, column)))];
    return downloadXlsx(output, `jira_issue_import_${format(new Date(), 'yyyyMMdd_HHmm')}`, 'Issues');
}
