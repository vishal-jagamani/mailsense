import { GA_MEASUREMENT_ID } from '@config/config';
import { GaEventName, GaEventParams } from '@shared/types';

export const trackGaEvent = (eventName: GaEventName, params?: GaEventParams): void => {
    if (!GA_MEASUREMENT_ID || typeof window === 'undefined' || !window.gtag) {
        return;
    }
    window.gtag('event', eventName, params);
};

export const trackGaPageView = (pagePath: string): void => {
    if (!GA_MEASUREMENT_ID || typeof window === 'undefined' || !window.gtag) {
        return;
    }
    window.gtag('config', GA_MEASUREMENT_ID, { page_path: pagePath });
};
