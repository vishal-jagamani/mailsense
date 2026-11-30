import type { Metadata } from 'next';
import React from 'react';

import LegalDocumentLayout from '@shared/components/legal/LegalDocumentLayout';
import { LEGAL_LAST_UPDATED_DATE, PRIVACY_POLICY_SECTIONS } from '@shared/constants';

export const metadata: Metadata = {
    title: 'Privacy Policy | MailSense',
    description: 'How MailSense protects your Google, Microsoft, Auth0, and Gemini AI email data with encryption and instant GDPR deletion.',
};

const PrivacyPolicyPage: React.FC = () => {
    return (
        <LegalDocumentLayout
            title="Privacy Policy"
            subtitle="Transparent data handling, OAuth Limited Use compliance, AI privacy controls, and full data ownership."
            lastUpdated={LEGAL_LAST_UPDATED_DATE}
            sections={PRIVACY_POLICY_SECTIONS}
        />
    );
};

export default PrivacyPolicyPage;
