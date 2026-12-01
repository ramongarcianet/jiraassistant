import { memo, useCallback, useEffect, useRef, useMemo } from 'react';

import type { DateSelectedCallbackArg } from '@components';
import { Button, Multiselect } from '@components';

import DateRangePicker from '../../../controls/DateRangePicker';
import { useWorklogStore, useWorklogDispatch } from '../datastore';
import { getWorklogUserIdentity } from '../utils';

import ChooseBoard from './ChooseBoard';

interface CustomActionsProps {
    onInputChanged: () => void;
    onUsersChanged: (userIds: string[]) => void;
    showGroupsPopup: () => void;
}

function CustomActions({ onInputChanged, onUsersChanged, showGroupsPopup }: CustomActionsProps) {
    const { userListMode, timeframeType, dateRange, userGroups, worklogUserIds } = useWorklogStore();
    const dispatch = useWorklogDispatch();

    const showUserBtn = userListMode === '2' || userListMode === '4';

    const handleChange = useCallback(
        (e: DateSelectedCallbackArg) => {
            const [fromDate, toDate] = e.value;
            dispatch({ dateRange: { fromDate, toDate } });
        },
        [dispatch],
    );

    const dateRangeValue = useMemo<[Date, Date] | undefined>(() => {
        const { fromDate, toDate } = dateRange || {};
        if (!fromDate || !toDate) {
            return undefined;
        }
        return [fromDate instanceof Date ? fromDate : new Date(fromDate), toDate instanceof Date ? toDate : new Date(toDate)];
    }, [dateRange]);

    const userOptions = useMemo(() => {
        const users = new Map<string, any>();
        (userGroups || []).forEach((group: any) => (group.users || []).forEach((user: any) => {
            const id = getWorklogUserIdentity(user);
            if (id && !users.has(id)) users.set(id, user);
        }));
        return [...users.entries()]
            .map(([value, user]) => ({ value, label: user.displayName || user.emailAddress || user.name || user.accountId || value }))
            .sort((left, right) => left.label.localeCompare(right.label));
    }, [userGroups]);

    return (
        <>
            {timeframeType === '1' && <ChooseBoard onChange={onInputChanged} />}
            {timeframeType === '2' && <DateRangeSelector value={dateRangeValue} onChange={handleChange} onInputChanged={onInputChanged} />}
            <div className="flex min-w-64 items-center gap-2">
                <span className="whitespace-nowrap text-xs font-medium text-secondary">User Groups</span>
                <Multiselect
                    options={userOptions}
                    value={worklogUserIds || []}
                    onChange={(event) => onUsersChanged(event.value as string[])}
                    placeholder="Selecciona usuarios"
                    searchable
                    showSelectAll
                    maxVisibleChips={2}
                    ariaLabel="User Groups"
                />
            </div>
            {showUserBtn && (
                <Button
                    layout="plain"
                    leftIcon={<i className="fa fa-users" />}
                    onClick={showGroupsPopup}
                    title="Add users / groups to report"
                    size="sm"
                />
            )}
        </>
    );
}

export default memo(CustomActions);

interface DateRangeSelectorProps {
    value: [Date, Date] | undefined;
    onChange: (e: DateSelectedCallbackArg) => void;
    onInputChanged: () => void;
}

function DateRangeSelector({ value, onChange, onInputChanged }: DateRangeSelectorProps) {
    const isFirstRender = useRef(true);
    const onInputChangedRef = useRef(onInputChanged);

    useEffect(() => {
        onInputChangedRef.current = onInputChanged;
    }, [onInputChanged]);

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        onInputChangedRef.current();
    }, [value]);

    return <DateRangePicker value={value} onChange={onChange} />;
}
