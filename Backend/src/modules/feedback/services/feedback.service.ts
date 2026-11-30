import { LOGGER_MODULE } from '@constants';
import { createLogger } from '@observability';
import { FeedbackRepository } from '../database/feedback.repository.js';
import { CreateFeedbackPayload, CreateFeedbackResponse, FEEDBACK_STATUS } from '@mailsense/types';
import { MailerFactory } from '@integrations/mailer/mailer.factory.js';
import { ALERTING_CONFIG } from '@config';
import { FeedbackDocument } from '../database/feedback.model.js';
import { FEEDBACK_EMAIL_HTML, FEEDBACK_EMAIL_TEXT } from '../constants/feedback.constants.js';
import { FeedbackInput } from '../types/feedback.types.js';

const logger = createLogger(LOGGER_MODULE.FEEDBACK_SERVICE);

export class FeedbackService {
    public async submitFeedback(userId: string, fallbackEmail: string, payload: CreateFeedbackPayload): Promise<CreateFeedbackResponse> {
        try {
            const reporterEmail = payload.contactEmail?.trim() || fallbackEmail || 'anonymous@mailsense.app';

            const data = this.createFeedbackBody(userId, reporterEmail, payload);
            const saved = await FeedbackRepository.createFeedback(data);

            await this.dispatchSupportEmailSafely(saved);

            return {
                status: true,
                message: 'Thank you! Your feedback has been submitted successfully.',
                feedbackId: String(saved._id),
            };
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : String(err);
            logger.error(`Failed to submit feedback in FeedbackService: ${errorMessage}`, { userId, error: err });
            throw err;
        }
    }

    private createFeedbackBody(userId: string, userEmail: string, payload: CreateFeedbackPayload): FeedbackInput {
        return {
            userId,
            userEmail,
            category: payload.category,
            title: payload.title.trim(),
            description: payload.description.trim(),
            diagnostics: payload.diagnostics,
            status: FEEDBACK_STATUS.NEW,
            emailDispatched: false,
        };
    }

    private async dispatchSupportEmailSafely(doc: FeedbackDocument): Promise<void> {
        const supportEmail = ALERTING_CONFIG.supportEmail || ALERTING_CONFIG.adminAlertEmail;
        if (!supportEmail) {
            return;
        }

        try {
            const mailer = MailerFactory.getMailer();
            const sent = await mailer.sendEmail({
                to: supportEmail,
                subject: `[MailSense Feedback] [${doc.category}] ${doc.title}`,
                text: FEEDBACK_EMAIL_TEXT(doc),
                html: FEEDBACK_EMAIL_HTML(doc),
                replyTo: doc.userEmail,
            });

            if (sent) {
                await FeedbackRepository.markEmailDispatched(String(doc._id));
            }
        } catch (emailError) {
            const msg = emailError instanceof Error ? emailError.message : String(emailError);
            logger.warn(`Feedback persisted, but email dispatch failed: ${msg}`, {
                feedbackId: String(doc._id),
            });
        }
    }
}
