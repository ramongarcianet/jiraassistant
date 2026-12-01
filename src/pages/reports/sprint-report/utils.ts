export function isClosed(state?: string): boolean {
    return state?.toLowerCase() === 'closed';
}

export function getSprintStateLabel(state: string | undefined, t: (key: string) => string): string {
    switch (state?.toLowerCase()) {
        case 'active':
            return t('sprint.state.active');
        case 'closed':
            return t('sprint.state.closed');
        case 'future':
            return t('sprint.state.future');
        default:
            return state || '';
    }
}

export function isIconUrl(url?: string): boolean {
    if (!url) return false;
    try {
        return new URL(url).pathname.length > 1;
    } catch {
        return false;
    }
}
