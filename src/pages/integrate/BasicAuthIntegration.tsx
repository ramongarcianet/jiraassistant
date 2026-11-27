import { useCallback, useState } from 'react';

import { useParams } from 'react-router';

import { executeService } from '@/common/proxy';
import { isExtnBuild, redirectToRoute } from '@/constants/build-info';
import { ApiTokenHelpPage } from '@/constants/urls';
import Link from '@/controls/Link';
import { translate, useLanguage } from '@/i18n';
import { useService } from '@/services/injector';
import { clearEnd } from '@/utils/helpers';

import { registerDepnServices } from '@services';

import { Button, Password, TextInput } from '@components';

import { getJiraUrlError, reportIntegrationFailure } from './integration-helpers';

interface BasicAuthIntegrationProps {
    setAuthType?: (authType: string) => void;
}

function BasicAuthIntegration({ setAuthType }: BasicAuthIntegrationProps) {
    const { t } = useLanguage();
    const { store } = useParams<{ store?: string }>();
    const useExtn = store === '1';
    const authType = useExtn ? '1' : '2';

    registerDepnServices(authType);

    const [jiraUrl, setJiraUrl] = useState('');
    const [userId, setUserId] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const services = useService('MessageService', 'SessionService', 'JiraAuthService', 'AppBrowserService');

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

            if (setAuthType) {
                setAuthType(authType);
            } else if (isExtnBuild) {
                services.$jaBrowserExtn.openTab('/index.html');
                window.close();
            } else {
                redirectToRoute();
            }
        },
        [services, setAuthType, authType],
    );

    const tryIntegrate = useCallback(
        async (root: string) => {
            setJiraUrl(root);
            services.$session.rootUrl = root;
            setIsLoading(true);

            try {
                const id = await services.$jAuth.integrateWithCred(root, userId, password);
                await openDashboard(id);
            } catch (err) {
                reportIntegrationFailure(err, {
                    root,
                    $message: services.$message,
                    retryWith: tryIntegrate,
                    unauthorizedMessage: translate('integrate.basic.unauthorized'),
                });
            } finally {
                setIsLoading(false);
            }
        },
        [services, userId, password, openDashboard],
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

    return (
        <>
            <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] mb-2">Jira Assistant</h1>
            <p className="text-(--text-secondary) mb-4 sm:mb-6">
                <strong>{t('common.integrate')}</strong> {t('integrate.subtitle')}
            </p>

            <div className="space-y-4 mb-4">
                <TextInput
                    value={jiraUrl}
                    onChange={(e) => setJiraUrl(e.value)}
                    placeholder={t('integrate.jiraUrl')}
                    leftIcon={<i className="fa fa-external-link text-[var(--text-tertiary)]" />}
                />
                <TextInput
                    value={userId}
                    onChange={(e) => setUserId(e.value)}
                    placeholder={t('integrate.loginId')}
                    leftIcon={<i className="fa fa-user text-[var(--text-tertiary)]" />}
                />
                <Password value={password} onChange={(e) => setPassword(e.value)} placeholder={t('integrate.password')} />
            </div>

            <p className="text-sm text-[var(--text-secondary)] mb-5">
                {t('integrate.basic.note')}{' '}
                <Link href={ApiTokenHelpPage} className="text-blue-600 hover:text-blue-800 underline">
                    {t('integrate.basic.tokens')}
                </Link>
                .
            </p>

            <Button
                variant="primary"
                leftIcon={<i className="fa fa-unlock-alt" />}
                isLoading={isLoading}
                disabled={!jiraUrl.trim() || isLoading}
                onClick={integrate}
                className="w-full"
            >
                {t('common.integrate')}
            </Button>
        </>
    );
}

export default BasicAuthIntegration;
