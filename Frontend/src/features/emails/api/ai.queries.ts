import { GetEmailSummaryResponse, GetSuggestedRepliesResponse } from '@mailsense/types';
import { trackGaEvent } from '@shared/analytics';
import { AI_QUERY_KEYS } from '@shared/api';
import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import { fetchEmailThreadSummary, fetchSuggestedReplies } from './ai.api';

export const useSummarizeThreadQuery = (emailId: string, options?: Partial<UseQueryOptions<GetEmailSummaryResponse, Error>>) => {
    return useQuery<GetEmailSummaryResponse, Error>({
        queryKey: AI_QUERY_KEYS.summary(emailId),
        queryFn: async () => {
            const data = await fetchEmailThreadSummary(emailId);
            trackGaEvent('ai_feature_used', { feature: 'summary' });
            return data;
        },
        staleTime: 5 * 60 * 1000, // Cache for 5 minutes
        ...options,
        enabled: Boolean(emailId) && (options?.enabled ?? false),
    });
};

export const useSuggestedRepliesQuery = (emailId: string, options?: Partial<UseQueryOptions<GetSuggestedRepliesResponse, Error>>) => {
    return useQuery<GetSuggestedRepliesResponse, Error>({
        queryKey: AI_QUERY_KEYS.suggestions(emailId),
        queryFn: async () => {
            const data = await fetchSuggestedReplies(emailId);
            trackGaEvent('ai_feature_used', { feature: 'replies' });
            return data;
        },
        enabled: Boolean(emailId),
        staleTime: 5 * 60 * 1000, // Cache for 5 minutes
        ...options,
    });
};
