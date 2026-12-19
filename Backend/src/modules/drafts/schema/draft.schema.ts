import z from 'zod';

const draftAttachmentSchema = z.object({
    attachmentId: z.string(),
    filename: z.string(),
    mimeType: z.string(),
    size: z.number(),
    contentId: z.string().optional(),
    isInline: z.boolean().default(false),
});

export const saveDraftSchema = z.object({
    draftId: z.string().optional(),
    accountId: z.string(),
    to: z.array(z.string()).default([]),
    cc: z.array(z.string()).optional(),
    bcc: z.array(z.string()).optional(),
    subject: z.string().optional(),
    body: z.string().optional(),
    inReplyTo: z.string().optional(),
    attachments: z.array(draftAttachmentSchema).optional(),
});

export const draftParamSchema = z.object({
    draftId: z.string(),
});

export type SaveDraftRequestBody = z.infer<typeof saveDraftSchema>;
export type DraftParamSchema = z.infer<typeof draftParamSchema>;
