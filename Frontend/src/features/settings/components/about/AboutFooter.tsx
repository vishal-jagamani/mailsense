'use client';

import { ArrowUpRight, MessageSquare, ReceiptText, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import React from 'react';

import { ROUTES, SETTINGS_ABOUT_LABELS } from '@shared/constants';
import { useFeedbackStore } from '@shared/store';
import { Button } from '@shared/ui/button';

const AboutFooter: React.FC = () => {
    const openFeedbackModal = useFeedbackStore((state) => state.openFeedbackModal);

    return (
        <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button variant="outline" size="sm" asChild>
                <Link href={ROUTES.PRIVACY} className="gap-1.5">
                    <ShieldCheck className="size-4 text-blue-500" />
                    {SETTINGS_ABOUT_LABELS.FOOTER.PRIVACY_BUTTON_TEXT}
                    <ArrowUpRight className="size-3.5" />
                </Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
                <Link href={ROUTES.TERMS} className="gap-1.5">
                    <ReceiptText className="size-4" strokeWidth={1} />
                    {SETTINGS_ABOUT_LABELS.FOOTER.TERMS_BUTTON_TEXT}
                    <ArrowUpRight className="size-3.5" />
                </Link>
            </Button>
            <Button variant="outline" size="sm" type="button" onClick={() => openFeedbackModal()} className="cursor-pointer gap-1.5">
                <MessageSquare className="size-4 text-green-500" />
                {SETTINGS_ABOUT_LABELS.FOOTER.FEEDBACK_BUTTON_TEXT}
            </Button>
        </div>
    );
};

export default AboutFooter;
