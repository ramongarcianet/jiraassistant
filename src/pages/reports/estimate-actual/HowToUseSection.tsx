import { useLanguage } from '@/i18n';

function HowToUseSection() {
    const { t } = useLanguage();

    return (
        <details className="group rounded-xl border border-blue-200 dark:border-blue-800 overflow-hidden">
            <summary
                className="flex items-center gap-2 px-5 py-3 cursor-pointer
                bg-blue-50 dark:bg-blue-950/30 hover:bg-blue-100 dark:hover:bg-blue-950/50
                text-sm font-semibold text-blue-800 dark:text-blue-300 transition-colors
                list-none [&::-webkit-details-marker]:hidden"
            >
                <i className="fa fa-info-circle" />
                <span>{t('common.howToUse')}</span>
                <i className="fa fa-chevron-right text-xs ml-auto transition-transform group-open:rotate-90" />
            </summary>
            <div className="px-5 py-4 bg-blue-50/50 dark:bg-blue-950/20 border-t border-blue-200 dark:border-blue-800">
                <ul className="space-y-2 text-sm text-secondary">
                    <li className="flex gap-2">
                        <i className="fa fa-circle text-[4px] mt-2 text-blue-400 shrink-0" />
                        <span>
                            <strong>{t('estimateActual.users')}:</strong> {t('estimateActual.howTo.userList')}
                        </span>
                    </li>
                    <li className="flex gap-2">
                        <i className="fa fa-circle text-[4px] mt-2 text-blue-400 shrink-0" />
                        <span>
                            <strong>{t('estimateActual.dateRange')}:</strong> {t('estimateActual.howTo.dateRange')}
                        </span>
                    </li>
                    <li className="flex gap-2">
                        <i className="fa fa-circle text-[4px] mt-2 text-blue-400 shrink-0" />
                        <span>
                            <strong>{t('estimateActual.projects')}:</strong> {t('estimateActual.howTo.projects')}
                        </span>
                    </li>
                    <li className="flex gap-2">
                        <i className="fa fa-circle text-[4px] mt-2 text-blue-400 shrink-0" />
                        <span>
                            <strong>{t('estimateActual.tickets')}:</strong> {t('estimateActual.howTo.tickets')}
                        </span>
                    </li>
                    <li className="flex gap-2">
                        <i className="fa fa-circle text-[4px] mt-2 text-blue-400 shrink-0" />
                        <span>
                            <strong>{t('estimateActual.estimateType')}:</strong> {t('estimateActual.howTo.estimateType')}
                        </span>
                    </li>
                    <li className="flex gap-2">
                        <i className="fa fa-circle text-[4px] mt-2 text-amber-500 shrink-0" />
                        <span>
                            <strong>{t('common.note')}:</strong> {t('estimateActual.howTo.note')}
                        </span>
                    </li>
                </ul>
            </div>
        </details>
    );
}

export default HowToUseSection;
