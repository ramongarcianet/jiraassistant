import { useLanguage, type AppLanguage } from '@/i18n';

export default function LanguagePicker() {
    const { language, setLanguage, t } = useLanguage();

    return (
        <label className="relative flex items-center" title={t('language.label')}>
            <i className="fa fa-language pointer-events-none absolute left-2 text-xs text-(--text-secondary)" />
            <select
                aria-label={t('language.label')}
                value={language}
                onChange={(event) => setLanguage(event.target.value as AppLanguage)}
                className="h-8 cursor-pointer appearance-none rounded-md border border-(--border-primary) bg-(--bg-primary) py-1 pl-7 pr-6 text-xs font-semibold text-(--text-primary) outline-none hover:bg-(--bg-secondary) focus:border-(--primary-color)"
            >
                <option value="es">ES</option>
                <option value="en">EN</option>
            </select>
            <i className="fa fa-angle-down pointer-events-none absolute right-2 text-[10px] text-(--text-secondary)" />
        </label>
    );
}

