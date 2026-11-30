'use client';

import React from 'react';

import { useFeedbackStore } from '@shared/store';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@shared/ui/dialog';
import { FeedbackForm } from './FeedbackForm';

export const FeedbackModal: React.FC = () => {
    const isOpen = useFeedbackStore((state) => state.isOpen);
    const prefill = useFeedbackStore((state) => state.prefill);
    const closeFeedbackModal = useFeedbackStore((state) => state.closeFeedbackModal);

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && closeFeedbackModal()}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Send Feedback or Report a Bug</DialogTitle>
                    <DialogDescription>
                        Share an issue, suggestion, or question with the MailSense team. Basic page diagnostics are attached automatically.
                    </DialogDescription>
                </DialogHeader>
                {isOpen && <FeedbackForm prefill={prefill} onClose={closeFeedbackModal} />}
            </DialogContent>
        </Dialog>
    );
};

export default FeedbackModal;
