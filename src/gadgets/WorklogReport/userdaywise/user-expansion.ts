const autoExpandLimit = 2;
const expandAllTicketLimit = 25;

export function isUserExpanded(
    userExpnState: Record<string, boolean | undefined>,
    expandKey: string,
    expandUsers: boolean | undefined,
    groupUserCount: number,
    ticketCount: number,
): boolean {
    const explicitState = userExpnState[expandKey];
    if (explicitState !== undefined) {
        return explicitState;
    }

    // Expanding a user renders one row per ticket and one cell per report day.
    // Keep large datasets collapsed even when the saved "expand users" option is on.
    if (expandUsers) {
        return ticketCount <= expandAllTicketLimit;
    }

    return groupUserCount <= autoExpandLimit && ticketCount <= autoExpandLimit;
}
