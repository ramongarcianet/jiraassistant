import { memo } from 'react';

interface HeaderBrandProps {
    showVersionInfo: (e: React.MouseEvent) => void;
    versionNumber: string;
}

function HeaderBrand({ showVersionInfo, versionNumber }: HeaderBrandProps) {
    return (
        <div className="flex items-center gap-2">
            <span className="flex items-center no-underline">
                <img
                    src="/assets/jirasynk-logo.png"
                    alt="NTT DATA JiraSynk"
                    className="mr-2 h-11 w-11 object-contain"
                />
                <span className="text-lg font-bold tracking-wide whitespace-nowrap" aria-label="JiraSynk">
                    <span style={{ color: '#1e293b' }}>Jira</span><span style={{ color: '#3b82f6' }}>Synk</span>
                </span>
            </span>
        </div>
    );
}

export default memo(HeaderBrand);
