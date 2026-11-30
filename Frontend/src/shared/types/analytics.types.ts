export type GaEventName = 'login_initiated' | 'account_connected' | 'ai_feature_used' | 'feedback_submitted' | 'client_error_captured';

export interface GaEventParams {
    category?: string;
    provider?: string;
    feature?: string;
    method?: string;
    page_path?: string;
}

export interface GtagFunction {
    (command: 'config', targetId: string, config?: GaEventParams): void;
    (command: 'event', eventName: GaEventName, params?: GaEventParams): void;
}

declare global {
    interface Window {
        gtag?: GtagFunction;
    }
}
