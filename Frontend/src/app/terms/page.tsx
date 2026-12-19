import type { Metadata } from 'next';
import React from 'react';

import LegalDocumentLayout from '@shared/components/legal/LegalDocumentLayout';
import { LEGAL_LAST_UPDATED_DATE, TERMS_OF_SERVICE_SECTIONS } from '@shared/constants';

export const metadata: Metadata = {
    title: 'Terms of Service | MailSense',
    description: 'Terms of use and open-source MIT software disclaimer for MailSense.',
};

const TermsOfServicePage: React.FC = () => {
    return (
        <LegalDocumentLayout
            title="Terms of Service"
            subtitle="Open-source software terms, acceptable usage, and third-party provider responsibilities."
            lastUpdated={LEGAL_LAST_UPDATED_DATE}
            sections={TERMS_OF_SERVICE_SECTIONS}
        />
    );
};

export default TermsOfServicePage;
