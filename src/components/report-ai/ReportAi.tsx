import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';

import { analyzeWithAxetCode, AxetCodeError, launchAxetSetup, type AxetSetupAction } from '@pages/jirasynk/axet-code-service';

import { captureRenderedReport, serializeReportContext } from './report-context';
import MarkdownMessage, { normalizeAiMarkdown } from './MarkdownMessage';
import './ReportAi.css';

interface Message {
    id: number;
    role: 'user' | 'assistant';
    text: string;
}

interface ReportAiProps {
    reportId: string;
    title: string;
    data?: unknown | (() => unknown);
    captureRef?: RefObject<HTMLElement | null>;
    disabled?: boolean;
    compact?: boolean;
    floating?: boolean;
    className?: string;
}

const actions = [
    [
        'fa-briefcase',
        'Informe ejecutivo',
        'Genera un informe ejecutivo: situación general, hallazgos, riesgos y decisiones sugeridas. Distingue hechos de inferencias.',
    ],
    [
        'fa-triangle-exclamation',
        'Identificar riesgos',
        'Identifica y prioriza riesgos, anomalías, cuellos de botella y datos faltantes. Sustenta cada punto con cifras del reporte.',
    ],
    [
        'fa-chart-line',
        'Explicar tendencias',
        'Explica patrones y tendencias visibles. No afirmes tendencias temporales si el reporte no contiene historia suficiente.',
    ],
    ['fa-lightbulb', 'Recomendaciones', 'Propón recomendaciones concretas y priorizadas, vinculadas con los datos del reporte.'],
    [
        'fa-user-tie',
        'Resumir para gerencia',
        'Resume para gerencia en lenguaje no técnico, máximo 8 puntos, con impacto, riesgos, decisiones y próximos pasos.',
    ],
] as const;

const setupKey = 'jiraSynkAxetSetupComplete';

function exportMessages(title: string, messages: Message[]) {
    const text = messages.map((m) => `${m.role === 'user' ? 'Usuario' : 'Axet Code'}:\n${m.text}`).join('\n\n');
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `${title.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-ia.txt`;
    link.click();
    URL.revokeObjectURL(url);
}

export default function ReportAi({ reportId, title, data, captureRef, disabled, compact, floating, className = '' }: ReportAiProps) {
    const [open, setOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [question, setQuestion] = useState('');
    const [sessionId, setSessionId] = useState<string>();
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showSetup, setShowSetup] = useState(() => localStorage.getItem(setupKey) !== '1');
    const [setupLaunching, setSetupLaunching] = useState<AxetSetupAction>();
    const abortRef = useRef<AbortController | undefined>(undefined);
    const nextId = useRef(1);
    const endRef = useRef<HTMLDivElement>(null);

    const context = useMemo(() => {
        if (!open) return '';
        const structured = typeof data === 'function' ? data() : data;
        const rendered = captureRef ? captureRenderedReport(captureRef.current) : undefined;
        return serializeReportContext(reportId, title, structured ?? rendered, structured && rendered ? rendered : undefined);
    }, [open, reportId, title, data, captureRef]);

    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, loading]);
    useEffect(() => () => abortRef.current?.abort(), []);
    useEffect(() => {
        if (!open) return;
        const escape = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && !loading) setOpen(false);
        };
        window.addEventListener('keydown', escape);
        return () => window.removeEventListener('keydown', escape);
    }, [open, loading]);

    const submit = async (instruction: string) => {
        const clean = instruction.trim();
        if (!clean || loading) return;
        setMessages((current) => [...current, { id: nextId.current++, role: 'user', text: clean }]);
        setQuestion('');
        setError('');
        setLoading(true);
        const controller = new AbortController();
        abortRef.current = controller;
        try {
            const result = await analyzeWithAxetCode({
                instruction: clean,
                context: sessionId ? undefined : context,
                sessionId,
                signal: controller.signal,
            });
            setMessages((current) => [...current, { id: nextId.current++, role: 'assistant', text: normalizeAiMarkdown(result.output) }]);
            if (result.sessionId) setSessionId(result.sessionId);
        } catch (err) {
            if (err instanceof AxetCodeError && ['AUTH_REQUIRED', 'PROJECT_REQUIRED', 'MODEL_REQUIRED'].includes(err.code || '')) {
                localStorage.removeItem(setupKey);
                setShowSetup(true);
                void launchAxetSetup(err.code === 'AUTH_REQUIRED' ? 'login' : 'configure').catch(() => undefined);
            }
            setError(err instanceof Error ? err.message : 'No se pudo completar el análisis.');
        } finally {
            abortRef.current = undefined;
            setLoading(false);
        }
    };

    const setup = async (action: AxetSetupAction) => {
        setSetupLaunching(action);
        setError('');
        try {
            await launchAxetSetup(action);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'No se pudo abrir Axet Code.');
        } finally {
            setSetupLaunching(undefined);
        }
    };
    const finishSetup = () => {
        localStorage.setItem(setupKey, '1');
        setShowSetup(false);
        setError('');
    };
    const trigger = (
        <button
            className={`report-ai-button ${compact ? 'compact' : ''} ${className}`}
            disabled={disabled}
            onClick={() => {
                setMessages([]);
                setSessionId(undefined);
                setError('');
                setOpen(true);
            }}
        >
            <i className="fa fa-wand-magic-sparkles" /> Analizar con IA
        </button>
    );

    return (
        <>
            {floating ? <div className="report-ai-host">{trigger}</div> : trigger}
            {open && (
                <div className="report-ai-backdrop">
                    <aside className="report-ai-panel" role="dialog" aria-modal="true">
                        <header className="report-ai-header">
                            <div>
                                <span className="report-ai-eyebrow">Axet Code</span>
                                <h2>
                                    <i className="fa fa-wand-magic-sparkles" /> {title}
                                </h2>
                                <p>Análisis basado en los datos disponibles del reporte.</p>
                            </div>
                            <div className="report-ai-header-actions">
                                <button
                                    className="report-ai-config"
                                    disabled={loading || !!setupLaunching}
                                    onClick={() => void setup('configure')}
                                >
                                    <i className={`fa ${setupLaunching === 'configure' ? 'fa-spinner fa-spin' : 'fa-gear'}`} /> Configurar
                                    AXET
                                </button>
                                <button className="report-ai-icon" disabled={loading} onClick={() => setOpen(false)} aria-label="Cerrar">
                                    <i className="fa fa-times" />
                                </button>
                            </div>
                        </header>
                        {showSetup && (
                            <section className="report-ai-setup">
                                <span className="report-ai-setup-label">Configuración inicial</span>
                                <h3>Prepara Axet Code</h3>
                                <p>Completa ambos pasos en las ventanas que se abrirán.</p>
                                <div className="report-ai-setup-steps">
                                    <button disabled={!!setupLaunching} onClick={() => void setup('login')}>
                                        <span>1</span>
                                        <div>
                                            <strong>Autenticar Axet Code</strong>
                                            <small>Completa el acceso corporativo.</small>
                                        </div>
                                        <i
                                            className={`fa ${setupLaunching === 'login' ? 'fa-spinner fa-spin' : 'fa-arrow-up-right-from-square'}`}
                                        />
                                    </button>
                                    <button disabled={!!setupLaunching} onClick={() => void setup('configure')}>
                                        <span>2</span>
                                        <div>
                                            <strong>Seleccionar proyecto y modelo</strong>
                                            <small>Elige opciones autorizadas en Axet.</small>
                                        </div>
                                        <i className={`fa ${setupLaunching === 'configure' ? 'fa-spinner fa-spin' : 'fa-terminal'}`} />
                                    </button>
                                </div>
                                <button className="report-ai-button report-ai-setup-complete" onClick={finishSetup}>
                                    <i className="fa fa-check" /> Ya completé ambos pasos
                                </button>
                            </section>
                        )}
                        <div className="report-ai-quick">
                            {actions.map(([icon, label, prompt]) => (
                                <button key={label} disabled={loading || showSetup} onClick={() => void submit(prompt)}>
                                    <i className={`fa ${icon}`} /> {label}
                                </button>
                            ))}
                        </div>
                        <div className="report-ai-conversation" aria-live="polite">
                            {!messages.length && !loading && (
                                <div className="report-ai-empty">
                                    <i className="fa fa-comments" />
                                    <strong>¿Qué necesitas saber?</strong>
                                    <span>Usa una acción rápida o formula una pregunta sobre este reporte.</span>
                                </div>
                            )}
                            {messages.map((message) => (
                                <article key={message.id} className={`report-ai-message ${message.role}`}>
                                    <div className="report-ai-message-label">{message.role === 'user' ? 'Tú' : 'Axet Code'}</div>
                                    {message.role === 'assistant' ? (
                                        <MarkdownMessage text={message.text} className="report-ai-message-text" />
                                    ) : (
                                        <div className="report-ai-message-text">{message.text}</div>
                                    )}
                                    {message.role === 'assistant' && (
                                        <button className="report-ai-copy" onClick={() => void navigator.clipboard.writeText(message.text)}>
                                            <i className="fa fa-copy" /> Copiar
                                        </button>
                                    )}
                                </article>
                            ))}
                            {loading && (
                                <div className="report-ai-thinking">
                                    <i className="fa fa-spinner fa-spin" /> Analizando…
                                </div>
                            )}
                            <div ref={endRef} />
                        </div>
                        {error && (
                            <div className="report-ai-error">
                                <i className="fa fa-circle-exclamation" /> {error}
                            </div>
                        )}
                        <footer className="report-ai-footer">
                            <label>¿Qué quieres saber sobre este reporte?</label>
                            <textarea
                                rows={3}
                                maxLength={4000}
                                value={question}
                                disabled={loading || showSetup}
                                onChange={(e) => setQuestion(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) void submit(question);
                                }}
                            />
                            <div className="report-ai-footer-actions">
                                <span className="report-ai-session">{sessionId ? 'Conversación activa' : 'Ctrl + Enter para enviar'}</span>
                                <button
                                    className="report-ai-button compact"
                                    disabled={!messages.some((m) => m.role === 'assistant')}
                                    onClick={() => exportMessages(title, messages)}
                                >
                                    <i className="fa fa-download" /> Exportar
                                </button>
                                {loading ? (
                                    <button className="report-ai-button compact" onClick={() => abortRef.current?.abort()}>
                                        Cancelar
                                    </button>
                                ) : (
                                    <button
                                        className="report-ai-button compact"
                                        disabled={!question.trim() || showSetup}
                                        onClick={() => void submit(question)}
                                    >
                                        Enviar
                                    </button>
                                )}
                            </div>
                        </footer>
                    </aside>
                </div>
            )}
        </>
    );
}
