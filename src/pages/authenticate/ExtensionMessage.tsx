import { useLanguage } from '@/i18n';

import type { ExtensionState } from './types';

function getMessageKey(extnUnavailable: boolean, isExtnValid: boolean, needIntegration: boolean): string {
    if (extnUnavailable) return 'unavailable';
    if (!isExtnValid) return 'outdated';
    if (needIntegration) return 'needIntegration';
    return 'ready';
}

function ExtensionMessage({ extnUnavailable, isExtnValid, needIntegration, extnAccessDeniedReason }: Omit<ExtensionState, 'loading'>) {
    const { t } = useLanguage();
    if (extnAccessDeniedReason && !extnUnavailable) {
        return (
            <div className="text-[13px] leading-relaxed" data-testid="extn-access-denied">
                <p className="text-(--text-secondary)">{t('auth.extension.accessDenied')}</p>
                <p className="mt-2 rounded-md border border-red-200 bg-red-50 px-2.5 py-1.5 text-red-700 break-words dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
                    {extnAccessDeniedReason}
                </p>
            </div>
        );
    }

    const key = getMessageKey(extnUnavailable, isExtnValid, needIntegration);

    return <p className="text-[13px] text-(--text-secondary) leading-relaxed">{t(`auth.extension.${key}`)}</p>;
}

export default ExtensionMessage;
