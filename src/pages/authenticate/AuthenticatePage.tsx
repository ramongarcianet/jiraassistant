import { useCallback, useEffect, useState } from 'react';

import { useNavigate } from 'react-router';

import { validateIfWebApp } from '@/common/proxy';
import { buildMode, isAppBuild, isWebBuild } from '@/constants/build-info';
import { getJiraCloudOAuthAuthorizeUrl } from '@/constants/oauth';
import { StoreUrls, WebSiteUrl } from '@/constants/urls';
import { Dialog } from '@/dialogs';
import { useLanguage } from '@/i18n';
import { BROWSER_NAME } from '@/utils/browsers';

import AuthFooter from './AuthFooter';
import AuthTypeCard from './AuthTypeCard';
import ExtensionMessage from './ExtensionMessage';
import type { AuthenticatePageProps, ExtensionState } from './types';

const storeUrl = StoreUrls[BROWSER_NAME as keyof typeof StoreUrls] || WebSiteUrl;

export default function AuthenticatePage({
    isExtnValid: propExtnValid,
    extnUnavailable: propExtnUnavailable,
    needIntegration: propNeedIntegration,
    extnAccessDeniedReason: propExtnAccessDeniedReason,
    onAuthTypeChosen,
}: AuthenticatePageProps) {
    const navigate = useNavigate();
    const { t } = useLanguage();
    const hasRendererProps = propExtnValid !== undefined || propExtnUnavailable !== undefined;

    const [extnState, setExtnState] = useState<ExtensionState>({
        extnUnavailable: propExtnUnavailable ?? true,
        isExtnValid: propExtnValid ?? false,
        needIntegration: propNeedIntegration ?? false,
        extnAccessDeniedReason: propExtnAccessDeniedReason,
        loading: !hasRendererProps,
    });

    useEffect(() => {
        if (!isWebBuild) {
            setExtnState((prev) => ({ ...prev, loading: false }));
            return;
        }

        const state = {
            extnUnavailable: true,
            isExtnValid: false,
            needIntegration: false,
        };

        validateIfWebApp(state)
            .then((result) => {
                if (result && typeof result === 'object') {
                    setExtnState({
                        extnUnavailable: result.extnUnavailable ?? true,
                        isExtnValid: result.isExtnValid ?? false,
                        needIntegration: result.needIntegration ?? false,
                        extnAccessDeniedReason: result.extnAccessDeniedReason,
                        loading: false,
                    });

                    // When the state is already validated during initialization, the user has chosen to come here to switch the integration.
                    if (result.authReady && !hasRendererProps) {
                        if (onAuthTypeChosen) {
                            onAuthTypeChosen('1');
                        } else {
                            navigate('/integrate');
                        }
                    }
                } else {
                    setExtnState((prev) => ({ ...prev, loading: false }));
                }
            })
            .catch(() => {
                setExtnState((prev) => ({ ...prev, loading: false }));
            });
    }, [navigate, hasRendererProps, onAuthTypeChosen]);

    const navigateToStore = useCallback(() => {
        window.open(storeUrl);
    }, []);

    const extnSelected = useCallback(() => {
        if (extnState.needIntegration) {
            navigate('/integrate/extn');
        } else if (onAuthTypeChosen) {
            onAuthTypeChosen('1');
        } else {
            navigate('/integrate');
        }
    }, [extnState.needIntegration, navigate, onAuthTypeChosen]);

    const basicAuthSelected = useCallback(() => {
        navigate('/integrate/basic');
    }, [navigate]);

    const oAuthSelected = useCallback(() => {
        const message = (
            <span>
                {t('auth.oauth.confirm.intro')}
                <br />
                <br />
                {t('auth.oauth.confirm.details')}
            </span>
        );
        Dialog.yesNo(message, t('auth.oauth.confirm.title')).then(() => {
            document.location.href = getJiraCloudOAuthAuthorizeUrl({
                initSource: buildMode,
                authType: '2',
            });
        });
    }, [t]);

    const allowExtn = !extnState.extnUnavailable && extnState.isExtnValid && !extnState.extnAccessDeniedReason;

    const extensionBadge = extnState.extnUnavailable ? (
        <button
            className="bg-emerald-500 text-white text-xs font-semibold px-2.5 py-1 rounded-full cursor-pointer hover:bg-emerald-600 transition-colors shadow-sm"
            onClick={(e) => {
                e.stopPropagation();
                navigateToStore();
            }}
            title={t('auth.install.title')}
        >
            {t('auth.install')}
        </button>
    ) : !extnState.isExtnValid ? (
        <button
            className="bg-amber-500 text-white text-xs font-semibold px-2.5 py-1 rounded-full cursor-pointer hover:bg-amber-600 transition-colors shadow-sm"
            onClick={(e) => {
                e.stopPropagation();
                navigateToStore();
            }}
            title={t('auth.update.title')}
        >
            {t('auth.update')}
        </button>
    ) : null;

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 p-4">
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-200/30 dark:bg-blue-900/20 rounded-full blur-3xl" />
                <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-200/30 dark:bg-purple-900/20 rounded-full blur-3xl" />
            </div>

            <div className="relative w-full max-w-[520px]">
                <div className="bg-[var(--bg-primary)]/95 backdrop-blur-sm rounded-2xl shadow-[var(--shadow-xl)] overflow-hidden border border-[var(--border-primary)]">
                    <div className="p-4 sm:p-8">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/25">
                                <i className="fa fa-bolt text-white text-xl" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-[var(--text-primary)] leading-tight">Jira Assistant</h1>
                                <p className="text-sm text-[var(--text-secondary)]">{t('auth.chooseMethod')}</p>
                            </div>
                        </div>

                        <div className="space-y-0">
                            {!isAppBuild && !extnState.loading && (
                                <AuthTypeCard
                                    title={t('auth.browserExtension')}
                                    icon={<i className="fa fa-puzzle-piece text-lg" />}
                                    onClick={extnSelected}
                                    disabled={!allowExtn}
                                    testId="extn-auth"
                                    badge={extensionBadge}
                                    accentColor="green"
                                >
                                    <ExtensionMessage
                                        extnUnavailable={extnState.extnUnavailable}
                                        isExtnValid={extnState.isExtnValid}
                                        needIntegration={extnState.needIntegration}
                                        extnAccessDeniedReason={extnState.extnAccessDeniedReason}
                                    />
                                </AuthTypeCard>
                            )}

                            <AuthTypeCard
                                title={t('auth.oauth')}
                                description={t('auth.oauth.description')}
                                icon={<i className="fa fa-shield text-lg" />}
                                onClick={oAuthSelected}
                                testId="o-auth"
                                accentColor="blue"
                            />

                            <AuthTypeCard
                                title={t('auth.basic')}
                                description={t('auth.basic.description')}
                                icon={<i className="fa fa-key text-lg" />}
                                onClick={basicAuthSelected}
                                testId="basic-auth"
                                accentColor="purple"
                            />
                        </div>
                    </div>
                    <AuthFooter />
                </div>
            </div>
        </div>
    );
}
