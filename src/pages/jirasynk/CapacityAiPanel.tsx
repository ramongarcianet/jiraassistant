import { useEffect, useMemo, useRef, useState } from 'react';

import MarkdownMessage, { normalizeAiMarkdown } from '@components/report-ai/MarkdownMessage';

import { analyzeWithAxetCode, AxetCodeError, launchAxetSetup, type AxetSetupAction } from './axet-code-service';
import { serializeCapacityAiContext } from './capacity-ai-context';
import type { CapacityRow, JiraSynkFilters } from './types';

interface CapacityAiPanelProps {
    rows: CapacityRow[];
    filters: Pick<JiraSynkFilters, 'projectKey' | 'capacityMinCreated'>;
    onClose: () => void;
}

interface ConversationMessage {
    id: number;
    role: 'user' | 'assistant';
    text: string;
}

const quickActions = [
    {
        label: 'Informe ejecutivo',
        icon: 'fa-briefcase',
        prompt: 'Genera un informe ejecutivo del reporte de capacidad. Incluye situación general, principales hallazgos, riesgos y decisiones sugeridas. Distingue hechos de inferencias.',
    },
    {
        label: 'Identificar riesgos',
        icon: 'fa-triangle-exclamation',
        prompt: 'Identifica y prioriza los riesgos de capacidad, concentración de carga, fechas previstas vencidas o ausentes y posibles cuellos de botella. Sustenta cada riesgo con datos del reporte.',
    },
    {
        label: 'Explicar tendencias',
        icon: 'fa-chart-line',
        prompt: 'Explica los patrones visibles en la distribución de capacidad y fechas. Este reporte es una fotografía actual: no afirmes tendencias temporales si no hay datos históricos.',
    },
    {
        label: 'Recomendaciones',
        icon: 'fa-lightbulb',
        prompt: 'Propón recomendaciones concretas y priorizadas para equilibrar la carga y reducir riesgos. Relaciona cada recomendación con datos del reporte.',
    },
    {
        label: 'Resumir para gerencia',
        icon: 'fa-user-tie',
        prompt: 'Resume el reporte para gerencia en lenguaje no técnico, con máximo 8 puntos, destacando impacto, riesgos, decisiones requeridas y próximos pasos.',
    },
] as const;

const setupStorageKey = 'jiraSynkAxetSetupComplete';

function exportConversation(messages: ConversationMessage[]): void {
    const text = messages.map((message) => `${message.role === 'user' ? 'Usuario' : 'Axet Code'}:\n${message.text}`).join('\n\n');
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `analisis-capacidad-${new Date().toISOString().slice(0, 10)}.txt`;
    link.click();
    URL.revokeObjectURL(url);
}

async function copyText(text: string): Promise<void> {
    await navigator.clipboard.writeText(text);
}

export default function CapacityAiPanel({ rows, filters, onClose }: CapacityAiPanelProps) {
    const [messages, setMessages] = useState<ConversationMessage[]>([]);
    const [question, setQuestion] = useState('');
    const [sessionId, setSessionId] = useState<string>();
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [copiedId, setCopiedId] = useState<number>();
    const [showSetup, setShowSetup] = useState(() => localStorage.getItem(setupStorageKey) !== '1');
    const [setupLaunching, setSetupLaunching] = useState<AxetSetupAction>();
    const abortRef = useRef<AbortController | undefined>(undefined);
    const nextId = useRef(1);
    const conversationEnd = useRef<HTMLDivElement>(null);
    const context = useMemo(() => serializeCapacityAiContext(rows, filters), [rows, filters]);

    useEffect(() => {
        conversationEnd.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, loading]);

    useEffect(() => {
        const closeOnEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && !loading) onClose();
        };
        window.addEventListener('keydown', closeOnEscape);
        return () => window.removeEventListener('keydown', closeOnEscape);
    }, [loading, onClose]);

    useEffect(() => () => abortRef.current?.abort(), []);

    const submit = async (instruction: string) => {
        const cleanInstruction = instruction.trim();
        if (!cleanInstruction || loading) return;

        const userMessage: ConversationMessage = { id: nextId.current++, role: 'user', text: cleanInstruction };
        setMessages((current) => [...current, userMessage]);
        setQuestion('');
        setError('');
        setLoading(true);
        const controller = new AbortController();
        abortRef.current = controller;

        try {
            const result = await analyzeWithAxetCode({
                instruction: cleanInstruction,
                context: sessionId ? undefined : context,
                sessionId,
                signal: controller.signal,
            });
            setMessages((current) => [...current, { id: nextId.current++, role: 'assistant', text: normalizeAiMarkdown(result.output) }]);
            if (result.sessionId) setSessionId(result.sessionId);
        } catch (err) {
            if (err instanceof AxetCodeError && ['AUTH_REQUIRED', 'PROJECT_REQUIRED', 'MODEL_REQUIRED'].includes(err.code || '')) {
                localStorage.removeItem(setupStorageKey);
                setShowSetup(true);
                void launchAxetSetup(err.code === 'AUTH_REQUIRED' ? 'login' : 'configure').catch(() => undefined);
            }
            setError(err instanceof Error ? err.message : 'No se pudo completar el análisis.');
        } finally {
            abortRef.current = undefined;
            setLoading(false);
        }
    };

    const openSetup = async (action: AxetSetupAction) => {
        setError('');
        setSetupLaunching(action);
        try {
            await launchAxetSetup(action);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'No se pudo abrir Axet Code.');
        } finally {
            setSetupLaunching(undefined);
        }
    };

    const completeSetup = () => {
        localStorage.setItem(setupStorageKey, '1');
        setShowSetup(false);
        setError('');
    };

    const copy = async (message: ConversationMessage) => {
        try {
            await copyText(message.text);
            setCopiedId(message.id);
            window.setTimeout(() => setCopiedId(undefined), 1500);
        } catch {
            setError('El navegador no permitió copiar la respuesta.');
        }
    };

    return (
        <div className="js-ai-backdrop" role="presentation">
            <aside className="js-ai-panel" role="dialog" aria-modal="true" aria-labelledby="js-ai-title">
                <header className="js-ai-header">
                    <div>
                        <span className="js-ai-eyebrow">Axet Code</span>
                        <h2 id="js-ai-title">
                            <i className="fa fa-wand-magic-sparkles" /> Análisis de capacidad con IA
                        </h2>
                        <p>{rows.length} colaborador(es) · El contexto se envía únicamente en la primera pregunta.</p>
                    </div>
                    <div className="js-ai-header-actions">
                        <button
                            className="js-ai-config-button"
                            disabled={loading || !!setupLaunching}
                            onClick={() => void openSetup('configure')}
                        >
                            <i className={`fa ${setupLaunching === 'configure' ? 'fa-spinner fa-spin' : 'fa-gear'}`} /> Configurar AXET
                        </button>
                        <button className="js-ai-icon-button" onClick={onClose} disabled={loading} aria-label="Cerrar análisis">
                            <i className="fa fa-times" />
                        </button>
                    </div>
                </header>

                {showSetup && (
                    <section className="js-ai-setup" aria-labelledby="js-ai-setup-title">
                        <div className="js-ai-setup-heading">
                            <span>Configuración inicial</span>
                            <h3 id="js-ai-setup-title">Prepara Axet Code antes del primer análisis</h3>
                            <p>Completa los pasos en las ventanas de terminal que se abrirán. Tus credenciales permanecen en Axet Code.</p>
                        </div>
                        <div className="js-ai-setup-steps">
                            <button disabled={!!setupLaunching} onClick={() => void openSetup('login')}>
                                <span>1</span>
                                <div>
                                    <strong>Autenticar Axet Code</strong>
                                    <small>Inicia el acceso corporativo en el navegador.</small>
                                </div>
                                <i
                                    className={`fa ${setupLaunching === 'login' ? 'fa-spinner fa-spin' : 'fa-arrow-up-right-from-square'}`}
                                />
                            </button>
                            <button disabled={!!setupLaunching} onClick={() => void openSetup('configure')}>
                                <span>2</span>
                                <div>
                                    <strong>Seleccionar proyecto y modelo</strong>
                                    <small>Elige el proyecto AXET y el modelo autorizado.</small>
                                </div>
                                <i className={`fa ${setupLaunching === 'configure' ? 'fa-spinner fa-spin' : 'fa-terminal'}`} />
                            </button>
                        </div>
                        <button className="js-button success js-ai-setup-complete" disabled={!!setupLaunching} onClick={completeSetup}>
                            <i className="fa fa-check" /> Ya completé ambos pasos
                        </button>
                    </section>
                )}

                <div className="js-ai-quick-actions" aria-label="Acciones rápidas" aria-hidden={showSetup}>
                    {quickActions.map((action) => (
                        <button key={action.label} disabled={loading || showSetup} onClick={() => void submit(action.prompt)}>
                            <i className={`fa ${action.icon}`} /> {action.label}
                        </button>
                    ))}
                </div>

                <div className="js-ai-conversation" aria-live="polite" aria-hidden={showSetup}>
                    {!messages.length && !loading && (
                        <div className="js-ai-empty">
                            <i className="fa fa-comments" />
                            <strong>¿Qué necesitas saber?</strong>
                            <span>Selecciona una acción rápida o escribe una pregunta sobre el reporte generado.</span>
                        </div>
                    )}
                    {messages.map((message) => (
                        <article key={message.id} className={`js-ai-message ${message.role}`}>
                            <div className="js-ai-message-label">{message.role === 'user' ? 'Tú' : 'Axet Code'}</div>
                            {message.role === 'assistant' ? (
                                <MarkdownMessage text={message.text} className="js-ai-message-text" />
                            ) : (
                                <div className="js-ai-message-text">{message.text}</div>
                            )}
                            {message.role === 'assistant' && (
                                <button className="js-ai-copy" onClick={() => void copy(message)}>
                                    <i className={`fa ${copiedId === message.id ? 'fa-check' : 'fa-copy'}`} />{' '}
                                    {copiedId === message.id ? 'Copiado' : 'Copiar'}
                                </button>
                            )}
                        </article>
                    ))}
                    {loading && (
                        <div className="js-ai-thinking">
                            <i className="fa fa-spinner fa-spin" /> Axet Code está analizando el reporte…
                        </div>
                    )}
                    <div ref={conversationEnd} />
                </div>

                {error && (
                    <div className="js-ai-error">
                        <i className="fa fa-circle-exclamation" /> {error}
                    </div>
                )}

                <footer className="js-ai-footer">
                    <label htmlFor="js-ai-question">¿Qué quieres saber sobre este reporte?</label>
                    <textarea
                        id="js-ai-question"
                        rows={3}
                        value={question}
                        maxLength={4000}
                        disabled={loading || showSetup}
                        onChange={(event) => setQuestion(event.target.value)}
                        onKeyDown={(event) => {
                            if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) void submit(question);
                        }}
                        placeholder="Ejemplo: ¿Quiénes concentran más carga y qué acciones debemos tomar?"
                    />
                    <div className="js-ai-footer-actions">
                        <div className="js-ai-session">
                            {sessionId ? (
                                <>
                                    <i className="fa fa-link" /> Conversación activa
                                </>
                            ) : (
                                'Ctrl + Enter para enviar'
                            )}
                        </div>
                        <button
                            className="js-button secondary"
                            disabled={!messages.some((item) => item.role === 'assistant')}
                            onClick={() => exportConversation(messages)}
                        >
                            <i className="fa fa-download" /> Exportar
                        </button>
                        {loading ? (
                            <button className="js-button danger" onClick={() => abortRef.current?.abort()}>
                                <i className="fa fa-stop" /> Cancelar
                            </button>
                        ) : (
                            <button className="js-button" disabled={!question.trim() || showSetup} onClick={() => void submit(question)}>
                                <i className="fa fa-paper-plane" /> Enviar
                            </button>
                        )}
                    </div>
                </footer>
            </aside>
        </div>
    );
}
