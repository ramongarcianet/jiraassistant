import { isExtnAccessDenied } from '@/common/proxy-helper';
import { Dialog } from '@/dialogs';
import { formatTranslation, translate } from '@/i18n';
import type MessageService from '@/services/message-service';
import { clearEnd, getOriginFromUrl, isInvalidJiraProfileError } from '@/utils';

export interface IntegrationFailureOptions {
    root: string;
    $message: MessageService;
    retryWith: (root: string) => void;
    unauthorizedMessage: string;
    permissionDeniedMessage?: string;
    onUnauthorized?: () => void;
}

const invalidUrlMessage = () => translate('integrate.error.invalidUrl');

export function getJiraUrlError(url: string): string | undefined {
    let parsed: URL;
    try {
        parsed = new URL(url);
    } catch {
        return invalidUrlMessage();
    }

    if ((parsed.protocol !== 'http:' && parsed.protocol !== 'https:') || !parsed.hostname) {
        return invalidUrlMessage();
    }

    return undefined;
}

function getHttpStatus(error: unknown): number | undefined {
    if (!error || typeof error !== 'object') {
        return undefined;
    }

    const { status } = error as { status?: unknown };
    return typeof status === 'number' ? status : undefined;
}

export function reportIntegrationFailure(error: unknown, options: IntegrationFailureOptions): void {
    const { root, $message, retryWith, unauthorizedMessage, permissionDeniedMessage, onUnauthorized } = options;
    const status = getHttpStatus(error);
    const isInvalidProfile = isInvalidJiraProfileError(error);

    if (isExtnAccessDenied(error)) {
        $message.error(error.message, translate('integrate.error.extensionDenied'));
        return;
    }

    // Corporate Jira instances commonly redirect an unauthenticated request to
    // Okta. Depending on the browser, that redirect is exposed either as HTML
    // instead of a Jira profile or as a status-0 network response. Both mean
    // that the user must complete the interactive Jira login first.
    if (isInvalidProfile && onUnauthorized) {
        onUnauthorized();
        $message.warning(unauthorizedMessage, translate('integrate.error.unauthorized'));
        return;
    }

    if (!isInvalidProfile && status === undefined) {
        console.error('JA: Integration failed:', error);
        $message.error(translate('integrate.error.failed'), translate('integrate.error.failed.title'));
        return;
    }

    if (status === 401) {
        onUnauthorized?.();
        $message.warning(unauthorizedMessage, translate('integrate.error.unauthorized'));
        return;
    }

    if (status === 403) {
        $message.error(
            translate('integrate.error.accessDenied'),
            translate('integrate.error.accessDenied.title'),
        );
        return;
    }

    if (status !== undefined && status >= 500) {
        $message.error(formatTranslation('integrate.error.server', { status }), translate('integrate.error.server.title'));
        return;
    }

    if (status === 0) {
        if (onUnauthorized) {
            onUnauthorized();
            $message.warning(unauthorizedMessage, translate('integrate.error.unauthorized'));
            return;
        }
        if (permissionDeniedMessage) {
            $message.error(permissionDeniedMessage, translate('integrate.error.permission.title'));
        } else {
            $message.error(formatTranslation('integrate.error.connect', { root }), translate('integrate.error.connect.title'));
        }
        return;
    }

    const origin = getOriginFromUrl(root);
    const cleanOrigin = origin ? clearEnd(origin, '/') : '';
    if (cleanOrigin && cleanOrigin !== root) {
        Dialog.yesNo(
            formatTranslation('integrate.error.changeUrl', { root, origin: cleanOrigin }),
            translate('integrate.error.changeUrl.title'),
        ).then(() => retryWith(cleanOrigin));
        return;
    }

    $message.error(
        formatTranslation('integrate.error.notJira', { root, details: invalidUrlMessage() }),
        translate('integrate.error.notJira.title'),
    );
}
