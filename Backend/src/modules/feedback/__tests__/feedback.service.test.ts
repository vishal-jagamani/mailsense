import { FEEDBACK_CATEGORY, FEEDBACK_STATUS } from '@mailsense/types';
import { MailerFactory } from '../../../integrations/mailer/mailer.factory.js';
import { FeedbackRepository } from '../database/feedback.repository.js';
import { FeedbackService } from '../services/feedback.service.js';

const mockSendEmail = jest.fn();

jest.mock('@config', () => ({
    ENCRYPTION_KEY: Buffer.alloc(32).toString('base64'),
    ALERTING_CONFIG: {
        enabled: true,
        adminAlertEmail: 'admin@mailsense.app',
        supportEmail: 'support@mailsense.app',
        cooldownSeconds: 900,
    },
}));

jest.mock('@integrations/mailer/mailer.factory.js', () => ({
    MailerFactory: {
        getMailer: jest.fn(),
    },
}));

jest.mock('../database/feedback.repository.js', () => ({
    FeedbackRepository: {
        createFeedback: jest.fn(),
        markEmailDispatched: jest.fn(),
        getFeedbackByUserId: jest.fn(),
    },
}));

describe('FeedbackService', () => {
    let service: FeedbackService;

    beforeEach(() => {
        jest.clearAllMocks();
        service = new FeedbackService();
        (MailerFactory.getMailer as jest.Mock).mockReturnValue({ sendEmail: mockSendEmail });
        mockSendEmail.mockResolvedValue(true);
    });

    it('persists feedback, dispatches support email, and marks emailDispatched true', async () => {
        const savedDoc = {
            _id: 'fb-101',
            userId: 'user-1',
            userEmail: 'reporter@example.com',
            category: FEEDBACK_CATEGORY.BUG_REPORT,
            title: 'Inbox filter resets',
            description: 'Switching folders clears the active search query unexpectedly.',
            diagnostics: {
                pageUrl: '/inbox',
                appVersion: '3.8.0',
                traceId: 'trace-xyz',
            },
            status: FEEDBACK_STATUS.NEW,
            emailDispatched: false,
        };
        (FeedbackRepository.createFeedback as jest.Mock).mockResolvedValue(savedDoc);

        const result = await service.submitFeedback('user-1', 'account@example.com', {
            category: FEEDBACK_CATEGORY.BUG_REPORT,
            title: '  Inbox filter resets  ',
            description: '  Switching folders clears the active search query unexpectedly.  ',
            contactEmail: 'reporter@example.com',
            diagnostics: {
                pageUrl: '/inbox',
                appVersion: '3.8.0',
                traceId: 'trace-xyz',
            },
        });

        expect(FeedbackRepository.createFeedback).toHaveBeenCalledWith({
            userId: 'user-1',
            userEmail: 'reporter@example.com',
            category: FEEDBACK_CATEGORY.BUG_REPORT,
            title: 'Inbox filter resets',
            description: 'Switching folders clears the active search query unexpectedly.',
            diagnostics: {
                pageUrl: '/inbox',
                appVersion: '3.8.0',
                traceId: 'trace-xyz',
            },
            status: FEEDBACK_STATUS.NEW,
            emailDispatched: false,
        });
        expect(mockSendEmail).toHaveBeenCalledWith(
            expect.objectContaining({
                to: 'support@mailsense.app',
                replyTo: 'reporter@example.com',
                subject: '[MailSense Feedback] [BUG_REPORT] Inbox filter resets',
            }),
        );
        expect(FeedbackRepository.markEmailDispatched).toHaveBeenCalledWith('fb-101');
        expect(result).toEqual({
            status: true,
            message: 'Thank you! Your feedback has been submitted successfully.',
            feedbackId: 'fb-101',
        });
    });

    it('uses fallback userEmail when contactEmail is omitted', async () => {
        (FeedbackRepository.createFeedback as jest.Mock).mockResolvedValue({
            _id: 'fb-102',
            userId: 'user-2',
            userEmail: 'fallback@example.com',
            category: FEEDBACK_CATEGORY.FEATURE_REQUEST,
            title: 'Dark sidebar option',
            description: 'Would love an optional high-contrast sidebar theme.',
            status: FEEDBACK_STATUS.NEW,
            emailDispatched: false,
        });

        await service.submitFeedback('user-2', 'fallback@example.com', {
            category: FEEDBACK_CATEGORY.FEATURE_REQUEST,
            title: 'Dark sidebar option',
            description: 'Would love an optional high-contrast sidebar theme.',
        });

        expect(FeedbackRepository.createFeedback).toHaveBeenCalledWith(
            expect.objectContaining({
                userEmail: 'fallback@example.com',
            }),
        );
    });

    it('succeeds gracefully without failing submission if support email dispatch throws', async () => {
        (FeedbackRepository.createFeedback as jest.Mock).mockResolvedValue({
            _id: 'fb-103',
            userId: 'user-3',
            userEmail: 'user3@example.com',
            category: FEEDBACK_CATEGORY.GENERAL_FEEDBACK,
            title: 'Great speed',
            description: 'Thread loading feels noticeably faster after the recent release.',
            status: FEEDBACK_STATUS.NEW,
            emailDispatched: false,
        });
        mockSendEmail.mockRejectedValue(new Error('SMTP timeout'));

        const result = await service.submitFeedback('user-3', 'user3@example.com', {
            category: FEEDBACK_CATEGORY.GENERAL_FEEDBACK,
            title: 'Great speed',
            description: 'Thread loading feels noticeably faster after the recent release.',
        });

        expect(FeedbackRepository.markEmailDispatched).not.toHaveBeenCalled();
        expect(result.status).toBe(true);
        expect(result.feedbackId).toBe('fb-103');
    });

    it('rethrows repository persistence failures', async () => {
        (FeedbackRepository.createFeedback as jest.Mock).mockRejectedValue(new Error('Mongo write failed'));

        await expect(
            service.submitFeedback('user-4', 'user4@example.com', {
                category: FEEDBACK_CATEGORY.OTHER,
                title: 'Persistence test',
                description: 'Testing failure propagation when database write rejects.',
            }),
        ).rejects.toThrow('Mongo write failed');
    });
});
