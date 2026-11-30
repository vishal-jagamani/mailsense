import { authMiddleware, validate } from '@middlewares';
import { feedbackRateLimiter } from '@security';
import { handleRequest } from '@utils';
import { Router } from 'express';
import { feedbackController } from '../controllers/index.js';
import { createFeedbackSchema } from '../schemas/index.js';

const router = Router();

router.use(authMiddleware);

router.post('/', feedbackRateLimiter, validate({ body: createFeedbackSchema }), handleRequest(feedbackController.submitFeedback));

export default router;
