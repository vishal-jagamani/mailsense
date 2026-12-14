import axios from 'axios';
import { useEffect, useRef, useState } from 'react';
import { useSaveDraftMutation } from '../api/draft.mutations';
import { UseAutoSaveDraftParams } from '../types';

export const useAutoSaveDraft = ({ composeBody, stagedAttachments = [], isOpen, activeDraftId, onDraftSaved }: UseAutoSaveDraftParams) => {
    const [draftId, setDraftId] = useState<string | undefined>(activeDraftId);
    const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
    const { mutate: saveDraft, isPending: isSaving, data: saveDraftData, reset: resetSaveDraft } = useSaveDraftMutation();
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);
    const draftIdRef = useRef<string | undefined>(activeDraftId);

    useEffect(() => {
        if (!isOpen) {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
                timeoutRef.current = null;
            }
            draftIdRef.current = undefined;
            setDraftId(undefined);
            setLastSavedAt(null);
            resetSaveDraft();
            return;
        }
        draftIdRef.current = activeDraftId;
        setDraftId(activeDraftId);
    }, [isOpen, activeDraftId, resetSaveDraft]);

    useEffect(() => {
        if (!isOpen) return;

        // Skip saving if content is completely empty
        const hasContent = Boolean(
            composeBody.accountId &&
            (composeBody.subject?.trim() ||
                composeBody.body?.trim() ||
                (composeBody.to && composeBody.to.length > 0) ||
                stagedAttachments.length > 0),
        );

        if (!hasContent) return;

        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }

        timeoutRef.current = setTimeout(() => {
            saveDraft(
                {
                    draftId: draftIdRef.current,
                    accountId: composeBody.accountId,
                    to: composeBody.to || [],
                    subject: composeBody.subject || '',
                    body: composeBody.body || '',
                    attachments: stagedAttachments.map((att) => ({
                        attachmentId: att.attachmentId,
                        filename: att.filename,
                        mimeType: att.mimeType,
                        size: att.size,
                        isInline: false,
                    })),
                },
                {
                    onError: (error) => {
                        if (axios.isAxiosError(error) && error.response?.status === 404) {
                            draftIdRef.current = undefined;
                            setDraftId(undefined);
                        }
                    },
                },
            );
        }, 3000);

        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, [composeBody, stagedAttachments, isOpen, saveDraft]);

    useEffect(() => {
        if (!isOpen || !saveDraftData) {
            return;
        }
        draftIdRef.current = saveDraftData._id;
        setDraftId(saveDraftData._id);
        setLastSavedAt(new Date(saveDraftData.lastSavedAt));
        if (onDraftSaved) {
            onDraftSaved(saveDraftData._id);
        }
    }, [saveDraftData, isOpen, onDraftSaved]);

    return { draftId, isSaving, lastSavedAt };
};
