import { UnauthorizedError } from '@errors';
import { CreateFeedbackPayload } from '@mailsense/types';
import { NextFunction, Request, Response } from 'express';
import { FeedbackService } from '../services/index.js';

export class FeedbackController {
    constructor(private readonly feedbackService: FeedbackService = new FeedbackService()) {}

    public submitFeedback = async (req: Request<object, object, CreateFeedbackPayload>, res: Response, next: NextFunction): Promise<void> => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                throw new UnauthorizedError('Authentication required to submit feedback');
            }
            const userEmail = req.user?.email ?? '';
            const response = await this.feedbackService.submitFeedback(userId, userEmail, req.body);
            res.status(201).json(response);
        } catch (error) {
            next(error);
        }
    };
}
