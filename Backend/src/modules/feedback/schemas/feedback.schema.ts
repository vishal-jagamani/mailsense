import { FEEDBACK_CATEGORY } from '@mailsense/types';
import { z } from 'zod';

export const createFeedbackSchema = z.object({
    category: z.enum(FEEDBACK_CATEGORY),
    title: z.string().trim().min(3, 'Title must be at least 3 characters').max(150),
    description: z.string().trim().min(10, 'Description must be at least 10 characters').max(3000),
    contactEmail: z.string().trim().email().optional(),
    diagnostics: z
        .object({
            pageUrl: z.string().trim().max(500),
            appVersion: z.string().trim().max(32),
            userAgent: z.string().max(500).optional(),
            traceId: z.string().max(128).optional(),
        })
        .optional(),
});

export type CreateFeedbackInput = z.infer<typeof createFeedbackSchema>;
