import { FEEDBACK_CATEGORY } from '@mailsense/types';
import { FeedbackModalPrefill } from '@shared/types';

export interface FeedbackCategoryOption {
    value: FEEDBACK_CATEGORY;
    label: string;
}

export interface FeedbackFormValues {
    category: FEEDBACK_CATEGORY;
    title: string;
    description: string;
    contactEmail: string;
}

export interface FeedbackFormErrors {
    title?: string;
    description?: string;
    contactEmail?: string;
}

export interface FeedbackFormProps {
    prefill: FeedbackModalPrefill | null;
    onClose: () => void;
}
