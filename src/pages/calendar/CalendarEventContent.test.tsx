import { createElement } from 'react';

import { renderToStaticMarkup } from 'react-dom/server';

import { describe, expect, it, vi } from 'vitest';

import CalendarEventContent from './CalendarEventContent';

vi.mock('@/services/injector', () => ({
    useService: () => ({
        $utils: {
            formatDate: () => '09:00',
            formatTs: () => '1h',
        },
        $session: { CurrentUser: {} },
    }),
}));

describe('CalendarEventContent', () => {
    it('hides worklog action controls when viewing a collaborator calendar', () => {
        const markup = renderToStaticMarkup(
            createElement(CalendarEventContent, {
                entry: {
                    id: 'worklog-1',
                    title: 'ABC-1',
                    start: new Date('2026-12-01T09:00:00'),
                    end: new Date('2026-12-01T10:00:00'),
                    allDay: false,
                    data: {
                        entryType: 1,
                        sourceObject: { ticketNo: 'ABC-1', totalMins: 60 },
                    },
                } as any,
                context: { view: 'timeGridWeek' } as any,
                settings: { detailsMode: '2' } as any,
                events: [],
                onContextMenu: vi.fn(),
                onUploadWorklog: vi.fn(),
                onCloneWorklog: vi.fn(),
                onCreateWorklog: vi.fn(),
                readOnly: true,
            }),
        );

        expect(markup).not.toContain('fa-ellipsis-v');
        expect(markup).not.toContain('fa-upload');
    });
});
