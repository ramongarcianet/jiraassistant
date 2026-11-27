import { useCallback, useEffect, useRef, useState } from 'react';

import { useNavigate } from 'react-router';

import { executeService } from '@/common/proxy';
import { isExtnAccessDenied } from '@/common/proxy-helper';
import { ApiUrls } from '@/constants/api-urls';
import { buildMode, isExtnBuild, isQuickView, isWebBuild, redirectToRoute } from '@/constants/build-info';
import { getJiraCloudOAuthAuthorizeUrl } from '@/constants/oauth';
import config from '@/customize';
import { translate, useLanguage } from '@/i18n';
import BackupImporter from '@/layouts/default-layout/BackupImporter';
import { useService } from '@/services/injector';
import { BROWSER_NAME } from '@/utils/browsers';
import { clearEnd } from '@/utils/helpers';
import { assertJiraUserProfile, type JiraUserProfile } from '@/utils/jira-profile';

import { Button, TextInput } from '@components';

import { getJiraUrlError, reportIntegrationFailure } from './integration-helpers';
import SettingsMenu from './SettingsMenu';

const isFirefox = BROWSER_NAME === 'firefox';
function getJiraRootUrl(url: string): string {
    return url.replace(/^(.*\/\/[^/?#]*).*$/, '$1');
}

interface CookieIntegrationProps {
    setAuthType?: (authType: string) => void;
}

function CookieIntegration({ setAuthType }: CookieIntegrationProps) {
    const navigate = useNavigate();
    const { t } = useLanguage();
    const [jiraUrl, setJiraUrl] = useState(config.settings.defaultIntegrateUrl || '');
    const [isLoading, setIsLoading] = useState(false);
    const autoIntegrationStarted = useRef(false);
    const waitingForJiraLogin = useRef(false);

    const services = useService('AjaxService', 'MessageService', 'SessionService', 'SettingsService', 'UserService', 'AppBrowserService');

    const openJiraLogin = useCallback(
        async (root: string) => {
            waitingForJiraLogin.current = true;
            try {
                await services.$jaBrowserExtn.openPopup(root);
            } catch (err) {
                console.error('Unable to open Jira/Okta login popup:', err);
                services.$jaBrowserExtn.openTab(root, 'JiraOktaLogin');
            }
        },
        [services],
    );

    useEffect(() => {
        if (isExtnBuild && !jiraUrl) {
            services.$jaBrowserExtn
                .getCurrentUrl()
                .then((url: string) => {
                    const root = getJiraRootUrl(url);
                    if (root && root.length > 20 && root.startsWith('http')) {
                        setJiraUrl(root);
                    }
                })
                .catch(console.error);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const openDashboard = useCallback(
        async (id: number) => {
            if (id <= 0) {
                return;
            }

            try {
                await executeService('SELF', 'RELOAD', [], services.$message);
            } catch (err) {
                console.error('Unable to reload BG Listeners', err);
            }

            await services.$settings.set('CurrentUserId', id);

            if (setAuthType) {
                setAuthType('1');
            } else if (isExtnBuild) {
                services.$jaBrowserExtn.openTab('/index.html');
                window.close();
            } else {
                redirectToRoute();
            }
        },
        [services, setAuthType],
    );

    const handleDBError = useCallback(() => {
        services.$message.error(translate('integrate.storage.message'), translate('integrate.storage.title'));
        return -1;
    }, [services]);

    const integrateWith = useCallback(
        async (root: string, retryWith: (root: string) => void) => {
            const hasPermission = await services.$jaBrowserExtn.requestPermission(null, root);
            services.$session.userId = undefined;

            let profile: JiraUserProfile;
            try {
                const response: unknown = await services.$ajax.request('GET', ApiUrls.mySelf, undefined, undefined, true);
                assertJiraUserProfile(response);
                profile = response;
            } catch (err) {
                reportIntegrationFailure(err, {
                    root,
                    $message: services.$message,
                    retryWith,
                    unauthorizedMessage: translate('integrate.cookie.unauthorized'),
                    permissionDeniedMessage: hasPermission
                        ? undefined
                        : translate(isWebBuild ? 'integrate.permission.web' : 'integrate.permission.extension'),
                    onUnauthorized: () => void openJiraLogin(root),
                });
                return;
            }

            try {
                const userId = await services.$user.createUser(profile, root);
                await openDashboard(userId);
            } catch (err) {
                if (isExtnAccessDenied(err)) {
                    throw err;
                }
                console.error('JA: Unable to save the integration:', err);
                handleDBError();
            }
        },
        [services, openDashboard, handleDBError, openJiraLogin],
    );

    const tryIntegrate = useCallback(
        async (root: string) => {
            setJiraUrl(root);
            services.$session.rootUrl = root;
            setIsLoading(true);

            try {
                await integrateWith(root, tryIntegrate);
            } catch (err) {
                if (isExtnAccessDenied(err)) {
                    services.$message.error(err.message, translate('integrate.error.extensionDenied'));
                } else {
                    console.error('JA: Integration failed:', err);
                    services.$message.error(translate('integrate.error.failed'), translate('integrate.error.failed.title'));
                }
            } finally {
                setIsLoading(false);
            }
        },
        [services, integrateWith],
    );

    const integrate = useCallback(() => {
        const root = clearEnd(clearEnd(jiraUrl.trim(), '/'), '\\');
        const urlError = getJiraUrlError(root);
        if (urlError) {
            services.$message.warning(urlError, translate('integrate.error.invalidUrl.title'));
            return;
        }
        tryIntegrate(root);
    }, [jiraUrl, tryIntegrate, services]);

    useEffect(() => {
        const defaultUrl = config.settings.defaultIntegrateUrl;
        if (!defaultUrl || autoIntegrationStarted.current) {
            return;
        }

        autoIntegrationStarted.current = true;
        void tryIntegrate(defaultUrl);
    }, [tryIntegrate]);

    useEffect(() => {
        const retryAfterLogin = () => {
            if (!waitingForJiraLogin.current || isLoading) {
                return;
            }

            waitingForJiraLogin.current = false;
            void tryIntegrate(jiraUrl);
        };

        window.addEventListener('focus', retryAfterLogin);
        return () => window.removeEventListener('focus', retryAfterLogin);
    }, [isLoading, jiraUrl, tryIntegrate]);

    const startOAuth = useCallback(() => {
        const url = getJiraCloudOAuthAuthorizeUrl({
            initSource: buildMode,
            authType: '1',
        });

        if (isWebBuild || !isQuickView) {
            document.location.href = url;
        } else {
            services.$jaBrowserExtn.openTab(url, 'JAOAuth2Win');
            window.close();
        }
    }, [services]);

    const handleMenuClick = useCallback(
        (index: number, importSettings: () => void) => {
            switch (index) {
                case 0: // Import Settings
                    importSettings();
                    break;
                case 1: // Options
                    services.$jaBrowserExtn.openTab(isWebBuild ? '/options' : '/index.html#/options');
                    break;
                case 3: // Use Jira OAuth
                    startOAuth();
                    break;
                case 4: // Use Basic Auth
                    navigate('/integrate/basic/1');
                    break;
            }
        },
        [services, startOAuth, navigate],
    );

    const onSettingsImport = useCallback(() => {
        if (isWebBuild && setAuthType) {
            setAuthType('1');
        } else if (isQuickView) {
            services.$jaBrowserExtn.openTab('/index.html');
            window.close();
        } else {
            redirectToRoute();
        }
    }, [services, setAuthType]);

    const showSettingsMenu = !isFirefox || !isQuickView;
    const showOpenInNewTab = isFirefox && isQuickView;

    return (
        <>
            <div className="flex items-center justify-between mb-1 sm:mb-2">
                <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">Jira Assistant</h1>
                <div className="flex items-center gap-2">
                    {showOpenInNewTab && (
                        <button
                            className="text-blue-600 hover:text-blue-800 text-lg cursor-pointer p-1 transition-colors"
                            onClick={() => services.$jaBrowserExtn.openTab('/index.html')}
                            title={t('integrate.openNewTab')}
                        >
                            <i className="fa fa-external-link" />
                        </button>
                    )}
                    {showSettingsMenu && (
                        <BackupImporter cleanImport onImport={onSettingsImport}>
                            {(importSettings) => <SettingsMenu onItemClick={(index) => handleMenuClick(index, importSettings)} />}
                        </BackupImporter>
                    )}
                </div>
            </div>
            <p className="text-(--text-secondary) mb-4 sm:mb-6">
                <strong>{t('common.integrate')}</strong> {t('integrate.subtitle')}
            </p>

            <div className="mb-4">
                <TextInput
                    value={jiraUrl}
                    onChange={(e) => setJiraUrl(e.value)}
                    placeholder={t('integrate.jiraUrl')}
                    leftIcon={<i className="fa fa-external-link text-[var(--text-tertiary)]" />}
                />
            </div>

            <p className="text-sm text-(--text-secondary) mb-4 sm:mb-5">
                {t('integrate.cookie.instructions')}
            </p>

            <Button
                variant="primary"
                leftIcon={<i className="fa fa-unlock-alt" />}
                isLoading={isLoading}
                disabled={!jiraUrl.trim() || isLoading}
                onClick={integrate}
                data-test-id="cookie-integrate"
                className="w-full"
            >
                {t('common.integrate')}
            </Button>
        </>
    );
}

export default CookieIntegration;
