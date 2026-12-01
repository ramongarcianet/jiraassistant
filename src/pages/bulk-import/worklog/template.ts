export function getWorklogTemplateRows(today = new Date().format('dd-MMM-yyyy HH:mm:ss')): Array<Array<string>> {
    return [
        ['Ticket No', 'Start Date', 'Timespent', 'Comment'],
        ['JA-1001', today, '1w 2d 3h 4m', 'Logs 59 hours and 4 mins'],
        ['JA-1001', today, '1d 1h', 'Logs 9 hours'],
        ['JA-1002', today, '12.5', 'Logs 12 hours and 30 mins'],
        ['JA-1003', today, '14:4', 'Logs 14 hours and 40 mins'],
        ['JA-1003', today, '8', 'Logs 8 hours'],
    ];
}
