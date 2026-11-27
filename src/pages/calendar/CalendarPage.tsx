import { useEffect, useMemo, useState } from 'react';

import { useLanguage } from '@/i18n';
import { useService } from '@/services/injector';
import type { JiraUser, UserGroup } from '@/types';
import { getUserName } from '@/utils/helpers';

import Calendar from './Calendar';

export default function CalendarPage() {
    const { t } = useLanguage();
    const { $session, $usergroup, $message } = useService('SessionService', 'UserGroupService', 'MessageService');
    const [groups, setGroups] = useState<UserGroup[]>([]);
    const [selectedUserId, setSelectedUserId] = useState('');

    useEffect(() => {
        $usergroup.getUserGroups().then(setGroups).catch((error: unknown) => {
            console.error('Unable to load calendar collaborators:', error);
            $message.error(t('calendar.collaborators.error'));
        });
    }, [$usergroup, $message, t]);

    const collaborators = useMemo(() => {
        const currentId = getUserName($session.CurrentUser.jiraUser, true);
        const unique = new Map<string, JiraUser>();
        for (const group of groups) {
            for (const user of group.users || []) {
                const id = getUserName(user, true);
                if (id && id !== currentId && !unique.has(id)) unique.set(id, user);
            }
        }
        return [...unique.entries()].sort(([, a], [, b]) =>
            (a.displayName || a.emailAddress || '').localeCompare(b.displayName || b.emailAddress || ''),
        );
    }, [groups, $session.CurrentUser.jiraUser]);

    const selectedUser = selectedUserId ? collaborators.find(([id]) => id === selectedUserId)?.[1] : undefined;

    return (
        <div className="calendar-page h-full flex flex-col">
            <div className="flex items-center gap-3 px-4 py-2 border-b border-(--border-color) bg-(--bg-primary)">
                <label htmlFor="calendar-collaborator" className="text-sm font-medium whitespace-nowrap">
                    {t('calendar.collaborator')}
                </label>
                <select
                    id="calendar-collaborator"
                    className="min-w-60 max-w-full rounded-md border border-(--border-color) bg-(--bg-primary) px-3 py-1.5 text-sm text-(--text-primary)"
                    value={selectedUserId}
                    onChange={(event) => setSelectedUserId(event.target.value)}
                >
                    <option value="">{t('calendar.myCalendar')}</option>
                    {collaborators.map(([id, user]) => (
                        <option key={id} value={id}>
                            {user.displayName || user.emailAddress || user.name || id}
                        </option>
                    ))}
                </select>
                {selectedUser && <span className="text-xs text-(--text-secondary)">{t('calendar.readOnly')}</span>}
            </div>
            <Calendar key={selectedUserId || 'my-calendar'} isGadget={false} viewMode="dayGridMonth" selectedUser={selectedUser} />
        </div>
    );
}
