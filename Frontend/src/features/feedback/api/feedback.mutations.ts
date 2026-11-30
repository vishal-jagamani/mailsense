import { CreateFeedbackPayload, CreateFeedbackResponse } from '@mailsense/types';
import { trackGaEvent } from '@shared/analytics';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { submitFeedbackRequest } from './feedback.api';

export const useSubmitFeedbackMutation = () => {
    return useMutation<CreateFeedbackResponse, Error, CreateFeedbackPayload>({
        mutationFn: (payload) => submitFeedbackRequest(payload),
        onSuccess: (response, variables) => {
            toast.success(response.message || 'Feedback submitted successfully');
            trackGaEvent('feedback_submitted', { category: variables.category });
        },
        onError: (error: Error) => {
            toast.error(error.message || 'Unable to submit feedback right now. Please try email or GitHub Issues.');
        },
    });
};
