import moment from 'moment';

import { inject } from '../../services/injector';

import {
    filterDaysWithoutWorklog,
    generateUserDayWiseData,
    getEpicDetails,
    getUserWiseWorklog,
    getWeekHeader,
} from './userdaywise/utils_group';
import { generateFlatWorklogData, generateIssueDayWiseData, getFieldsToFetch, getProjectKeys, getSelectedUserGroups, getUniqueUsersFromGroup } from './utils';

const maxReportDays = 93;
const maxReportIssues = 1000;
const maxReportWorklogs = 50000;

export function generateRangeReport(setState: any, getState: any) {
    return async function () {
        const newState: any = { loadingData: false };
        try {
            setState({ loadingData: true, errorTitle: '', errorMessage: '' });

            const {
                dateRange: { fromDate, toDate },
            } = getState();
            if (!fromDate || !toDate) {
                return null;
            }

            const result = await generateWorklogReportForDateRange(
                moment(fromDate).startOf('day'),
                moment(toDate).endOf('day'),
                getState(),
            );

            if (!result) {
                const { $message } = inject('MessageService');
                $message.warning('No worklog information returned matching your filters', 'No data available');
                return;
            }

            const { groupReport, flatWorklogs, issueDayWise } = result;
            newState.groupReport = groupReport;
            newState.flatWorklogs = flatWorklogs;
            newState.issueDayWise = issueDayWise;

            newState.reportLoaded = true;
        } catch (err: any) {
            console.error('Error pulling range report:', err);
            const { $message } = inject('MessageService');

            const errorMessage = err.message || err.error?.errorMessages?.[0] || 'Unknown error. Check the console for more details';
            const errorTitle = err.message ? 'Worklog report' : 'Unknown error';
            setState({ errorTitle, errorMessage });
            $message.error(errorMessage, errorTitle);
        } finally {
            setState(newState);
        }
    };
}

async function generateWorklogReportForDateRange(fromDate: moment.Moment, toDate: moment.Moment, state: any) {
    const {
        $session: {
            CurrentUser: { epicNameField },
        },
    } = inject('SessionService');
    const reportDays = toDate.clone().startOf('day').diff(fromDate.clone().startOf('day'), 'days') + 1;
    if (reportDays > maxReportDays) {
        throw new Error(`The selected range has ${reportDays} days. Worklog Report supports up to ${maxReportDays} days at once.`);
    }

    const issues = await getIssuesWithWorklogFor(fromDate, toDate, state, epicNameField?.id);
    if (!issues.length) {
        return;
    }
    if (issues.length > maxReportIssues) {
        throw new Error(`The report returned ${issues.length} issues. Narrow the users, projects, JQL or date range to ${maxReportIssues} issues or fewer.`);
    }
    const epicDetails = await getEpicDetails(issues, epicNameField?.id);

    const input = prepareInputForGeneration(issues, fromDate, toDate, state, epicDetails, undefined, maxReportWorklogs);
    const worklogCount = Object.values(input.userwiseLog).reduce(
        (count: number, user: any) => count + (user.logData?.length || 0),
        0,
    );
    if (worklogCount > maxReportWorklogs) {
        throw new Error(
            `The report contains ${worklogCount} worklogs after applying the selected users and date range. Narrow the filters to ${maxReportWorklogs} worklogs or fewer.`,
        );
    }

    const { userListMode, reportUserGrp } = state;
    const savedGroups = getSelectedUserGroups(state);
    const useGroups = userListMode === '2' && reportUserGrp === '1';
    if (!useGroups && reportUserGrp !== '1') {
        const { groupByFunc, getGroupName } = getGroupingFunction(reportUserGrp, epicNameField?.id, epicDetails);

        const flatWorklogs: any[] = [];
        const groupReport: any = issues
            .reduce((groups: any[], issue: any) => {
                const groupKey = groupByFunc(issue);
                let group = groups.find((g) => g.key === groupKey);
                if (!group) {
                    group = { key: groupKey, values: [] };
                    groups.push(group);
                }
                group.values.push(issue);
                return groups;
            }, [])
            .map(({ values }: any) => ({ issues: values, grpName: getGroupName(values) }))
            .sort((a: any, b: any) => a.grpName.localeCompare(b.grpName))
            .reduce(
                (obj: any, { grpName, issues: grpIssues }: any) => {
                    const groupedInput = prepareInputForGeneration(
                        grpIssues,
                        fromDate,
                        toDate,
                        state,
                        epicDetails,
                        obj.dates,
                        maxReportWorklogs,
                    );
                    if (userListMode === '2') {
                        groupedInput.userwiseLogArr = withSavedUserSettings(groupedInput.userwiseLogArr, savedGroups);
                    }
                    const {
                        flatWorklogs: flatData,
                        groupReport: { dates, groupedData: g },
                    } = formGroupedWorklogs(groupedInput, state, undefined, grpName) as any;

                    obj.dates = dates;

                    if (!(g as any).grandTotal) {
                        return obj;
                    }

                    flatWorklogs.push(...flatData);

                    const [grp] = g;
                    grp.name = grpName;
                    delete grp.isDummy;
                    const { groupedData } = obj;
                    groupedData.push(grp);

                    groupedData.grandTotal = (groupedData.grandTotal || 0) + ((g as any).grandTotal || 0);
                    groupedData.grandTotalCost = (groupedData.grandTotalCost || 0) + ((g as any).grandTotalCost || 0);
                    groupedData.total = sumAndMergeObjectProps(groupedData.total, (g as any).total);
                    groupedData.totalCost = sumAndMergeObjectProps(groupedData.totalCost, (g as any).totalCost);

                    return obj;
                },
                { groupedData: [] as any },
            );

        groupReport.dates = filterDaysWithoutWorklog(state.daysToHide, groupReport.dates);
        groupReport.weeks = getWeekHeader(groupReport.dates);

        const issueDayWise = generateIssueDayWiseData(groupReport, state);
        return { flatWorklogs, groupReport, issueDayWise };
    } else {
        const result: any = formGroupedWorklogs(input, state, useGroups ? savedGroups : undefined);
        result.issueDayWise = generateIssueDayWiseData(result.groupReport, state);

        return result;
    }
}

function getGroupingFunction(reportUserGrp: string, epicNameField?: string, epicDetails?: any) {
    if (reportUserGrp === '3') {
        return {
            getGroupName: (issues: any[]) => {
                const { name } = issues[0].fields.issuetype;
                return name;
            },
            groupByFunc: (issue: any) => issue.fields.issuetype.id,
        };
    } else if (reportUserGrp === '4' && epicNameField) {
        return {
            getGroupName: (issues: any[]) => {
                const epic = issues[0].fields[epicNameField];
                const summary = epic && epicDetails?.[epic]?.fields.summary;
                const display = summary ? `${epic} - ${summary}` : epic;

                return display || '<Issues without epic>';
            },
            groupByFunc: (issue: any) => issue.fields[epicNameField],
        };
    } else {
        return {
            getGroupName: (issues: any[]) => {
                const { name, key } = issues[0].fields.project;
                return `${name} (${key})`;
            },
            groupByFunc: (issue: any) => issue.fields.project.key,
        };
    }
}

function sumAndMergeObjectProps(obj1: any, obj2: any) {
    if (!obj1) {
        return obj2;
    } else if (!obj2) {
        return obj1;
    } else {
        const newObj = { ...obj1 };
        Object.keys(obj2).forEach((k) => {
            newObj[k] = (newObj[k] || 0) + (obj2[k] || 0);
        });
        return newObj;
    }
}

function formGroupedWorklogs(input: any, _state: any, userGroups?: any[], grpName?: string) {
    const { userwiseLog, userwiseLogArr, settings } = input;

    if (!userGroups || !userGroups.length) {
        userGroups = [createGroupObjectWithUsers(userwiseLogArr, grpName)];
    }

    const groupReport = generateUserDayWiseData(userwiseLog, userGroups, settings);
    const flatWorklogs = generateFlatWorklogData(userwiseLog, userGroups);

    return { groupReport, flatWorklogs };
}

function prepareInputForGeneration(
    issues: any[],
    fromDate: moment.Moment,
    toDate: moment.Moment,
    state: any,
    epicDetails: any,
    dates?: any,
    maxWorklogs?: number,
) {
    const { userwiseLog, userwiseLogArr } = getUserWiseWorklog(issues, fromDate, toDate, state, epicDetails, maxWorklogs);

    const settings = {
        fromDate: fromDate.toDate(),
        toDate: toDate.toDate(),
        timeZone: state.timeZone,
        dates,
        daysToHide: !dates ? state.daysToHide : null,
    };

    return { userwiseLog, userwiseLogArr, settings };
}

const noGroupName = '';

function isSavedUser(saved: any, user: any): boolean {
    if (saved.accountId || user.accountId) {
        return saved.accountId === user.accountId;
    }
    return !!saved.name && saved.name === user.name;
}

/** Users of a group generated per project, issue type or epic keep the cost and time zone they have in the saved user groups. */
function withSavedUserSettings(users: any[], savedGroups?: any[]) {
    if (!savedGroups?.length) {
        return users;
    }

    return users.map((user) => {
        for (const group of savedGroups) {
            const saved = group.users?.find((u: any) => isSavedUser(u, user));
            if (saved) {
                const userTimeZone = saved.timeZone && saved.timeZone !== 'GRP_TZ' ? saved.timeZone : group.timeZone;
                return { ...user, costPerHour: saved.costPerHour, timeZone: userTimeZone, groupTimeZone: group.timeZone };
            }
        }
        return user;
    });
}
function createGroupObjectWithUsers(users: any[], name?: string) {
    const result = users.reduce(
        (obj, u) => {
            obj.totalHours += u.totalHours || 0;
            obj.totalCost += u.totalCost || 0;
            return obj;
        },
        { totalHours: 0, totalCost: 0 },
    );

    return { isDummy: true, name: name || noGroupName, users, ...result };
}

async function getIssuesWithWorklogFor(fromDate: moment.Moment, toDate: moment.Moment, state: any, epicNameField?: string) {
    const svc = inject('JiraService');

    const { fieldsToFetch, additionalJQL } = getFieldsToFetch(state, epicNameField, {
        projects: getProjectKeys(state, true),
        users: getUniqueUsersFromGroup(state, true),
    });

    const userList = getUniqueUsersFromGroup(state);
    const projectKeys = getProjectKeys(state);

    if (userList?.length === 0 || projectKeys?.length === 0) {
        throw Error('Either userlist or project is required for generating worklog report');
    }

    const authorJQL = userList ? `worklogAuthor in ("${userList.join('","')}")` : '';
    const projectJQL = projectKeys ? `project in ("${projectKeys.join('","')}")` : '';
    const settJQL = authorJQL || projectJQL ? `(${authorJQL}${authorJQL && projectJQL ? ' OR ' : ''}${projectJQL}) AND ` : '';

    const dateJQL = `(worklogDate >= '${fromDate.clone().add(-1, 'days').format('YYYY-MM-DD')}' and worklogDate <= '${toDate.clone().add(1, 'days').format('YYYY-MM-DD')}') `;
    const jql = `${settJQL}${dateJQL}${additionalJQL}`;

    const { issues, hasMore } = await svc.$jira.searchTicketsUpTo(
        jql,
        fieldsToFetch.filter((field: string) => field !== 'worklog'),
        maxReportIssues,
    );
    if (hasMore) {
        throw new Error(`The report returned more than ${maxReportIssues} issues. Narrow the users, projects, JQL or date range.`);
    }

    await svc.$jira.validateForWorklogs(issues, fromDate.toDate(), toDate.toDate());
    return issues;
}
