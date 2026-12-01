import { memo } from 'react';

import { isWebBuild } from '@/constants/build-info';
import { WebSiteUrl } from '@/constants/urls';
import { Link } from '@/controls';
import config from '@/customize';

const showShareOption = config.features.header.shareWithOthers !== false;
const siteUrl = showShareOption ? WebSiteUrl : undefined;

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
