const defaultBridgeUrl = 'http://127.0.0.1:4127';

export interface AxetAnalyzeResponse {
    output: string;
    sessionId?: string;
    usage?: Record<string, unknown>;
    durationSeconds: number;
}

export type AxetSetupAction = 'login' | 'configure';

export class AxetCodeError extends Error {
    constructor(message: string, readonly code?: string) {
        super(message);
        this.name = 'AxetCodeError';
    }
}

interface AxetAnalyzeRequest {
    instruction: string;
    context?: string;
    sessionId?: string;
    signal?: AbortSignal;
}

function bridgeUrl(): string {
    const configured = String(import.meta.env.VITE_AXET_BRIDGE_URL || defaultBridgeUrl);
    return configured.replace(/\/$/, '');
}

export async function analyzeWithAxetCode({ instruction, context, sessionId, signal }: AxetAnalyzeRequest): Promise<AxetAnalyzeResponse> {
    let response: Response;
    try {
        response = await fetch(`${bridgeUrl()}/api/axet/analyze`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ instruction, context, sessionId }),
            signal,
        });
    } catch (error) {
        if (signal?.aborted) throw new Error('El análisis fue cancelado.');
        throw new Error('No se pudo conectar con el puente local de Axet Code. Ejecuta “npm run start:axet” y vuelve a intentarlo.', { cause: error });
    }

    const payload = await response.json().catch(() => ({})) as Partial<AxetAnalyzeResponse> & { error?: string; code?: string };
    if (!response.ok) {
        throw new AxetCodeError(payload.error || `Axet Code respondió con HTTP ${response.status}.`, payload.code);
    }
    if (!payload.output?.trim()) {
        throw new Error('Axet Code no devolvió una respuesta utilizable.');
    }
    return {
        output: payload.output,
        sessionId: payload.sessionId,
        usage: payload.usage,
        durationSeconds: payload.durationSeconds || 0,
    };
}

export async function launchAxetSetup(action: AxetSetupAction): Promise<void> {
    let response: Response;
    try {
        response = await fetch(`${bridgeUrl()}/api/axet/setup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action }),
        });
    } catch (error) {
        throw new AxetCodeError('No se pudo conectar con el puente local de Axet Code. Ejecuta “npm run start:axet”.', 'BRIDGE_UNAVAILABLE');
    }
    const payload = await response.json().catch(() => ({})) as { error?: string };
    if (!response.ok) throw new AxetCodeError(payload.error || 'No se pudo abrir la configuración de Axet Code.', 'SETUP_FAILED');
}
