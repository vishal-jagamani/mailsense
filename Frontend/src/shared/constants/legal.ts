import { LegalSectionItem } from '@shared/types';

export const LEGAL_LAST_UPDATED_DATE = 'November 26, 2026';

export const PRIVACY_POLICY_SECTIONS: LegalSectionItem[] = [
    {
        id: 'overview-auth',
        title: '1. Authentication & Identity (Auth0)',
        summary:
            'MailSense uses Auth0 by Okta for secure sign-up, password management, and OpenID Connect session authentication. Your primary identity profile (user ID, display name, and verified email address) is stored solely to scope your workspace and protect multi-tenant data isolation.',
        bullets: [
            'Protected API requests require signed Auth0 JWT bearer tokens verified on every backend route.',
            'Your password is never stored in MailSense application databases.',
            'Account-level preferences (theme, sync intervals, and AI toggles) are isolated strictly to your authenticated user ID.',
        ],
    },
    {
        id: 'google-limited-use',
        title: '2. Google API Services & Limited Use Compliance',
        summary:
            "MailSense's use and transfer of information received from Google APIs strictly adhere to the Google API Services User Data Policy, including the Limited Use requirements.",
        bullets: [
            'Gmail scopes (mail access, labels, and read-only contacts) are used exclusively to display your unified inbox, synchronize folders/threads, suggest recipients, and dispatch emails you explicitly initiate.',
            'MailSense never sells Google user data, never uses Gmail data for advertising, and never uses Gmail message content to train generalized artificial intelligence or machine learning models.',
            'Human access to synced email content is strictly prohibited except with your explicit consent during bug investigation, for security compliance, or to prevent abuse.',
        ],
    },
    {
        id: 'microsoft-outlook',
        title: '3. Microsoft Outlook & Graph API Data',
        summary:
            'When connecting an Outlook or Microsoft 365 mailbox, MailSense requests only the Microsoft Graph scopes required for mail reading, folder management, message sending, offline delta synchronization, and contact lookup.',
        bullets: [
            'Delta links sync only new or modified messages incrementally rather than repeatedly downloading full mailboxes.',
            'To revoke MailSense access directly from Microsoft at any time, visit your Microsoft Account App Permissions dashboard or disconnect the account inside MailSense.',
        ],
    },
    {
        id: 'security-storage',
        title: '4. Token Encryption & Temporary Attachment Staging',
        summary: 'All connected mailbox credentials and temporary message assets follow defense-in-depth security controls.',
        bullets: [
            'OAuth access and refresh tokens are encrypted at rest using AES-256-GCM prior to MongoDB persistence and decrypted only in memory during authenticated provider syncs.',
            'Outbound email attachments staged during composition are uploaded directly to private Cloudflare R2 storage, validated against strict user and account ownership, and automatically purged after dispatch or 24-hour TTL expiry.',
            'OAuth tokens are stripped from public API responses and never logged to console output or client telemetry.',
        ],
    },
    {
        id: 'ai-privacy',
        title: '5. Google Gemini AI Processing & Privacy Controls',
        summary:
            'MailSense optionally leverages Google Gemini models exclusively to power user-facing smart categorization, priority scoring, conversation summaries, and suggested replies.',
        bullets: [
            'Minimal data principle: HTML styling tags are stripped and only bounded plain-text excerpts are transmitted for inference—never OAuth tokens or raw attachments.',
            'User control & opt-out: You can disable AI globally, toggle individual AI capabilities, or exclude specific email accounts completely in Settings → AI & Privacy.',
            'AI telemetry stores only execution status, duration, and token counts—never email subjects or message contents.',
        ],
    },
    {
        id: 'monitoring-telemetry',
        title: '6. Diagnostics, Crash Reporting & Site Telemetry',
        summary:
            'To maintain platform reliability as an open-source service, MailSense collects sanitized diagnostic error logs and optional non-PII traffic telemetry.',
        bullets: [
            'Error boundaries and server exception handlers scrub sensitive keys (tokens, passwords, headers, email bodies) before persisting stack diagnostics for up to 90 days.',
            'Email subjects, sender addresses, and message contents are never transmitted to Google Analytics or external performance monitors.',
        ],
    },
    {
        id: 'revocation-gdpr',
        title: '7. Data Retention, OAuth Revocation & GDPR Wipe',
        summary: 'You retain full ownership and immediate deletion rights over all personal data and connected mailbox records stored in MailSense.',
        bullets: [
            'Disconnecting an individual mailbox in Accounts revokes upstream Google OAuth tokens (best-effort), stops repeatable background sync jobs, and cascades deletion across synced emails, folders, drafts, metrics, sync/AI jobs, and staged R2 attachments.',
            'Clicking Delete Account in Settings → Profile executes a permanent full wipe across all connected accounts, settings, user records, and Auth0 profile data immediately upon typing DELETE.',
        ],
    },
];

export const TERMS_OF_SERVICE_SECTIONS: LegalSectionItem[] = [
    {
        id: 'open-source-license',
        title: '1. Open-Source Software & Availability',
        summary:
            'MailSense is an open-source email productivity client provided under permissive open-source licensing. By accessing the hosted application or connecting external mailboxes, you agree to use the service lawfully and responsibly.',
        bullets: [
            'Source code is publicly auditable so you can verify encryption, API scope usage, and deletion routines.',
            'Hosted instances are provided on an "as-is" and "as-available" basis without commercial uptime SLA guarantees unless separately agreed.',
        ],
    },
    {
        id: 'acceptable-use',
        title: '2. Acceptable Use & Anti-Abuse Policy',
        summary:
            'You agree not to misuse MailSense to transmit unsolicited bulk spam, phishing payloads, malware, or automated traffic designed to bypass provider rate limits.',
        bullets: [
            'You are solely responsible for all emails composed, replied to, and dispatched from your connected Gmail or Outlook accounts.',
            'MailSense enforces API ingress rate limits across sync, compose, feedback, and error-reporting routes to protect platform stability for all users.',
        ],
    },
    {
        id: 'third-party-services',
        title: '3. Third-Party Providers & AI Outputs',
        summary: 'MailSense integrates with third-party platforms including Auth0, Google Workspace/Gmail, Microsoft Outlook, and Google Gemini AI.',
        bullets: [
            'Your connected mail accounts remain subject to Google and Microsoft terms of service.',
            'AI-generated summaries, priority scores, and suggested replies may occasionally contain inaccuracies; always review AI-drafted replies prior to clicking Send.',
        ],
    },
    {
        id: 'limitation-liability',
        title: '4. Disclaimers & Limitation of Liability',
        summary:
            'To the maximum extent permitted by applicable law, the MailSense maintainers and contributors are not liable for indirect, incidental, or consequential damages resulting from upstream provider outages, quota exhaustion, or user-initiated account deletions.',
        bullets: [
            'Permanent account deletion removes all local caches irreversibly; upstream messages remain untouched on Gmail or Outlook servers.',
        ],
    },
];
