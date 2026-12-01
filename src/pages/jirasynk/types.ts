export type JiraSynkModule =
    | 'bulk-worklog'
    | 'manual-worklog'
    | 'delete-worklog'
    | 'daily-report'
    | 'range-report'
    | 'capacity-report'
    | 'vacation-report'
    | 'non-operational-report'
    | 'teams';

export interface JiraSynkUser {
    accountId?: string;
    name?: string;
    key?: string;
    displayName?: string;
    emailAddress?: string;
    avatarUrls?: Record<string, string>;
}

export interface JiraSynkTeam {
    name: string;
    projectKey: string;
    users: JiraSynkUser[];
}

export interface JiraSynkFilters {
    projectKey?: string;
    startDate: string;
    endDate: string;
    users: JiraSynkUser[];
    includeCurrentUser: boolean;
    capacityMinCreated: string;
}

export interface JiraSynkEstimate {
    originalHours: number;
    executedHours: number;
    remainingHours: number;
    projectedHours: number;
    deviationHours: number;
    deviationPercent: number | null;
    progressPercent: number;
    status: '-' | 'Excedido' | 'Completa' | 'Riesgo' | 'En curso';
}

export interface JiraSynkWorklog {
    id: string;
    issueKey: string;
    started: string;
    timeSpentSeconds: number;
    comment: string;
    author: JiraSynkUser;
}

export interface JiraSynkReportRow extends JiraSynkEstimate {
    user: string;
    userId: string;
    issueKey: string;
    summary: string;
    parentKey: string;
    parentSummary: string;
    component: string;
    issueType: string;
    loggedHours: number;
    dueDate: string;
    jiraStatus: string;
    classification: 'Bloqueada' | 'Entregada' | 'En curso';
    comments: string;
    issueUrl?: string;
}

export interface CapacityDetail {
    requestId: string;
    issueKey: string;
    issueUrl?: string;
    remainingHours: number;
    components: string;
    expectedDate: string;
}

export interface CapacityRow {
    user: string;
    userId: string;
    totalRemainingHours: number;
    pendingDays: number;
    plannedDays: number;
    releaseDate: string;
    details: CapacityDetail[];
}

export interface VacationRow {
    collaborator: string;
    userId: string;
    issueKey: string;
    summary: string;
    date: string;
    month: string;
    workingDay: boolean;
    jiraStatus: string;
    type: string;
    absenceTypology: string;
    usable: boolean;
    issueUrl?: string;
}

export interface WorklogDraftRow {
    row: number;
    issueKey: string;
    date: string;
    hours: number;
    description: string;
    selected: boolean;
    status: 'Pendiente' | 'Válido' | 'Registrando' | 'Registrado' | 'Error' | 'Omitido';
    error?: string;
}

export interface WorklogDeleteMatch extends WorklogDraftRow {
    worklogId: string;
    author: string;
    seconds: number;
    comment: string;
}

export interface CustomFieldDiscovery {
    requestFieldId?: string;
    expectedDateFieldId?: string;
    absenceTypologyFieldId?: string;
}
