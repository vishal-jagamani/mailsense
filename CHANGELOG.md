# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [3.8.0] - 2026-12-19

### Added

- **In-App Feedback & Bug Reporting:** Added an accessible feedback modal from the sidebar user menu, Settings → About, and error recovery views so users can report bugs with diagnostic reference IDs, submit feature requests, or contact support directly via email and GitHub Issues.
- **Privacy-First Usage Analytics:** Added anonymized, privacy-safe Google Analytics measurement (without collecting email subjects, addresses, message bodies, or personal identifiers) to understand onboarding and feature adoption.
- **Public Privacy Policy & Terms of Service:** Added publicly accessible `/privacy` and `/terms` pages detailing sign-in security, Google API Limited Use Policy & Microsoft Outlook permissions, AES-256-GCM token encryption, AI data minimization, and diagnostic disclosures, linked directly from the login card.
- **Settings About & Privacy Overview:** Built out the Settings About tab (`/settings/about`) showcasing application version, open-source repository links, OAuth revocation controls, and quick access to Privacy Policy and Terms of Service.
- **Unified Onboarding Empty States:** Added consistent account-connection empty-state guidance across Inbox, Drafts, Folders, and Analytics Dashboard when no email accounts are linked yet.
- **GDPR Account Deletion & OAuth Revocation:** Implemented confirmed account deletion in Settings (`DELETE` confirmation) that revokes connected mailbox access and permanently erases all synced emails, folders, drafts, metrics, staged attachments, and user preferences; disconnecting individual mailboxes also revokes upstream OAuth access and purges associated data.
- **AI Processing Reliability & Resource Telemetry:** Added persistent execution tracking for background and on-demand AI features to monitor latency, reliability, and token usage cleanly without affecting inbox workflows.
- **System Reliability & Error Diagnostics:** Added persistent runtime error logging and automated administrator alert notifications so unexpected server, background worker, or client application issues are captured and resolved rapidly without interrupting active user sessions.
- **Application Crash Recovery Boundary:** Added a root-level application error recovery boundary that catches unexpected layout crashes gracefully and displays a trace identifier for fast issue resolution.

### Changed

- **On-Demand AI Thread Summaries:** Updated conversation summary cards to trigger on demand via Generate/Regenerate controls instead of automatically running on every email view.
- **Search Engine & Social Sharing Readiness:** Added public page metadata, search engine indexing rules, sitemap discovery, and OpenGraph social preview banners across application entry points.
- **Settings Deep-Linking & Navigation Branding:** Fixed settings route deep-linking so direct tab URLs open to the requested section, introduced an initial About & Privacy overview section, and replaced placeholder navigation labels with MailSense branding.

### Fixed

- **Attachment Downloads & Image Previews:** Improved cross-provider binary attachment streaming with UTF-8 filename support, portal-based image previews with keyboard `Escape` dismissal, and clearer preview/download failure handling.
- **Draft Auto-Save & Recipients:** Preserved email attachments during automatic draft saves and refined recipient contact autocomplete in compose flows.
- **Mailbox Filtering, Empty States & Navigation Sync:** Filtered disabled email accounts cleanly out of sidebar and inbox views, ensured `Mark as Unread` returns smoothly to the inbox list, added clear empty-state views inside empty folders and inboxes, enabled `/` to focus mailbox search consistently, and synchronized settings breadcrumbs on redirect.
- **Error Diagnostics Consistency:** Consolidated frontend and backend error reporting paths to eliminate duplicate telemetry events and ensure smooth recovery from transient failures.

### Security

- **Staged Attachment Access Validation:** Enforced strict user and account ownership verification when composing emails with staged attachments.
- **Diagnostic Route Decommissioning:** Removed leftover internal test endpoints from public application routing.

## [3.7.0] - 2026-11-24

### Added

- **AI-Powered Email Intelligence Foundation:** Built internal engine and model integration supporting automated email classification, priority triage, smart conversation thread summarization, and contextual suggested replies powered by Google Gemini 3.6 Flash.
- **Automated Background Email Intelligence Pipeline:** Incoming emails are now automatically categorized into smart labels, scored for priority urgency, and summarized in the background upon inbox synchronization.
- **AI & Privacy Settings Management:** Added a dedicated "AI & Privacy" tab in Settings (`/settings/ai`) allowing users to toggle global AI enablement, configure individual AI features (Categorization, Priority Scoring, Summaries, Suggested Replies), review privacy policies, and exclude specific connected email accounts from AI processing.
- **On-Demand Conversation Thread Summaries:** Added instant thread summarization delivering an executive overview, bulleted key points, and next action items for multi-message email conversations.
- **Contextual Suggested Replies:** Added AI-suggested quick reply chips with formal, casual, and concise tone variations ready for one-click composing.
- **AI Category & Priority Mailbox Filtering:** Enhanced email filtering to view and organize mail by smart categories (Work, Personal, Finance, Social, Promotions, Updates) and triage priority levels.
- **Visual Category & Priority Badges:** Smart category labels and priority urgency indicators now display directly on messages in desktop inbox tables and mobile card views.
- **Priority Inbox Quick Filter:** Added a single-click "Priority" filter button in the mailbox header to instantly isolate urgent correspondence.
- **Interactive Thread Summaries & Quick Replies in Conversation View:** Collapsible AI-generated executive summaries and clickable suggested reply chips are now seamlessly integrated at the top of multi-message email conversations and single emails.

## [3.6.1] - 2026-11-17

### Changed

- **User Profile Management:** Improved profile updates and metadata synchronization with authentication providers for seamless user account updates.
- **Attachment Previewing:** Enhanced the attachment viewer to reliably display previews across local and cloud-stored image formats.
- **Dashboard Analytics:** Improved daily metrics aggregation to ensure account activity snapshots and email counters update consistently.

### Fixed

- **Mailbox Filtering:** Fixed mailbox filter dialog rendering and selection handling when filtering messages by connected accounts and unread status.

## [3.6.0] - 2026-11-15

### Security

- **Multi-Tenant Privacy & Account Isolation:** Hardened data access controls across all email, conversation thread, attachment, and folder operations to guarantee that accounts, messages, and files can only be accessed or downloaded by their verified owners.
- **Attachment Staging Protection:** Enforced strict account and user ownership validation during email composition, preventing unverified or cross-account staged files from being attached to outbound messages.
- **Draft Isolation & Integrity:** Hardened draft autosaving and editing controls so drafts can only be accessed or modified by their verified owners.
- **Diagnostic Endpoint Decommissioning:** Removed internal diagnostic utilities from the public API to ensure account access tokens and decryption routines are never exposed.

### Added

- **Manual Folder Synchronization:** Added on-demand folder and label synchronization controls, allowing users to instantly pull the latest folder structures and updates directly from connected Gmail and Outlook mailboxes.
- **Direct Attachment Downloads:** Streamlined attachment downloading for seamless, reliable file retrieval across connected mail accounts.

### Changed

- **Conversation Thread Stability:** Enhanced thread and email loading resilience with smarter retry handling, preventing screen freezes or endless loading loops when encountering inaccessible or deleted conversations.
- **Mailbox Performance & Reliability:** Optimized background database connectivity and lifecycle management, resulting in faster and more dependable message syncing and navigation across unified and account-specific views.
- **Provider Synchronization Resilience:** Refactored background mailbox synchronization and message exchange adapters for Gmail and Outlook, ensuring higher reliability, smoother syncing, and faster inbox refresh cycles.
- **Outbound Mail & Draft Processing:** Enhanced draft saving and attachment handling during email composition for faster, more dependable dispatch across connected provider accounts.
- **Navigation & Settings Stability:** Improved page transitions, account setting updates, and profile configuration flows for a smoother and more responsive settings experience.
- **Client Error Recovery & Session Resilience:** Streamlined application monitoring and error handling across background network requests to prevent UI interruption and ensure prompt recovery during transient network drops.
- **Mailbox Analytics & Dashboard Performance:** Optimized data aggregation pipelines and background query caching, resulting in faster dashboard loading and instant metric turnaround across connected accounts.
- **Background Synchronization Reliability:** Hardened job scheduling and background sync execution for automated mailbox updates, ensuring uninterrupted message ingestion and accurate unread counts.
- **Composer & Attachment Workflow:** Streamlined email composer state management and attachment uploads for smoother, more responsive drafting and dispatch.
- **Folder Organization & Dropdown Actions:** Improved destination folder searching and selection responsiveness when moving emails between folders and labels.
- **Mailbox Interaction & Shortcut Responsiveness:** Refined keyboard shortcut handling and bulk email actions across mailbox views for smooth, lag-free navigation and message triaging.
- **Account & Mailbox Visual Consistency:** Refined account provider badge display and sender identity formatting across connected accounts for clearer, more consistent mailbox navigation.
- **Interface & Component Responsiveness:** Polished design system utility styling and element rendering across UI dialogs, dropdowns, and buttons for smoother interactions and consistent visual layouts.
- **Email Operation Speed & Cache Consistency:** Optimized email mutation processing (starring, reading, archiving, and moving messages), delivering faster visual updates and more dependable background synchronization.

## [3.5.0] - 2026-10-15

### Added

- **Multi-Account Bulk Action Resilience:** Improved bulk email operations (starring, marking read/unread, archiving, and trashing messages) across multiple accounts so that actions process in parallel with isolated error recovery, ensuring mailbox views update smoothly and remain synchronized even if a single account encounters a temporary provider delay.
- **Folder Management Experience:** Refined the folder and label management interface with modular card layouts, cleaner headers, and more responsive action controls when creating, inspecting, and organizing folders.

### Changed

- **Attachment & Staging Security:** Strengthened file attachment security by strictly verifying account ownership and user permissions when attaching or managing staged files during email composition, protecting against unauthorized access.
- **Account Privacy & Credential Protection:** Hardened account data handling to guarantee that sensitive authentication tokens and access credentials are strictly omitted from client responses.
- **Consistent Recipient Delivery:** Standardized recipient address formatting (`To`, `Cc`, `Bcc`) across connected Gmail and Outlook accounts for reliable email dispatch, search suggestions, and chip display in the composer.
- **Mailbox Responsiveness:** Streamlined mailbox action handling and state updates across unified and account-specific inbox views for faster list interactions and seamless page navigation.

## [3.4.0] - 2026-09-27

### Added

- **Optimistic UI Rollbacks (`UI-NEXT-01`):** Enhanced email mutations (`starEmail`, `unreadEmail`, `moveEmails`) with React Query `onMutate` cache snapshots and contextual error recovery toasts (`sonner`), guaranteeing automatic state restoration to the pre-mutation snapshot upon network or server failures.
- **Keyboard Navigation & Shortcuts Engine (`UI-NEXT-02`):** Implemented global mailbox keyboard navigation with focus guards (`isInputElement`), supporting `j`/`k` (cursor move with auto-scroll), `Enter`/`o` (open email), `s` (star), `u` (unread), `e` (archive), `Delete`/`Backspace` (trash with confirmation dialog), `c` (compose), `/` (search focus), and `?` (shortcuts cheat-sheet dialog). Ensured complete mouse click and keyboard shortcut parity across all bulk operations (Star, Mark Unread/Read, Archive, Delete, and Move to Folder): when checkboxes are selected, actions operate on all selected emails simultaneously, update local UI state optimistically, show contextual count toasts (e.g. `X emails starred / marked as unread / archived / deleted`), send all selected IDs in mutation payloads, and reset selections cleanly. Integrated accessible `DeleteModal` (`Enter` to confirm, `Escape` to cancel) with pluralized count descriptions, visual keyboard shortcut buttons in toolbars, and active-row cursor focus ring (`ring-2 ring-primary ring-inset`) in mailbox tables across Unified Inbox, Account Inbox, and Folder Email List pages.
- **Accessible Shortcuts Modal:** Integrated `KeyboardShortcutsModal` presenting organized keybinding categories (Navigation, Actions, Composer & Search) styled with accessible Radix primitives.
- **Email Service Decomposition (`ARCH-NEXT-01`):** Decomposed monolithic `EmailService` into focused, single-responsibility `EmailReadService` (queries, search, threading, attachment streaming) and `EmailWriteService` (composition, multi-account moves, batch mutations, staging cleanup) layers. Maintained a backward-compatible, lightweight `EmailService` facade, ensuring `EmailController`, `DraftService`, and external API routes continue operating with zero modifications or regressions.
- **Memory-Safe Attachment Streaming (`PERF-NEXT-01`):** Refactored email attachment downloads to stream binary payloads directly from email providers (Microsoft Graph streaming and Gmail decoded byte streams) to Express HTTP responses without buffering files in Node.js heap memory, preventing memory pressure during concurrent downloads of large files.
- **Multi-Account Batch Parallelization (`PERF-NEXT-02`):** Parallelized cross-account email moves using `Promise.allSettled()`, slashing multi-account operation latency and providing graceful partial failure handling by updating local database records only for accounts that succeed.
- **Centralized Attachment API Endpoint:** Integrated `EMAILS_API_ENDPOINTS.ATTACHMENT` across frontend attachment download and preview helpers.
- **API Ingress Rate Limiting (`SEC-NEXT-01`):** Enforced route-level rate limiting via `express-rate-limit` for manual sync triggers (5/min), email composition (20/min), OAuth connection (10/min), and general API traffic (300/15min) with standard HTTP 429 `RateLimitError` responses.
- **HTTP Security Headers & CSP (`SEC-NEXT-02`):** Mounted `helmet` with strict Content Security Policy (CSP), frame protection (`X-Frame-Options: DENY`), MIME sniffing protection (`X-Content-Type-Options: nosniff`), and HSTS.
- **Frontend Rate Limit Feedback:** Enhanced client API error extraction to display descriptive rate limit explanations and cooldown advice for HTTP 429 responses.
- **AI Event Pipeline Foundation (`ARCH-NEXT-02`):** Integrated `EMAIL_BATCH_SYNCED` domain event dispatch in the background email sync processor, capturing discrete MongoDB email IDs for newly ingested email batches to power downstream AI categorization and summarization workflows.
- Added `EmailBatchSyncedHandler` event subscriber with structured logging and error containment.
- Added tenant-scoped `EmailRepository.getEmailIdsByProviderMessageIds` query helper.

### Fixed

- **ErrorBoundary & Bulk API Resilience:** Resolved issue where an archive HTTP 500 or async rejection triggered the full-screen `ErrorBoundary` component. Isolated `window.onunhandledrejection` to observability monitoring in `ErrorBoundary.tsx` without setting visual error state, and standardized `useInboxPage`, `useFolderEmailListPage`, and `useInboxEmailMenuBarOptions` on React Query's `.mutate()` with `onError` handlers, displaying polite sonner toasts advising the user to _"Please retry in some time"_ while rolling back optimistic UI state and refetching data to maintain synchronization.

## [3.3.0] - 2026-09-26

### Fixed

- Fixed email selection, starring, marking unread, archiving, and deletion across the inbox and email views so actions reliably target selected emails without ID mismatches.
- Fixed moving emails between folders and labels so moved messages update their folder location immediately and reflect changes accurately across connected accounts.
- Fixed folder management to ensure renaming and deleting folders reliably persists and synchronizes across connected Gmail and Outlook mailboxes.
- Fixed folder search in the folder management view to properly filter and find folders by their actual name.
- Fixed email search pagination to accurately display the true count of matching emails and total pages when searching messages.
- Fixed draft sending to ensure that CC recipients, BCC recipients, replies in conversation threads, and staged attachments are properly delivered.
- Fixed search and account navigation requests to prevent server interruptions and connection failures when handling invalid queries or non-existent accounts.
- Enhanced account privacy and security by strictly verifying user ownership on account sync, enable, and delete operations, and ensuring sensitive OAuth access and refresh credentials are never exposed to the client.

### Changed

- Improved error handling and notifications with clear, descriptive explanations and actionable recovery guidance instead of generic failure popups when mailbox, folder, draft, or attachment operations encounter issues.
- Strengthened tenant privacy and access control across folders, drafts, staged attachments, and account preferences to guarantee resources can only be modified by their verified owners.
- Improved background resilience and synchronization stability for scheduled email synchronization and credential renewal, ensuring mailboxes stay continuously up-to-date.
- Accelerated mailbox load times and inbox navigation by streaming lightweight email previews without unneeded background decompression.
- Sped up conversation loading and thread grouping with optimized database indexing.
- Enhanced file attachment upload security and validation to safeguard file staging and prevent invalid requests.

## [3.2.0] - 2026-09-14

### Added

- Added an application error recovery screen with a single-click "Copy Trace ID" feature so users can easily share diagnostic reference IDs with support if an unexpected issue occurs.
- Added automated server health and self-healing probes to keep mailbox operations, background sync, and notification delivery consistently available.
- Added privacy-preserving error tracking with automatic masking of sensitive credentials, compose editor content, and email messages.

### Changed

- Improved overall platform stability and error recovery with graceful failure fallbacks across all mailbox actions, background syncing, and folder operations.
- Enhanced backend synchronization resilience so scheduled email sync jobs run more reliably without getting stuck or dropping connections.

## [3.1.0] - 2026-08-31

### Added

- Added mailbox analytics overview with real-time tracking of total, unread, sent, and starred email counts alongside active account statistics.
- Added email volume trends with interactive time-series charts and period-over-period comparison insights.
- Added account email distribution chart displaying volume share across connected mailboxes with a central total emails count.
- Added top senders analytics highlighting most frequent incoming contacts and their share of incoming mail.
- Added response turnaround time tracking and reply rate metrics to measure communication speed across email conversations.
- Added per-account activity breakdowns summarizing email volume and unread messages across connected accounts.
- Added customizable timeframe filters (Today, 7D, 30D, 90D, This Month, 1Y, All Time, Custom) and mailbox selectors for tailored metrics analysis.
- Added one-click dashboard refresh action to instantly reload and recalculate latest productivity metrics.

## [3.0.0] - 2026-08-29

### Added

- Added automatic draft saving while composing emails so progress is saved continuously without manual effort.
- Added live draft status indicators in the email compose window showing when a draft is saving and when it was last saved.
- Added a dedicated Drafts folder in the navigation sidebar to view, manage, and search all saved email drafts.
- Added single-click draft resuming from the Drafts list to open, complete editing, or send saved drafts.
- Added multi-select bulk deletion and single-click discard actions for saved drafts.
- Added "Move to..." folder action support for moving single or bulk selected emails to specific folders or labels across connected accounts.
- Added real-time folder search inside the Move to Folder dropdown menu with account-scoped folder filtering.
- Added multi-account selection warnings when attempting to move emails from multiple accounts at once.
- Added support for attaching and sending files when composing emails across connected Gmail and Outlook accounts.
- Added attachment preview chips in the compose window with file size formatting and single-click removal.
- Added thread-aware conversation view so related email messages are grouped together chronologically in single thread views.
- Added attachment download and image preview support directly from email details and threaded conversations.

### Changed

- Inbox and account email lists now group conversation emails together and show the number of messages in each thread.
- Email lists now show when a conversation includes attached files.

## [2.1.1] - 2026-08-03

### Changed

- Improved backend background-sync infrastructure compatibility by standardizing Redis connection configuration for deployed environments.

### Fixed

- Improved Redis connection shutdown and reconnect handling for background sync services.

## [2.1.0] - 2026-07-31

### Added

- Added account sync controls in Settings so users can enable or pause background sync and choose shared or per-account sync frequency.
- Added per-account sync settings from Connected Accounts, including mailbox-level auto-sync and sync frequency controls.

### Changed

- Unified inbox now shows when background sync is running and refreshes email results automatically while new mail is being fetched.
- Connected account cards now show clearer sync status, including sync progress, failed sync warnings, and never-synced state.

### Fixed

- Fixed inbox list refresh after single-email delete actions so changes appear immediately.
- Fixed profile settings form handling when optional phone number data is missing.

## [2.0.1] - 2026-07-28

### Changed

- Updated backend package metadata and shared-types dependency wiring for the `2.0.1` backend release line.

## [2.0.0] - 2026-07-27

### Added

- Added background account sync job tracking to support queued sync execution more reliably.
- Added scheduled background sync support so active accounts can keep syncing automatically.
- Newly connected accounts now start with syncing disabled by default so sync can be enabled intentionally.

### Changed

- Improved backend sync infrastructure to support future queued background processing.
- Improved backend mail-provider handling so account sync, email actions, compose flows, contact search, and folder operations now run through a shared provider strategy layer.
- Account sync requests now queue background jobs instead of running the full sync inline.
- Background sync now handles token refresh more safely and emits internal events for downstream processing.
- Improved frontend and backend data consistency by moving shared app contracts into a common types package used across accounts, inbox, folders, compose, and settings flows.

### Fixed

- Improved compatibility for existing connected-account data during the shared-type and account-schema migration.

## [1.4.1] - 2026-06-29

### Added

- Added inbox filter options for folders and unread messages.

### Changed

- Updated inbox filtering to use dynamic filter data from connected accounts and folders.

### Fixed

- Improved consistency between unified inbox and account inbox filtering by using the same shared filter flow.

## [1.4.0] - 2026-06-29

### Added

- Added updated account-page guidance reflecting Outlook availability and connector onboarding steps.
- Added a unified, responsive filter modal to filter emails and folders by connected account and date range.
- Added a mobile-optimized view for the folders list.

### Changed

- Connected account management now groups accounts by provider with a cleaner provider-based presentation.
- Disabled accounts are now shown in Connected Accounts so they can be reviewed and re-enabled when needed.
- Refactored the inbox, account inbox, and folders overview pages for a smoother interface and better layout sizing.

### Fixed

- Fixed account enable/disable toggle behavior so the UI restores the previous state if an update fails.

## [1.3.2] - 2026-05-31

### Added

- Added a compact Compose button with tooltip support for the collapsed sidebar.

### Changed

- Updated sidebar navigation to build connected account inbox links from centralized navigation data.

### Fixed

- Fixed sidebar navigation behavior so expandable sections can be toggled without blocking direct navigation to the parent page.

## [1.3.1] - 2026-05-21

### Added

- Newly connected mail accounts are now enabled automatically as soon as the connection completes.

### Changed

- Account connection flow now keeps newly linked accounts available immediately in connected account and mailbox-driven experiences.

### Fixed

- Fixed a post-connect account state issue that could leave a newly linked account inactive until manually re-enabled.

## [1.3.0] - 2026-05-19

### Added

- Added account enable and disable controls in the connected accounts experience.
- Added compose email support with a new in-app compose popup for sending messages from connected accounts.
- Added contact-based recipient suggestions while composing emails.

### Changed

- Updated authenticated app requests so account, user, folder, and email data now resolve from the signed-in session instead of passing user IDs in request payloads.
- Inactive accounts are now excluded from account lists, sync flows, inbox results, and folder views until re-enabled.
- Updated inbox defaults to keep sent, spam, and trash messages out of the main email list across connected providers.
- Updated compose email flow to support multi-recipient chips and faster contact selection from provider data.

### Fixed

- Improved reliability of authenticated account and inbox data loading by aligning frontend requests with backend JWT-based authorization.
- Improved account management flow by preventing disabled accounts from being synced or shown in active mailbox views.
- Improved backend error responses for provider API failures during email actions.

## [1.2.0] - 2026-04-13

### Added

- Added a new folders area in the app with sidebar navigation and a dedicated folders overview page.
- Added folder management actions for creating, renaming, and deleting folders from the folders workspace.
- Added the ability to open a folder and browse the emails inside that folder.

### Changed

- Folder browsing now supports search, account filtering, and paginated listing.
- Folder data now refreshes automatically after folder create, rename, and delete actions.
- Account sync now also refreshes folder data so folder lists stay aligned with connected mail providers.

### Fixed

- Improved sticky header and breadcrumb spacing for smoother page layout on the new folders flow.

## [1.1.1] - 2026-03-09

### Added

- Improved mobile responsiveness across key screens, including inbox, account inbox, email details, accounts, and settings.

### Changed

- Inbox list, filter/action bar, and pagination behaviors were updated for better mobile usability.
- Email list responses now include plain-text preview content to improve message snippet rendering in list views.

## [1.1.0] - 2026-03-05

### Outlook connector support for account syncing and email details retrieval.

### Added

- Outlook support for bulk email actions: delete, archive, mark unread/read, and flag/unflag.

### Changed

- Inbox action flows now consistently refresh email data and reset selection/page state after successful bulk actions.

## [1.0.0] - 2026-02-22

### Added

- Initial v1.0 release with Gmail connector support.

### Notes

- Outlook connector is in development and not included in this release.

[Unreleased]: https://github.com/vishal-jagamani/mailsense/compare/v3.6.0...HEAD
[3.6.0]: https://github.com/vishal-jagamani/mailsense/compare/v3.5.0...v3.6.0
[3.5.0]: https://github.com/vishal-jagamani/mailsense/releases/tag/v3.5.0
[3.3.0]: https://github.com/vishal-jagamani/mailsense/releases/tag/v3.3.0
[3.2.0]: https://github.com/vishal-jagamani/mailsense/releases/tag/v3.2.0
[3.1.0]: https://github.com/vishal-jagamani/mailsense/releases/tag/v3.1.0
[2.1.1]: https://github.com/vishal-jagamani/mailsense/releases/tag/v2.1.1
[2.1.0]: https://github.com/vishal-jagamani/mailsense/releases/tag/v2.1.0
[2.0.1]: https://github.com/vishal-jagamani/mailsense/releases/tag/v2.0.1
[2.0.0]: https://github.com/vishal-jagamani/mailsense/releases/tag/v2.0.0
[1.4.1]: https://github.com/vishal-jagamani/mailsense/releases/tag/v1.4.1
[1.4.0]: https://github.com/vishal-jagamani/mailsense/releases/tag/v1.4.0
[1.3.2]: https://github.com/vishal-jagamani/mailsense/releases/tag/v1.3.2
[1.3.1]: https://github.com/vishal-jagamani/mailsense/releases/tag/v1.3.1
[1.3.0]: https://github.com/vishal-jagamani/mailsense/releases/tag/v1.3.0
[1.2.0]: https://github.com/vishal-jagamani/mailsense/releases/tag/v1.2.0
[1.1.1]: https://github.com/vishal-jagamani/mailsense/releases/tag/v1.1.1
[1.1.0]: https://github.com/vishal-jagamani/mailsense/releases/tag/v1.1.0
[1.0.0]: https://github.com/vishal-jagamani/mailsense/releases/tag/v1.0.0
