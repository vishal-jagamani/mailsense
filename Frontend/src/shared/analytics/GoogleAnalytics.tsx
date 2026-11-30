'use client';

import { usePathname } from 'next/navigation';
import Script from 'next/script';
import React, { useEffect, useRef } from 'react';

import { GA_MEASUREMENT_ID } from '@config/config';
import { trackGaPageView } from './ga.utils';

const GoogleAnalytics: React.FC = () => {
    const pathname = usePathname();
    const hasMountedRef = useRef<boolean>(false);
    const isValidGaId = /^G-[A-Z0-9]+$/i.test(GA_MEASUREMENT_ID);

    useEffect(() => {
        if (!hasMountedRef.current) {
            hasMountedRef.current = true;
            return;
        }
        if (isValidGaId && pathname) {
            trackGaPageView(pathname);
        }
    }, [isValidGaId, pathname]);

    if (!isValidGaId) {
        return null;
    }

    const serializedMeasurementId = JSON.stringify(GA_MEASUREMENT_ID);

    return (
        <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`} strategy="afterInteractive" />
            <Script id="google-analytics-init" strategy="afterInteractive">
                {`
                    window.dataLayer = window.dataLayer || [];
                    function gtag(){dataLayer.push(arguments);}
                    gtag('js', new Date());
                    gtag('config', ${serializedMeasurementId}, { anonymize_ip: true, allow_google_signals: false, allow_ad_personalization_signals: false });
                `}
            </Script>
        </>
    );
};

export default GoogleAnalytics;
