import { FEEDBACK_EMAIL_REGEX, FEEDBACK_LIMITS } from '../constants';
import { FeedbackFormErrors, FeedbackFormValues } from '../types';

export function validateFeedbackForm(values: FeedbackFormValues): FeedbackFormErrors {
    const errors: FeedbackFormErrors = {};
    const titleLength = values.title.trim().length;
    const descriptionLength = values.description.trim().length;
    const email = values.contactEmail.trim();

    if (titleLength < FEEDBACK_LIMITS.TITLE_MIN) {
        errors.title = `Title must be at least ${FEEDBACK_LIMITS.TITLE_MIN} characters.`;
    }
    if (descriptionLength < FEEDBACK_LIMITS.DESCRIPTION_MIN) {
        errors.description = `Description must be at least ${FEEDBACK_LIMITS.DESCRIPTION_MIN} characters.`;
    }
    if (email && !FEEDBACK_EMAIL_REGEX.test(email)) {
        errors.contactEmail = 'Please enter a valid email address.';
    }

    return errors;
}
