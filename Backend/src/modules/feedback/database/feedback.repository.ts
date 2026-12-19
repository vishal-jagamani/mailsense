import { FeedbackInput } from '../types/index.js';
import { Feedback, FeedbackDocument } from './feedback.model.js';

export class FeedbackRepository {
    public static async createFeedback(data: FeedbackInput): Promise<FeedbackDocument> {
        return Feedback.create(data);
    }

    public static async markEmailDispatched(feedbackId: string): Promise<FeedbackDocument | null> {
        return Feedback.findByIdAndUpdate(feedbackId, { $set: { emailDispatched: true } }, { new: true });
    }

    public static async getFeedbackByUserId(userId: string): Promise<FeedbackDocument[]> {
        return Feedback.find({ userId }).sort({ createdAt: -1 });
    }
}
