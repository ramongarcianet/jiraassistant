import { useCallback, useEffect, useMemo, useState } from 'react';

import { useParams } from 'react-router';

import { inject } from '@services';

import { Multiselect } from '@components';
import ReportAi from '@components/report-ai/ReportAi';

import { downloadXlsx } from '../bulk-import/xlsx';
import { getWorklogTemplateRows } from '../bulk-import/worklog/template';
import CapacityAiPanel from './CapacityAiPanel';
import { filterVacationRows, groupRangeRows } from './jirasynk-calculations';
import { downloadEml, exportJiraSynkWorkbook, renderDailyMail } from './jirasynk-export';
import {
    deleteOwnWorklogs,
    findDeleteMatches,
    generateCapacityReport,
    generateVacationReport,
    generateWorklogReport,
    parseBulkWorklogWorkbook,
    parseDeleteWorkbook,
    uploadDraftRows,
    validateDraftIssues,
    type JiraSynkDependencies,
} from './jirasynk-service';
import type {
    CapacityRow,
    JiraSynkFilters,
    JiraSynkModule,
    JiraSynkReportRow,
    JiraSynkTeam,
    JiraSynkUser,
    VacationRow,
    WorklogDeleteMatch,
    WorklogDraftRow,
} from './types';

import './JiraSynk.css';

const moduleInfo: Record<JiraSynkModule, { title: string; description: string; icon: string }> = {
    'bulk-worklog': { title: 'Carga masiva - Registro de trabajo', description: 'Valida y registra hasta 100 filas usando la plantilla común de importación de worklogs.', icon: 'fa-file-excel' },
    'manual-worklog': { title: 'Registro manual por rango', description: 'Genera registros para cada día laborable y confirma la vista previa antes de enviarlos.', icon: 'fa-calendar-plus' },
    'delete-worklog': { title: 'Eliminación controlada de Registro de trabajo', description: 'Busca coincidencias y elimina solamente worklogs propios seleccionados.', icon: 'fa-trash-can' },
    'daily-report': { title: 'Reporte diario', description: 'Detalle de horas, estimaciones, desviación, progreso y comentarios por colaborador.', icon: 'fa-calendar-day' },
    'range-report': { title: 'Reporte por rango', description: 'Agrupación por petición, colaborador y componente, excluyendo tareas no operativas.', icon: 'fa-calendar-days' },
    'capacity-report': { title: 'Reporte de cargabilidad', description: 'ETC pendiente, días planificados y fecha laborable estimada de liberación.', icon: 'fa-chart-gantt' },
    'vacation-report': { title: 'Vacaciones y festivos', description: 'Ausencias por fecha con resumen de días y colaboradores.', icon: 'fa-umbrella-beach' },
    'non-operational-report': { title: 'Tareas no operativas', description: 'Horas agrupadas para incidencias o padres clasificados como no operativos.', icon: 'fa-ban' },
    teams: { title: 'Equipos de reporte', description: 'Guarda hasta 30 equipos con proyecto y usuarios, sin credenciales.', icon: 'fa-people-group' },
};

const reportModules: JiraSynkModule[] = ['daily-report', 'range-report', 'capacity-report', 'vacation-report', 'non-operational-report'];

function todayText() {
    return new Date().toISOString().slice(0, 10);
}

function firstDayText() {
    const date = new Date();
    date.setDate(1);
    return date.toISOString().slice(0, 10);
}

function parseUsers(value: string): JiraSynkUser[] {
    const seen = new Set<string>();
    return value.split(/[\n,;]+/).map((item) => item.trim()).filter((item) => item && !seen.has(item.toLowerCase()) && seen.add(item.toLowerCase())).map((name) => ({ name, displayName: name }));
}

function userText(users: JiraSynkUser[]) {
    return users.map((user) => user.accountId || user.name || user.key || user.emailAddress || user.displayName || '').filter(Boolean).join('\n');
}

function currentIdentity(current: any): JiraSynkUser {
    const jira = current?.jiraUser || {};
    return {
        accountId: jira.accountId || current?.accountId,
        name: jira.name || current?.name,
        key: jira.key,
        displayName: jira.displayName || current?.displayName || current?.name,
        emailAddress: jira.emailAddress || current?.emailAddress,
    };
}

function userIdentity(user: JiraSynkUser): string {
    return String(user.accountId || user.name || user.key || user.emailAddress || user.displayName || '').trim().toLowerCase();
}

function withinRange(start: string, end: string, maxDays: number) {
    const from = new Date(`${start}T12:00:00`);
    const to = new Date(`${end}T12:00:00`);
    const days = Math.floor((to.getTime() - from.getTime()) / 86400000) + 1;
    if (!start || !end || days <= 0) throw new Error('El rango de fechas no es válido.');
    if (days > maxDays) throw new Error(`El rango no puede superar ${maxDays} días.`);
}

function reportExportRows(rows: JiraSynkReportRow[]) {
    return rows.map((row) => ({
        Usuario: row.user, Tarea: row.issueKey, Resumen: row.summary, 'Tarea padre': row.parentKey,
        'Resumen del padre': row.parentSummary, Componente: row.component, 'Tipo de tarea': row.issueType,
        'Estimado original': row.originalHours, Ejecutado: row.executedHours, ETC: row.remainingHours,
        'Horas registradas': row.loggedHours, Desviación: row.deviationHours, 'Desviación %': row.deviationPercent,
        Progreso: row.progressPercent, 'Estado estimación': row.status, 'Estado Jira': row.jiraStatus,
        Clasificación: row.classification, Comentarios: row.comments,
    }));
}

export default function JiraSynkPage() {
    const { module: moduleParam } = useParams();
    const module = (moduleParam && moduleParam in moduleInfo ? moduleParam : 'daily-report') as JiraSynkModule;
    const info = moduleInfo[module];
    const services = useMemo(() => inject('JiraService', 'WorklogService', 'AjaxService', 'UserUtilsService', 'SettingsService', 'SessionService', 'MessageService', 'UserGroupService'), []);
    const currentUser = useMemo(() => currentIdentity(services.$session.CurrentUser), [services]);
    const userId = services.$session.userId!;
    const deps = useMemo<JiraSynkDependencies>(() => ({ jira: services.$jira, worklog: services.$worklog, ajax: services.$ajax, userutils: services.$userutils }), [services]);

    const [teams, setTeams] = useState<JiraSynkTeam[]>([]);
    const [teamName, setTeamName] = useState('');
    const [teamProject, setTeamProject] = useState('');
    const [teamUsers, setTeamUsers] = useState('');
    const [availableUsers, setAvailableUsers] = useState<JiraSynkUser[]>([]);
    const [selectedUserIds, setSelectedUserIds] = useState<string[]>(() => {
        const currentId = userIdentity(currentUser);
        return currentId ? [currentId] : [];
    });
    const [loadingUsers, setLoadingUsers] = useState(false);
    const [filters, setFilters] = useState<JiraSynkFilters>({ projectKey: '', startDate: todayText(), endDate: todayText(), users: [], includeCurrentUser: true, capacityMinCreated: '2025-01-01' });
    const [startTime, setStartTime] = useState('08:00');
    const [loading, setLoading] = useState(false);
    const [reportGenerated, setReportGenerated] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [reportRows, setReportRows] = useState<JiraSynkReportRow[]>([]);
    const [capacityRows, setCapacityRows] = useState<CapacityRow[]>([]);
    const [vacationRows, setVacationRows] = useState<VacationRow[]>([]);
    const [vacationResultFilters, setVacationResultFilters] = useState({ typology: '', month: '', userId: '' });
    const [showMailPopup, setShowMailPopup] = useState(false);
    const [showCapacityAi, setShowCapacityAi] = useState(false);
    const [reportDate, setReportDate] = useState(todayText());
    const [draftRows, setDraftRows] = useState<WorklogDraftRow[]>([]);
    const [deleteMatches, setDeleteMatches] = useState<WorklogDeleteMatch[]>([]);
    const [manual, setManual] = useState({ issueKey: '', startDate: todayText(), endDate: todayText(), hours: 8, description: '', startTime: '09:00' });
    const [assignedTasks, setAssignedTasks] = useState<Array<{ key: string; summary: string }>>([]);
    const [mail, setMail] = useState({ to: '', cc: '', subject: `Reporte diario ${todayText()}`, senderName: currentUser.displayName || '', details: '', tableOnly: false });
    const [mailPreview, setMailPreview] = useState('');
    const filteredVacationRows = useMemo(
        () => filterVacationRows(vacationRows, vacationResultFilters),
        [vacationRows, vacationResultFilters],
    );
    const vacationMonths = useMemo(
        () => [...new Set(vacationRows.map((row) => row.month))].sort((left, right) => left.localeCompare(right, 'es')),
        [vacationRows],
    );
    const vacationCollaborators = useMemo(() => {
        const collaborators = new Map(vacationRows.map((row) => [row.userId, row.collaborator]));
        return [...collaborators].sort((left, right) => left[1].localeCompare(right[1], 'es'));
    }, [vacationRows]);

    useEffect(() => {
        Promise.all([
            services.$settings.getGeneralSetting(userId, 'jiraSynkTeams'),
            services.$settings.getGeneralSetting(userId, 'jiraSynkStartTime'),
        ]).then(([savedTeams, savedStartTime]) => {
            setTeams(Array.isArray(savedTeams) ? savedTeams : []);
            if (savedStartTime) setManual((value) => ({ ...value, startTime: savedStartTime }));
        }).catch(console.error);
    }, [services, userId]);

    useEffect(() => {
        if (!reportModules.includes(module)) return;
        let active = true;
        setLoadingUsers(true);
        services.$usergroup.getUserGroups().then((groups: Array<{ users?: JiraSynkUser[] }>) => {
            if (!active) return;
            const unique = new Map<string, JiraSynkUser>();
            [currentUser, ...groups.flatMap((group) => group.users || [])].forEach((user) => {
                const id = userIdentity(user);
                if (id && !unique.has(id)) unique.set(id, user);
            });
            setAvailableUsers([...unique.values()].sort((left, right) => (left.displayName || userIdentity(left)).localeCompare(right.displayName || userIdentity(right))));
            const currentId = userIdentity(currentUser);
            setSelectedUserIds((selected) => selected.length ? selected.filter((id) => unique.has(id)) : currentId ? [currentId] : []);
        }).catch((err: unknown) => {
            console.error('Unable to load JiraSynk user groups', err);
            if (active) setError('No se pudieron cargar los usuarios de User Groups.');
        }).finally(() => {
            if (active) setLoadingUsers(false);
        });
        return () => { active = false; };
    }, [module, services, currentUser]);

    useEffect(() => {
        if (!showMailPopup) return;
        const closeOnEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setShowMailPopup(false);
        };
        window.addEventListener('keydown', closeOnEscape);
        return () => window.removeEventListener('keydown', closeOnEscape);
    }, [showMailPopup]);

    useEffect(() => {
        if (module === 'bulk-worklog') setStartTime('08:00');
        if (module === 'daily-report') setFilters((value) => ({ ...value, startDate: todayText(), endDate: todayText() }));
        else if (['range-report', 'capacity-report', 'non-operational-report', 'vacation-report'].includes(module)) setFilters((value) => ({ ...value, startDate: firstDayText(), endDate: todayText() }));
        setReportRows([]);
        setCapacityRows([]);
        setVacationRows([]);
        setVacationResultFilters({ typology: '', month: '', userId: '' });
        setMailPreview('');
        setShowMailPopup(false);
        setShowCapacityAi(false);
        setReportGenerated(false);
        setError(''); setMessage('');
    }, [module]);

    useEffect(() => {
        if (module !== 'manual-worklog') return;
        services.$jira
            .searchTickets('assignee = currentUser() AND resolution = Unresolved ORDER BY updated DESC', ['key', 'summary'], undefined, { maxResults: 100, ignoreWarnings: true })
            .then((issues: any[]) => setAssignedTasks(issues.map((issue) => ({ key: issue.key, summary: issue.fields?.summary || '' }))))
            .catch(() => setAssignedTasks([]));
    }, [module, services]);

    const resolvedFilters = useCallback((): JiraSynkFilters => {
        const selected = new Set(selectedUserIds);
        const users = availableUsers.filter((user) => selected.has(userIdentity(user)));
        if (!users.length) throw new Error('Selecciona al menos un usuario en User Groups.');
        return { ...filters, users, includeCurrentUser: false };
    }, [filters, selectedUserIds, availableUsers]);

    const generateReport = async () => {
        setLoading(true); setReportGenerated(false); setError(''); setMessage(''); setReportRows([]); setCapacityRows([]); setVacationRows([]);
        setVacationResultFilters({ typology: '', month: '', userId: '' });
        setMailPreview(''); setShowMailPopup(false); setShowCapacityAi(false);
        try {
            const activeFilters = resolvedFilters();
            setReportDate(activeFilters.startDate);
            if (module === 'daily-report') {
                activeFilters.endDate = activeFilters.startDate;
                const rows = await generateWorklogReport(deps, activeFilters, 'daily');
                setReportRows(rows);
            } else if (module === 'range-report' || module === 'non-operational-report') {
                withinRange(activeFilters.startDate, activeFilters.endDate, 366);
                const raw = await generateWorklogReport(deps, activeFilters, module === 'range-report' ? 'range' : 'non-operational');
                setReportRows(groupRangeRows(raw, module === 'non-operational-report'));
            } else if (module === 'capacity-report') {
                const rows = await generateCapacityReport(deps, activeFilters); setCapacityRows(rows);
            } else if (module === 'vacation-report') {
                withinRange(activeFilters.startDate, activeFilters.endDate, 730);
                setVacationRows(await generateVacationReport(deps, activeFilters));
            }
        } catch (err: any) { setError(err?.message || 'No se pudo generar el reporte.'); }
        finally { setLoading(false); setReportGenerated(true); }
    };

    const exportCurrent = async () => {
        const rows: Array<Record<string, unknown>> = reportRows.length ? reportExportRows(reportRows) : capacityRows.length ? capacityRows.map((row) => ({
            Colaborador: row.user, 'ETC total': row.totalRemainingHours, 'Días pendientes': row.pendingDays, 'Días planificados': row.plannedDays,
            'Fecha de liberación': row.releaseDate, Detalle: row.details.map((item) => `${item.requestId} - ${item.remainingHours}h - ${item.components} - ${item.expectedDate}`).join('\n'),
        })) : filteredVacationRows.map((row) => ({ Colaborador: row.collaborator, Usuario: row.userId, Tarea: row.issueKey, Resumen: row.summary, Fecha: row.date, Mes: row.month, 'Día laborable': row.workingDay ? 'Sí' : 'No', 'Estado Jira': row.jiraStatus, Tipo: row.type, 'Tipología de Ausencia': row.absenceTypology }));
        if (!rows.length) { setError('No hay resultados para exportar.'); return; }
        await exportJiraSynkWorkbook(`JiraSynk-${module}-${todayText()}`, [{ name: info.title, rows }]);
    };

    const saveTeam = async () => {
        setError('');
        const name = teamName.trim();
        if (!name) { setError('El nombre del equipo es obligatorio.'); return; }
        if (teams.some((team) => team.name.toLowerCase() === name.toLowerCase())) { setError('Ya existe un equipo con ese nombre.'); return; }
        if (teams.length >= 30) { setError('Solo se pueden guardar 30 equipos.'); return; }
        if (teamProject && !/^[A-Z][A-Z0-9_]*$/i.test(teamProject)) { setError('La clave del proyecto no es válida.'); return; }
        const next = [...teams, { name, projectKey: teamProject.trim().toUpperCase(), users: parseUsers(teamUsers) }];
        await services.$settings.saveGeneralSetting(userId, 'jiraSynkTeams', next);
        setTeams(next); setTeamName(''); setTeamProject(''); setTeamUsers(''); setMessage('Equipo guardado correctamente.');
    };

    const removeTeam = async (name: string) => {
        const next = teams.filter((team) => team.name !== name);
        await services.$settings.saveGeneralSetting(userId, 'jiraSynkTeams', next); setTeams(next);
    };

    const loadBulkFile = async (file?: File) => {
        if (!file) return;
        setLoading(true); setError('');
        try { setDraftRows(await validateDraftIssues(deps, await parseBulkWorklogWorkbook(file))); }
        catch (err: any) { setError(err?.message || 'No se pudo leer el archivo.'); }
        finally { setLoading(false); }
    };

    const downloadBulkTemplate = () => downloadXlsx(getWorklogTemplateRows(), 'sample_worklog', 'Worklogs');

    const downloadDeleteTemplate = () =>
        downloadXlsx(
            [
                ['Tarea', 'Fecha', 'Descripcion'],
                ['JA-1001', todayText(), 'Descripción del registro de trabajo que se desea eliminar'],
            ],
            'plantilla_eliminar_worklogs',
            'EliminarIncurridos',
        );

    const loadDeleteFile = async (file?: File) => {
        if (!file) return;
        setLoading(true); setError(''); setMessage(''); setDeleteMatches([]);
        try {
            const rows = await parseDeleteWorkbook(file);
            setDraftRows(rows);
            setMessage(`${rows.length} fila(s) cargada(s). Ejecuta “1. Buscar coincidencias propias” para habilitar la eliminación.`);
        }
        catch (err: any) { setError(err?.message || 'No se pudo leer el archivo.'); }
        finally { setLoading(false); }
    };

    const createManualPreview = () => {
        setError('');
        try {
            withinRange(manual.startDate, manual.endDate, 140);
            if (!/^[A-Z][A-Z0-9_]*-\d+$/i.test(manual.issueKey)) throw new Error('La tarea Jira no es válida.');
            if (!(manual.hours > 0 && manual.hours <= 9)) throw new Error('Las horas deben estar entre 0 y 9.');
            if (!manual.description.trim()) throw new Error('La descripción es obligatoria.');
            const rows: WorklogDraftRow[] = [];
            const cursor = new Date(`${manual.startDate}T12:00:00`); const end = new Date(`${manual.endDate}T12:00:00`);
            while (cursor <= end) {
                if (cursor.getDay() !== 0 && cursor.getDay() !== 6) rows.push({ row: rows.length + 1, issueKey: manual.issueKey.toUpperCase(), date: cursor.toISOString().slice(0, 10), hours: manual.hours, description: manual.description, selected: true, status: 'Pendiente' });
                cursor.setDate(cursor.getDate() + 1);
            }
            if (rows.length > 100) throw new Error('La vista previa supera el máximo de 100 filas.');
            setDraftRows(rows);
        } catch (err: any) { setError(err?.message || 'No se pudo crear la vista previa.'); }
    };

    const submitDrafts = async (time: string) => {
        if (!draftRows.some((row) => row.selected) || !window.confirm('¿Confirmas el registro de los worklogs seleccionados?')) return;
        setLoading(true); setError('');
        if (module === 'manual-worklog') await services.$settings.saveGeneralSetting(userId, 'jiraSynkStartTime', time);
        await uploadDraftRows(deps, draftRows, time, () => setDraftRows([...draftRows]));
        setDraftRows([...draftRows]); setLoading(false);
    };

    const searchDelete = async () => {
        setLoading(true); setError(''); setMessage(''); setDeleteMatches([]);
        try {
            const matches = await findDeleteMatches(deps, draftRows, currentUser);
            setDeleteMatches(matches);
            if (matches.length) {
                setMessage(`${matches.length} coincidencia(s) propia(s) encontrada(s). Ya puedes confirmar la eliminación.`);
            } else {
                setError('No se encontraron worklogs propios que coincidan con la tarea y fecha del archivo. El paso 2 permanece bloqueado por seguridad.');
            }
        }
        catch (err: any) { setError(err?.message || 'No se pudieron buscar los worklogs.'); }
        finally { setLoading(false); }
    };

    const executeDelete = async () => {
        if (!deleteMatches.some((row) => row.selected) || !window.confirm('Esta acción no se puede deshacer. ¿Eliminar los worklogs seleccionados?')) return;
        setLoading(true); await deleteOwnWorklogs(deps, deleteMatches, currentUser, () => setDeleteMatches([...deleteMatches]));
        setDeleteMatches([...deleteMatches]); setLoading(false);
    };

    const reportCount = reportRows.length || capacityRows.length || filteredVacationRows.length;
    const genericAiModules: JiraSynkModule[] = ['daily-report', 'range-report', 'vacation-report', 'non-operational-report'];
    const genericAiData = module === 'vacation-report'
        ? { filters, rows: filteredVacationRows }
        : { filters, rows: reportRows };

    return (
        <div className="jirasynk-module">
            <div className="js-shell">
                <div className="js-kicker">JiraSynk</div>
                <h1 className="js-title"><i className={`fa ${info.icon}`} aria-hidden="true" /> {info.title}</h1>
                <p className="js-subtitle">{info.description}</p>
                {error && <div className="js-alert error"><i className="fa fa-circle-exclamation" /> {error}</div>}
                {message && <div className="js-alert"><i className="fa fa-circle-check" /> {message}</div>}

                {reportModules.includes(module) && (
                    <>
                        <section className="js-panel" aria-label="Filtros del reporte">
                            <div className="js-grid">
                                <label className="js-field">User Groups<Multiselect options={availableUsers.map((user) => ({ value: userIdentity(user), label: user.displayName || user.emailAddress || userIdentity(user) }))} value={selectedUserIds} onChange={(event) => setSelectedUserIds(event.value as string[])} placeholder={loadingUsers ? 'Cargando usuarios…' : 'Selecciona usuarios'} loading={loadingUsers} searchable showSelectAll maxVisibleChips={3} ariaLabel="User Groups" /></label>
                                <label className="js-field">Proyecto opcional<input value={filters.projectKey} onChange={(event) => setFilters({ ...filters, projectKey: event.target.value.toUpperCase() })} placeholder="PROYECTO" /></label>
                                {module === 'capacity-report'
                                    ? <label className="js-field">Creada desde<input type="date" value={filters.capacityMinCreated} onChange={(event) => setFilters({ ...filters, capacityMinCreated: event.target.value })} /></label>
                                    : <label className="js-field">Fecha inicial<input type="date" value={filters.startDate} onChange={(event) => setFilters({ ...filters, startDate: event.target.value, endDate: module === 'daily-report' ? event.target.value : filters.endDate })} /></label>}
                                {module !== 'daily-report' && module !== 'capacity-report' && <label className="js-field">Fecha final<input type="date" value={filters.endDate} onChange={(event) => setFilters({ ...filters, endDate: event.target.value })} /></label>}
                            </div>
                            <div className="js-actions"><button className="js-button" disabled={loading} onClick={generateReport}><i className={`fa ${loading ? 'fa-spinner fa-spin' : 'fa-play'}`} /> {loading ? 'Generando…' : 'Generar'}</button><button className="js-button secondary" disabled={!reportCount} onClick={exportCurrent}><i className="fa fa-file-excel" /> Exportar Excel</button>{module === 'capacity-report' && <button className="js-button ai" disabled={!capacityRows.length || loading} onClick={() => setShowCapacityAi(true)}><i className="fa fa-wand-magic-sparkles" /> Analizar con IA</button>}{genericAiModules.includes(module) && <ReportAi reportId={`jirasynk/${module}`} title={`Análisis IA · ${info.title}`} data={genericAiData} disabled={!reportCount || loading} compact />}{module === 'daily-report' && <button className="js-button secondary" disabled={!reportRows.length} onClick={() => setShowMailPopup(true)}><i className="fa fa-envelope" /> Vista del correo</button>}</div>
                        </section>
                        {module === 'vacation-report' && vacationRows.length > 0 && (
                            <section className="js-panel" aria-label="Filtros de resultados">
                                <div className="js-grid">
                                    <label className="js-field">Tipología de Ausencia
                                        <select value={vacationResultFilters.typology} onChange={(event) => setVacationResultFilters({ ...vacationResultFilters, typology: event.target.value })}>
                                            <option value="">Todas</option>
                                            <option value="Festive">Festive</option>
                                            <option value="Vacation">Vacation</option>
                                        </select>
                                    </label>
                                    <label className="js-field">Mes
                                        <select value={vacationResultFilters.month} onChange={(event) => setVacationResultFilters({ ...vacationResultFilters, month: event.target.value })}>
                                            <option value="">Todos</option>
                                            {vacationMonths.map((month) => <option key={month} value={month}>{month}</option>)}
                                        </select>
                                    </label>
                                    <label className="js-field">Colaborador
                                        <select value={vacationResultFilters.userId} onChange={(event) => setVacationResultFilters({ ...vacationResultFilters, userId: event.target.value })}>
                                            <option value="">Todos</option>
                                            {vacationCollaborators.map(([userId, collaborator]) => <option key={userId} value={userId}>{collaborator}</option>)}
                                        </select>
                                    </label>
                                </div>
                            </section>
                        )}
                        <ReportResults generated={reportGenerated} reportRows={reportRows} capacityRows={capacityRows} vacationRows={filteredVacationRows} />
                    </>
                )}

                {module === 'teams' && <TeamsPanel teams={teams} name={teamName} project={teamProject} users={teamUsers} setName={setTeamName} setProject={setTeamProject} setUsers={setTeamUsers} save={saveTeam} remove={removeTeam} />}

                {module === 'bulk-worklog' && <section className="js-panel"><div className="js-grid"><label className="js-field">Archivo XLSX<input type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={(event) => loadBulkFile(event.target.files?.[0])} /></label><label className="js-field">Hora de inicio predeterminada<input type="time" value={startTime} onChange={(event) => setStartTime(event.target.value)} /></label></div><div className="js-actions"><button className="js-button secondary" disabled={loading} onClick={downloadBulkTemplate}><i className="fa fa-download" /> Descargar plantilla</button><button className="js-button success" disabled={loading || !draftRows.some((row) => row.selected)} onClick={() => submitDrafts(startTime)}><i className="fa fa-cloud-arrow-up" /> Confirmar y registrar</button></div><DraftTable rows={draftRows} setRows={setDraftRows} /></section>}

                {module === 'manual-worklog' && <section className="js-panel"><div className="js-grid"><label className="js-field">Tarea Jira<input list="jirasynk-assigned-tasks" value={manual.issueKey} onChange={(event) => setManual({ ...manual, issueKey: event.target.value })} /><datalist id="jirasynk-assigned-tasks">{assignedTasks.map((issue) => <option key={issue.key} value={issue.key}>{issue.summary}</option>)}</datalist></label><label className="js-field">Fecha inicial<input type="date" value={manual.startDate} onChange={(event) => setManual({ ...manual, startDate: event.target.value })} /></label><label className="js-field">Fecha final<input type="date" value={manual.endDate} onChange={(event) => setManual({ ...manual, endDate: event.target.value })} /></label><label className="js-field">Horas por día<input type="number" min="0.1" max="9" step="0.25" value={manual.hours} onChange={(event) => setManual({ ...manual, hours: Number(event.target.value) })} /></label><label className="js-field">Hora de inicio<input type="time" value={manual.startTime} onChange={(event) => setManual({ ...manual, startTime: event.target.value })} /></label><label className="js-field">Descripción<textarea value={manual.description} onChange={(event) => setManual({ ...manual, description: event.target.value })} /></label></div><div className="js-actions"><button className="js-button secondary" onClick={createManualPreview}>Crear vista previa</button><button className="js-button success" disabled={loading || !draftRows.length} onClick={() => submitDrafts(manual.startTime)}>Confirmar y registrar</button></div><DraftTable rows={draftRows} setRows={setDraftRows} /></section>}

                {module === 'delete-worklog' && <section className="js-panel"><label className="js-field">Archivo XLSX<input type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={(event) => loadDeleteFile(event.target.files?.[0])} /></label><p>Hoja: <strong>EliminarIncurridos</strong>. Columnas: Tarea | Fecha | Descripcion.</p><div className="js-actions"><button className="js-button secondary" disabled={loading} onClick={downloadDeleteTemplate}><i className="fa fa-download" /> Descargar plantilla</button><button className="js-button secondary" disabled={loading || !draftRows.length} onClick={searchDelete}>1. Buscar coincidencias propias</button><button className="js-button danger" title={!deleteMatches.some((row) => row.selected) ? 'Primero busca y selecciona al menos una coincidencia propia' : 'Eliminar los worklogs seleccionados'} disabled={loading || !deleteMatches.some((row) => row.selected)} onClick={executeDelete}>2. Confirmar eliminación</button></div>{deleteMatches.length ? <DeleteTable rows={deleteMatches} setRows={setDeleteMatches} /> : <DraftTable rows={draftRows} setRows={setDraftRows} />}</section>}

            </div>
            {showMailPopup && module === 'daily-report' && (
                <div className="js-modal-backdrop">
                    <section className="js-mail-modal" role="dialog" aria-modal="true" aria-labelledby="js-mail-modal-title">
                        <header className="js-mail-modal-header">
                            <h2 id="js-mail-modal-title">Correo del reporte diario</h2>
                            <button className="js-button secondary" onClick={() => setShowMailPopup(false)} aria-label="Cerrar">
                                <i className="fa fa-times" />
                            </button>
                        </header>
                        <MailPanel
                            mail={mail}
                            setMail={setMail}
                            preview={mailPreview}
                            setPreview={setMailPreview}
                            rows={reportExportRows(reportRows)}
                            date={reportDate}
                        />
                    </section>
                </div>
            )}
            {showCapacityAi && module === 'capacity-report' && capacityRows.length > 0 && (
                <CapacityAiPanel rows={capacityRows} filters={filters} onClose={() => setShowCapacityAi(false)} />
            )}
        </div>
    );
}

function TeamsPanel({ teams, name, project, users, setName, setProject, setUsers, save, remove }: { teams: JiraSynkTeam[]; name: string; project: string; users: string; setName: (v: string) => void; setProject: (v: string) => void; setUsers: (v: string) => void; save: () => void; remove: (v: string) => void }) {
    return <><section className="js-panel"><div className="js-grid"><label className="js-field">Nombre<input value={name} onChange={(e) => setName(e.target.value)} /></label><label className="js-field">Proyecto opcional<input value={project} onChange={(e) => setProject(e.target.value.toUpperCase())} /></label><label className="js-field">Usuarios<textarea rows={5} value={users} onChange={(e) => setUsers(e.target.value)} placeholder="Un usuario por línea" /></label></div><div className="js-actions"><button className="js-button" onClick={save}>Guardar equipo</button></div></section><section className="js-panel"><div className="js-table-wrap"><table className="js-table"><thead><tr><th>Equipo</th><th>Proyecto</th><th>Usuarios</th><th>Acción</th></tr></thead><tbody>{teams.map((team) => <tr key={team.name}><td>{team.name}</td><td>{team.projectKey || 'Todos'}</td><td>{userText(team.users).replace(/\n/g, ', ')}</td><td><button className="js-button danger" onClick={() => remove(team.name)}>Eliminar</button></td></tr>)}</tbody></table></div></section></>;
}

function DraftTable({ rows, setRows }: { rows: WorklogDraftRow[]; setRows: (rows: WorklogDraftRow[]) => void }) {
    if (!rows.length) return <p>No hay filas en la vista previa.</p>;
    return <div className="js-table-wrap"><table className="js-table"><thead><tr><th>Seleccionar</th><th>Fila</th><th>Tarea</th><th>Fecha</th><th>Horas</th><th>Descripción</th><th>Estado</th><th>Error</th></tr></thead><tbody>{rows.map((row, index) => <tr key={`${row.row}-${row.issueKey}`}><td><input type="checkbox" checked={row.selected} disabled={row.status === 'Error' || row.status === 'Registrado'} onChange={(event) => { const next = [...rows]; next[index] = { ...row, selected: event.target.checked }; setRows(next); }} /></td><td>{row.row}</td><td>{row.issueKey}</td><td>{row.date}</td><td>{row.hours}</td><td>{row.description}</td><td><span className={`js-badge ${row.status === 'Registrado' ? 'success' : row.status === 'Error' ? 'error' : ''}`}>{row.status}</span></td><td>{row.error}</td></tr>)}</tbody></table></div>;
}

function DeleteTable({ rows, setRows }: { rows: WorklogDeleteMatch[]; setRows: (rows: WorklogDeleteMatch[]) => void }) {
    return <div className="js-table-wrap"><table className="js-table"><thead><tr><th>Seleccionar</th><th>Tarea</th><th>Fecha</th><th>ID</th><th>Horas</th><th>Autor</th><th>Comentario</th><th>Estado</th></tr></thead><tbody>{rows.map((row, index) => <tr key={`${row.issueKey}-${row.worklogId}`}><td><input type="checkbox" checked={row.selected} onChange={(event) => { const next = [...rows]; next[index] = { ...row, selected: event.target.checked }; setRows(next); }} /></td><td>{row.issueKey}</td><td>{row.date}</td><td>{row.worklogId}</td><td>{(row.seconds / 3600).toFixed(2)}</td><td>{row.author}</td><td>{row.comment}</td><td>{row.status}{row.error ? `: ${row.error}` : ''}</td></tr>)}</tbody></table></div>;
}

function ReportResults({ generated, reportRows, capacityRows, vacationRows }: { generated: boolean; reportRows: JiraSynkReportRow[]; capacityRows: CapacityRow[]; vacationRows: VacationRow[] }) {
    const total = reportRows.length || capacityRows.length || vacationRows.length;
    const hours = reportRows.reduce((sum, row) => sum + row.loggedHours, 0);
    return <><div className="js-metrics"><div className="js-metric"><span>Resultados</span><strong>{total}</strong></div>{reportRows.length > 0 && <div className="js-metric"><span>Horas registradas</span><strong>{hours.toFixed(2)}</strong></div>}{vacationRows.length > 0 && <><div className="js-metric"><span>Colaboradores</span><strong>{new Set(vacationRows.map((row) => row.userId)).size}</strong></div><div className="js-metric"><span>Días laborables</span><strong>{vacationRows.filter((row) => row.workingDay).length}</strong></div></>}</div>{!total ? <section className="js-panel">{generated ? 'No se encontraron resultados para User Groups, proyecto y fechas seleccionados.' : 'Selecciona User Groups, proyecto y fechas; luego pulsa Generar.'}</section> : reportRows.length ? <ReportTable rows={reportRows} /> : capacityRows.length ? <CapacityTable rows={capacityRows} /> : <VacationTable rows={vacationRows} />}</>;
}

function ReportTable({ rows }: { rows: JiraSynkReportRow[] }) {
    return <div className="js-table-wrap"><table className="js-table exportable" data-export-sheet-name="JiraSynk"><thead><tr>{['Usuario','Tarea','Resumen','Padre','Resumen padre','Componente','Tipo','Fecha prevista','Estimado','Ejecutado','ETC','Horas del periodo','Desviación','Desviación %','Progreso','Estimación','Estado Jira','Clasificación','Comentarios'].map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{rows.map((row, index) => <tr key={`${row.issueKey}-${row.userId}-${index}`}><td>{row.user}</td><td>{row.issueUrl ? <a className="js-link" href={row.issueUrl} target="_blank" rel="noreferrer">{row.issueKey}</a> : row.issueKey}</td><td>{row.summary}</td><td>{row.parentKey}</td><td>{row.parentSummary}</td><td>{row.component}</td><td>{row.issueType}</td><td>{row.dueDate}</td><td>{row.originalHours.toFixed(2)}</td><td>{row.executedHours.toFixed(2)}</td><td>{row.remainingHours.toFixed(2)}</td><td>{row.loggedHours.toFixed(2)}</td><td>{row.deviationHours.toFixed(2)}</td><td>{row.deviationPercent === null ? '-' : `${row.deviationPercent.toFixed(1)}%`}</td><td>{row.progressPercent.toFixed(1)}%</td><td><span className={`js-badge ${row.status === 'Completa' ? 'success' : row.status === 'Excedido' ? 'error' : row.status === 'Riesgo' ? 'warning' : ''}`}>{row.status}</span></td><td>{row.jiraStatus}</td><td><span className={`js-badge ${row.classification === 'Bloqueada' ? 'error' : row.classification === 'Entregada' ? 'success' : ''}`}>{row.classification}</span></td><td>{row.comments}</td></tr>)}</tbody></table></div>;
}

function CapacityTable({ rows }: { rows: CapacityRow[] }) {
    return <div className="js-table-wrap"><table className="js-table"><thead><tr><th>Colaborador</th><th>ETC total</th><th>Días pendientes</th><th>Días planificados</th><th>Fecha de liberación</th><th>Detalle</th></tr></thead><tbody>{rows.map((row) => <tr key={row.userId}><td>{row.user}</td><td>{row.totalRemainingHours.toFixed(2)}</td><td>{row.pendingDays.toFixed(2)}</td><td>{row.plannedDays}</td><td>{row.releaseDate}</td><td>{row.details.map((detail) => <div key={detail.issueKey}>{detail.issueUrl ? <a className="js-link" href={detail.issueUrl} target="_blank" rel="noreferrer">{detail.requestId || detail.issueKey}</a> : (detail.requestId || detail.issueKey)} - {detail.remainingHours.toFixed(2)}h - {detail.components} - {detail.expectedDate || 'Sin fecha'}</div>)}</td></tr>)}</tbody></table></div>;
}

function VacationTable({ rows }: { rows: VacationRow[] }) {
    return <div className="js-table-wrap"><table className="js-table"><thead><tr><th>Colaborador</th><th>Usuario</th><th>Tarea</th><th>Resumen</th><th>Fecha</th><th>Mes</th><th>Día laborable</th><th>Estado Jira</th><th>Tipo</th><th>Tipología de Ausencia</th></tr></thead><tbody>{rows.map((row, index) => <tr key={`${row.issueKey}-${row.userId}-${row.date}-${index}`}><td>{row.collaborator}</td><td>{row.userId}</td><td>{row.issueUrl ? <a className="js-link" href={row.issueUrl} target="_blank" rel="noreferrer">{row.issueKey}</a> : row.issueKey}</td><td>{row.summary}</td><td>{row.date || 'Sin worklog utilizable'}</td><td>{row.month}</td><td>{row.workingDay ? 'Sí' : 'No'}</td><td>{row.jiraStatus}</td><td>{row.type}</td><td>{row.absenceTypology || '-'}</td></tr>)}</tbody></table></div>;
}

function MailPanel({
    mail,
    setMail,
    preview,
    setPreview,
    rows,
    date,
}: {
    mail: { to: string; cc: string; subject: string; senderName: string; details: string; tableOnly: boolean };
    setMail: (value: typeof mail) => void;
    preview: string;
    setPreview: (value: string) => void;
    rows: Array<Record<string, unknown>>;
    date: string;
}) {
    const build = () => setPreview(renderDailyMail(rows, { ...mail, date }));
    return (
        <section className="js-panel">
            <div className="js-grid">
                <label className="js-field">Destinatarios<input value={mail.to} onChange={(e) => setMail({ ...mail, to: e.target.value })} /></label>
                <label className="js-field">CC<input value={mail.cc} onChange={(e) => setMail({ ...mail, cc: e.target.value })} /></label>
                <label className="js-field">Asunto<input value={mail.subject} onChange={(e) => setMail({ ...mail, subject: e.target.value })} /></label>
                <label className="js-field">Remitente<input value={mail.senderName} onChange={(e) => setMail({ ...mail, senderName: e.target.value })} /></label>
                <label className="js-field">Detalles<textarea value={mail.details} onChange={(e) => setMail({ ...mail, details: e.target.value })} /></label>
            </div>
            <label><input type="checkbox" checked={mail.tableOnly} onChange={(e) => setMail({ ...mail, tableOnly: e.target.checked })} /> Solo tabla</label>
            <div className="js-actions">
                <button className="js-button" onClick={build}>Generar vista previa</button>
                <button className="js-button secondary" disabled={!preview} onClick={() => downloadEml({ ...mail, html: preview })}>Descargar EML</button>
            </div>
            {preview && <div className="js-panel" dangerouslySetInnerHTML={{ __html: preview }} />}
        </section>
    );
}
