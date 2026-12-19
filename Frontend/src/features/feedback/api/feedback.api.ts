import { CreateFeedbackPayload, CreateFeedbackResponse } from '@mailsense/types';
import { axiosClient, FEEDBACK_API_ENDPOINTS } from '@shared/api';

export const submitFeedbackRequest = async (payload: CreateFeedbackPayload): Promise<CreateFeedbackResponse> => {
    const response = await axiosClient.post<CreateFeedbackResponse>(FEEDBACK_API_ENDPOINTS.SUBMIT, payload);
    return response.data;
};
