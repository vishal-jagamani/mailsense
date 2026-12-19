import { FEEDBACK_CATEGORY, FEEDBACK_STATUS, FeedbackAttributes, FeedbackDiagnostics } from '@mailsense/types';
import { Document, model, Schema } from 'mongoose';

export type FeedbackDocument = Document & FeedbackAttributes;

const FeedbackDiagnosticsSchema = new Schema<FeedbackDiagnostics>(
    {
        pageUrl: { type: String, required: true },
        appVersion: { type: String, required: true },
        userAgent: { type: String, required: false },
        traceId: { type: String, required: false },
    },
    { _id: false },
);

const FeedbackSchema = new Schema<FeedbackDocument>(
    {
        userId: { type: String, ref: 'User', required: true, index: true },
        userEmail: { type: String, required: true },
        category: {
            type: String,
            enum: Object.values(FEEDBACK_CATEGORY),
            required: true,
            index: true,
        },
        title: { type: String, required: true },
        description: { type: String, required: true },
        diagnostics: { type: FeedbackDiagnosticsSchema, required: false },
        status: {
            type: String,
            enum: Object.values(FEEDBACK_STATUS),
            default: FEEDBACK_STATUS.NEW,
            index: true,
        },
        emailDispatched: { type: Boolean, default: false },
    },
    { timestamps: true, versionKey: false },
);

export const Feedback = model<FeedbackDocument>('Feedback', FeedbackSchema);
