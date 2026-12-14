import { memo } from 'react';

interface HeaderBrandProps {
    showVersionInfo: (e: React.MouseEvent) => void;
    versionNumber: string;
}

function HeaderBrand({ showVersionInfo, versionNumber }: HeaderBrandProps) {
    return (
        <div className="flex items-center gap-2">
            <span className="flex items-center no-underline">
                <span className="text-lg font-normal tracking-wide text-(--text-primary) whitespace-nowrap">
                    Jira <span className="font-medium">Assistant & JiraSynk</span>
                </span>
            </span>
        </div>
    );
}

export default memo(HeaderBrand);
