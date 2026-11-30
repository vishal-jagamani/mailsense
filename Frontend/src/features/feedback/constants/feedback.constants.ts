import { FEEDBACK_CATEGORY } from '@mailsense/types';
import { FeedbackCategoryOption } from '../types';

export const FEEDBACK_CATEGORY_OPTIONS: FeedbackCategoryOption[] = [
    { value: FEEDBACK_CATEGORY.BUG_REPORT, label: 'Bug Report' },
    { value: FEEDBACK_CATEGORY.FEATURE_REQUEST, label: 'Feature Request' },
    { value: FEEDBACK_CATEGORY.GENERAL_FEEDBACK, label: 'General Feedback' },
    { value: FEEDBACK_CATEGORY.OTHER, label: 'Other' },
];

export const FEEDBACK_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const FEEDBACK_LIMITS = {
    TITLE_MIN: 3,
    TITLE_MAX: 150,
    DESCRIPTION_MIN: 10,
    DESCRIPTION_MAX: 3000,
} as const;
