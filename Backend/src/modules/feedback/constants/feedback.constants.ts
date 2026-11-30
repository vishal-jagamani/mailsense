import { escapeHtml } from '@utils';
import { FeedbackDocument } from '../database/index.js';

export const FEEDBACK_EMAIL_TEXT = (doc: FeedbackDocument): string => {
    return [
        `MailSense User Feedback [${doc.category}]`,
        `From: ${doc.userEmail} (User ID: ${doc.userId})`,
        `Title: ${doc.title}`,
        doc.diagnostics?.traceId ? `Trace ID: ${doc.diagnostics.traceId}` : '',
        doc.diagnostics?.pageUrl ? `Page URL: ${doc.diagnostics.pageUrl} (v${doc.diagnostics.appVersion})` : '',
        '',
        doc.description,
    ]
        .filter(Boolean)
        .join('\n');
};

export const FEEDBACK_EMAIL_HTML = (doc: FeedbackDocument): string => {
    const safeCategory = escapeHtml(doc.category);
    const safeEmail = escapeHtml(doc.userEmail);
    const safeTitle = escapeHtml(doc.title);
    const safeDesc = escapeHtml(doc.description).replace(/\n/g, '<br />');
    const safeTrace = doc.diagnostics?.traceId ? escapeHtml(doc.diagnostics.traceId) : 'N/A';
    const safeUrl = doc.diagnostics?.pageUrl ? escapeHtml(doc.diagnostics.pageUrl) : 'N/A';

    return `
        <div style="font-family: sans-serif; line-height: 1.5; color: #111827;">
            <h2>New MailSense Feedback [${safeCategory}]</h2>
            <p><strong>From:</strong> ${safeEmail}</p>
            <p><strong>Title:</strong> ${safeTitle}</p>
            <p><strong>Page:</strong> ${safeUrl} &bull; <strong>Trace ID:</strong> <code>${safeTrace}</code></p>
            <hr />
            <p>${safeDesc}</p>
        </div>
    `;
};
