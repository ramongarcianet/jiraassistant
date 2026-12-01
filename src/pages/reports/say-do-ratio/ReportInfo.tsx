import { isPluginBuild } from '@/constants/build-info';
import { useLanguage } from '@/i18n';

function ReportInfo() {
    const { t } = useLanguage();

    return (
        <div className="p-6 space-y-4">
            <details className="group rounded-xl border border-blue-200 dark:border-blue-800 overflow-hidden" open>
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
                            <span>{t('sayDo.info.description')}</span>
                        </li>
                        <li className="flex gap-2">
                            <i className="fa fa-circle text-[4px] mt-2 text-blue-400 shrink-0" />
                            <span>
                                {t('sayDo.info.configure')}
                            </span>
                        </li>
                        <li className="flex gap-2">
                            <i className="fa fa-circle text-[4px] mt-2 text-blue-400 shrink-0" />
                            <span>
                                <strong>{t('sayDo.info.selectBoards')}</strong> {t('sayDo.info.selectBoardsHelp')}
                            </span>
                        </li>
                        <li className="flex gap-2">
                            <i className="fa fa-circle text-[4px] mt-2 text-blue-400 shrink-0" />
                            <span>
                                <strong>{t('sayDo.info.sprintCount')}</strong> {t('sayDo.info.sprintCountHelp')}
                            </span>
                        </li>
                        <li className="flex gap-2">
                            <i className="fa fa-circle text-[4px] mt-2 text-blue-400 shrink-0" />
                            <span>
                                <strong>{t('sayDo.info.velocitySprints')}</strong> {t('sayDo.info.velocitySprintsHelp')}
                            </span>
                        </li>
                        <li className="flex gap-2">
                            <i className="fa fa-circle text-[4px] mt-2 text-blue-400 shrink-0" />
                            <span>
                                <strong>{t('sayDo.info.nonWorkingDays')}</strong> {t('sayDo.info.nonWorkingDaysHelp')}
                            </span>
                        </li>
                        <li className="flex gap-2">
                            <i className="fa fa-circle text-[4px] mt-2 text-blue-400 shrink-0" />
                            <span>
                                {t('sayDo.info.generate')}
                            </span>
                        </li>
                    </ul>
                </div>
            </details>

            <details className="group rounded-xl border border-emerald-200 dark:border-emerald-800 overflow-hidden">
                <summary
                    className="flex items-center gap-2 px-5 py-3 cursor-pointer
                    bg-emerald-50 dark:bg-emerald-950/30 hover:bg-emerald-100 dark:hover:bg-emerald-950/50
                    text-sm font-semibold text-emerald-800 dark:text-emerald-300 transition-colors
                    list-none [&::-webkit-details-marker]:hidden"
                >
                    <i className="fa fa-table" />
                    <span>{t('sayDo.info.structure')}</span>
                    <i className="fa fa-chevron-right text-xs ml-auto transition-transform group-open:rotate-90" />
                </summary>
                <div className="px-5 py-4 bg-emerald-50/50 dark:bg-emerald-950/20 border-t border-emerald-200 dark:border-emerald-800">
                    <ul className="space-y-2 text-sm text-secondary">
                        <li className="flex gap-2">
                            <i className="fa fa-circle text-[4px] mt-2 text-emerald-400 shrink-0" />
                            <span>
                                {t('sayDo.info.structureSummary')}
                            </span>
                        </li>
                        <li className="flex gap-2">
                            <i className="fa fa-circle text-[4px] mt-2 text-emerald-400 shrink-0" />
                            <span>
                                <strong>{t('sayDo.table.boardName')}:</strong> {t('sayDo.info.boardName')}
                            </span>
                        </li>
                        <li className="flex gap-2">
                            <i className="fa fa-circle text-[4px] mt-2 text-emerald-400 shrink-0" />
                            <span>
                                <strong>{t('sayDo.info.velocityLabel')}</strong> {t('sayDo.info.velocity')}
                            </span>
                        </li>
                        <li className="flex gap-2">
                            <i className="fa fa-circle text-[4px] mt-2 text-emerald-400 shrink-0" />
                            <span>
                                <strong>{t('sayDo.info.ratioLabel')}</strong> {t('sayDo.info.ratio')}
                            </span>
                        </li>
                        <li className="flex gap-2">
                            <i className="fa fa-circle text-[4px] mt-2 text-emerald-400 shrink-0" />
                            <span>
                                <strong>{t('sayDo.info.cycleTimeLabel')}</strong> {t('sayDo.info.cycleTime')}
                            </span>
                        </li>
                        <li className="flex gap-2">
                            <i className="fa fa-circle text-[4px] mt-2 text-emerald-400 shrink-0" />
                            <span>
                                <strong>{t('sayDo.info.sprintsLabel')}</strong> {t('sayDo.info.sprints')}
                            </span>
                        </li>
                        <li className="flex gap-2">
                            <i className="fa fa-circle text-[4px] mt-2 text-emerald-400 shrink-0" />
                            <span>
                                {t('sayDo.info.export')}
                            </span>
                        </li>
                    </ul>
                </div>
            </details>

            <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/20 px-5 py-3">
                <div className="flex gap-2 text-sm text-amber-800 dark:text-amber-200">
                    <i className="fa fa-exclamation-triangle mt-0.5 shrink-0" />
                    <div className="space-y-2">
                        <p>
                        {t('sayDo.info.warning')} {isPluginBuild ? t('sayDo.info.pluginWorkaround') : t('sayDo.info.oauthWorkaround')}
                        </p>
                        {!isPluginBuild && (
                        <p>{t('sayDo.info.oauthLimitation')}</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ReportInfo;
