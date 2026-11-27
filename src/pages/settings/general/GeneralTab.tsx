import { useMemo } from 'react';

import { WeekDaysSelector } from '@/controls';
import { useLanguage, type AppLanguage } from '@/i18n';

import { inject } from '@services';

import { Dropdown, MaskedInput } from '@components';

import { setStartOfWeek } from '@utils/helpers';

import { dateFormats, timeFormats } from '@constants/settings';


const weekDaysArray = [
    { val: 0, key: 'day.default' },
    { val: 1, key: 'day.sunday' },
    { val: 2, key: 'day.monday' },
    { val: 3, key: 'day.tuesday' },
    { val: 4, key: 'day.wednesday' },
    { val: 5, key: 'day.thursday' },
    { val: 6, key: 'day.friday' },
    { val: 7, key: 'day.saturday' },
];

interface GeneralTabProps {
    settings: Record<string, any>;
    onSave: (value: any, field: string) => void;
}

export default function GeneralTab({ settings, onSave }: GeneralTabProps) {
    const { $utils } = inject('UtilsService');
    const { language, setLanguage, t } = useLanguage();

    const dateFormatOptions = useMemo(() => {
        const curDate = new Date();
        return dateFormats.map((f) => ({ format: f, text: $utils.formatDate(curDate, f) }));
    }, [$utils]);

    const timeFormatOptions = useMemo(() => {
        const curDate = new Date();
        return timeFormats.map((f) => ({ format: f, text: $utils.formatDate(curDate, f) }));
    }, [$utils]);

    const handleStartOfWeek = (value: number, field: string) => {
        const numValue = parseInt(value as any);
        onSave(numValue, field);
        setStartOfWeek(numValue);
    };

    return (
        <div className="divide-y divide-(--border-primary)">
            <div className="pb-5">
                <div className="text-sm font-semibold text-(--text-primary) mb-1">{t('language.label')}</div>
                <p className="text-xs text-(--text-secondary) mb-3">{t('general.language.description')}</p>
                <Dropdown
                    className="w-48"
                    options={[
                        { value: 'es', label: t('language.spanish') },
                        { value: 'en', label: t('language.english') },
                    ]}
                    value={language}
                    onChange={(e) => setLanguage(e.value as AppLanguage)}
                />
            </div>

            <div className="pb-5">
                <div className="text-sm font-semibold text-(--text-primary) mb-1">{t('general.dateTime.title')}</div>
                <p className="text-xs text-(--text-secondary) mb-3">{t('general.dateTime.description')}</p>
                <div className="flex gap-3 items-start flex-wrap">
                    <div>
                        <label className="block text-xs font-medium text-(--text-secondary) mb-1">{t('general.dateFormat')}</label>
                        <Dropdown
                            className="w-48"
                            options={dateFormatOptions.map((f) => ({ value: f.format, label: f.text }))}
                            value={settings.dateFormat}
                            onChange={(e) => onSave(e.value, 'dateFormat')}
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-(--text-secondary) mb-1">{t('general.timeFormat')}</label>
                        <Dropdown
                            className="w-44"
                            options={timeFormatOptions.map((f) => ({ value: f.format, label: f.text }))}
                            value={settings.timeFormat}
                            onChange={(e) => onSave(e.value, 'timeFormat')}
                        />
                    </div>
                </div>
            </div>

            <div className="py-5">
                <div className="text-sm font-semibold text-(--text-primary) mb-1">{t('general.displayedHours')}</div>
                <p className="text-xs text-(--text-secondary) mb-3">{t('general.displayedHours.description')}</p>
                <div className="flex gap-3 items-center flex-wrap">
                    <div>
                        <label className="block text-xs font-medium text-(--text-secondary) mb-1">{t('general.from')}</label>
                        <MaskedInput
                            mask="99:99"
                            value={settings.startOfDayDisp}
                            onChange={(e) => onSave(e.value, 'startOfDayDisp')}
                            className="w-28"
                        />
                    </div>
                    <span className="text-(--text-secondary) mt-5">{t('general.to')}</span>
                    <div>
                        <label className="block text-xs font-medium text-(--text-secondary) mb-1">{t('general.until')}</label>
                        <MaskedInput
                            mask="99:99"
                            value={settings.endOfDayDisp}
                            onChange={(e) => onSave(e.value, 'endOfDayDisp')}
                            className="w-28"
                        />
                    </div>
                </div>
            </div>

            <div className="py-5">
                <div className="text-sm font-semibold text-(--text-primary) mb-1">{t('general.workingHours')}</div>
                <p className="text-xs text-(--text-secondary) mb-3">{t('general.workingHours.description')}</p>
                <div className="flex gap-3 items-center flex-wrap">
                    <div>
                        <label className="block text-xs font-medium text-(--text-secondary) mb-1">{t('general.start')}</label>
                        <MaskedInput
                            mask="99:99"
                            value={settings.startOfDay}
                            onChange={(e) => onSave(e.value, 'startOfDay')}
                            className="w-28"
                        />
                    </div>
                    <span className="text-(--text-secondary) mt-5">{t('general.to')}</span>
                    <div>
                        <label className="block text-xs font-medium text-(--text-secondary) mb-1">{t('general.end')}</label>
                        <MaskedInput
                            mask="99:99"
                            value={settings.endOfDay}
                            onChange={(e) => onSave(e.value, 'endOfDay')}
                            className="w-28"
                        />
                    </div>
                </div>
            </div>

            <div className="py-5">
                <div className="text-sm font-semibold text-(--text-primary) mb-1">{t('general.workingDays')}</div>
                <p className="text-xs text-(--text-secondary) mb-3">{t('general.workingDays.description')}</p>
                <WeekDaysSelector value={settings.workingDays} field="workingDays" onChange={onSave} />
            </div>

            <div className="py-5">
                <div className="text-sm font-semibold text-(--text-primary) mb-1">{t('general.startOfWeek')}</div>
                <p className="text-xs text-(--text-secondary) mb-3">{t('general.startOfWeek.description')}</p>
                <Dropdown
                    options={weekDaysArray.map((d) => ({ value: d.val, label: t(d.key) }))}
                    className="w-48"
                    value={settings.startOfWeek}
                    onChange={(e) => handleStartOfWeek(e.value, 'startOfWeek')}
                />
            </div>
        </div>
    );
}
