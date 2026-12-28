import { useMemo, useRef, type Ref } from 'react';

import { ReportViewer, type ReportDefinition, type ReportViewerHandle } from '@components/report-viewer';
import ReportAi from '@components/report-ai/ReportAi';

import { datasourcePlugins, parameterPlugins } from '../config/runtime';
import { resolveSubReportDefinition } from '../report-store';

import { reviveParameterValues } from './parameter-values';

interface BuilderReportViewerProps {
    definition: ReportDefinition;
    parameterValues?: Record<string, unknown>;
    onParameterChange?: (values: Record<string, unknown>) => void;
    viewerRef?: Ref<ReportViewerHandle>;
    hideToolbar?: boolean;
    className?: string;
}

const parameterPanel = { mode: 'docked' as const, position: 'left' as const };

export default function BuilderReportViewer({
    definition,
    parameterValues,
    onParameterChange,
    viewerRef,
    hideToolbar,
    className,
}: BuilderReportViewerProps) {
    const revived = useMemo(() => reviveParameterValues(definition, parameterValues), [definition, parameterValues]);
    const reportRef = useRef<HTMLDivElement>(null);
    const title = definition.metadata?.title || 'Report Builder';

    return (
        <div className="report-ai-host h-full min-h-0 overflow-auto overscroll-contain" ref={reportRef}>
            <ReportAi
                reportId="reports/builder"
                title={`Análisis IA · ${title}`}
                data={() => ({ definition, parameterValues: revived })}
                captureRef={reportRef}
                compact
            />
            <ReportViewer
                definition={definition}
                datasourcePlugins={datasourcePlugins}
                parameterPlugins={parameterPlugins}
                resolveSubReport={resolveSubReportDefinition}
                parameterValues={revived}
                onParameterChange={onParameterChange}
                parameterPanel={parameterPanel}
                viewerRef={viewerRef}
                hideToolbar={hideToolbar}
                className={className}
            />
        </div>
    );
}
