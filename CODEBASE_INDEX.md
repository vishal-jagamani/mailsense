# MailSense Codebase Index

## Repo Shape

- `Backend/`: Node.js + Express + TypeScript + MongoDB
- `Frontend/`: Next.js App Router + React + TypeScript + React Query + Auth0 + Zustand
- Shared contracts are sourced from `@mailsense/types` (`v1.9.0`), linked locally via `link:../../mailsense-types` in both `Backend/package.json` and `Frontend/package.json`.

## Backend Index (`/Backend`)

### Runtime Entry

- `Backend/src/server.ts`: starts app, connects MongoDB via enterprise `DatabaseConnectionManager`, listens on `PORT`, and manages graceful server shutdown
- `Backend/src/core/database/connection.ts`: `DatabaseConnectionManager` encapsulating MongoDB connection initialization, connection pooling, reconnect monitoring, explicit `dbName: DATABASE` binding, and graceful disconnection
- `Backend/src/core/database/index.ts`: barrel export accessible via `@database` alias
- `Backend/src/app.ts`: Express app wiring (CORS, body parsers, static, routes, Sentry, centralized error handler); `/testEndpoint` debug route removed
- `Backend/src/routes.ts`: mounts module routes under `/api` including `/observability`

### Config

- `Backend/src/core/config/env.config.ts`: validates env via Zod and parses boolean flags (`ENABLE_AUTH`, `EMAIL_ALERT_EMAIL_ENABLED`)
- `Backend/src/core/config/env.schema.ts`: centralized Zod schema definitions (`envSchemaObject`) for environment variables including AI settings (`AI_PROVIDER`, `GOOGLE_GEMINI_API_KEY`, `GOOGLE_GEMINI_MODEL`), `APP_VERSION`, and transactional mailer/alerting settings (`EMAIL_ALERT_*`)
- `Backend/src/core/config/app.config.ts`: exports typed app secrets/config (Auth0, Gmail, Outlook, Mongo, Redis, AI, `APP_VERSION`, `MAILER_CONFIG`, `ALERTING_CONFIG`)
- `Backend/src/core/config/logger.config.ts`: logger configuration
- `Backend/src/core/config/app.config.ts`: exposes the backend Redis connection URL config used by BullMQ and `ioredis`
- `Backend/src/core/config/env.config.ts`: falls back to `.env.local` during tests when `.env.test` is not available
- `Backend/src/core/config/env.config.ts`: validates queue/runtime Redis configuration through `REDIS_URL`
- `Backend/package.json`: backend package metadata (`v3.8.0`, includes `nodemailer`, `@types/nodemailer`, and published `@mailsense/types@^1.9.0`)
- `Frontend/package.json`: frontend package metadata (`v3.8.0`, includes published `@mailsense/types@^1.9.0`)

### Security

- `Backend/src/core/security/*`: HTTP security headers, Content Security Policy, and API rate limiting infrastructure
  - `helmet.config.ts`: Helmet middleware configuration with strict CSP (allowing GA4 `*.googletagmanager.com`, `*.google-analytics.com`, `*.analytics.google.com`, and `*.sentry.io`), frame-guard (`DENY`), and HSTS
  - `rate-limit.config.ts`: route-level rate limiters (`defaultApiRateLimiter`, `syncRateLimiter`, `composeRateLimiter`, `authRateLimiter`, `clientErrorRateLimiter`, `feedbackRateLimiter`) with standard `RateLimitError` responses
  - `index.ts`: security module exports accessible via `@security` alias
- `Backend/src/core/security/__tests__/rate-limit.test.ts`: test coverage for rate limit enforcement and 429 status payload format
- `Backend/src/core/security/__tests__/helmet.test.ts`: test coverage for Helmet HTTP security headers and CSP presence
- `Backend/src/modules/emails/__tests__/attachment-security.test.ts`: test coverage for staged attachment IDOR prevention, ensuring cross-tenant attachment composition is rejected with `ForbiddenError`
- `Backend/src/modules/emails/__tests__/email-thread-security.test.ts`: test coverage for email thread access authorization, ensuring owner access succeeds and cross-tenant access is rejected with `ForbiddenError`
- `Backend/src/modules/attachments/__tests__/attachment-upload-security.test.ts`: test coverage ensuring attachment staging rejects accounts not owned by caller
- `Backend/src/modules/drafts/__tests__/draft-security.test.ts`: test coverage ensuring draft updating is strictly scoped to owner's `userId`
- `Backend/src/modules/accounts/__tests__/account-settings-security.test.ts`: test coverage for account settings access control and cross-tenant update rejection
- `Backend/src/modules/accounts/__tests__/account-sanitization.test.ts`: test coverage ensuring sensitive OAuth access/refresh tokens are omitted from public account payloads

### Queue Infrastructure

- `Backend/src/core/queue/*`: BullMQ/Redis queue bootstrap, queue registry, queue service, and graceful shutdown handling
  - `queue.config.ts`: queue names (`SYNC_ACCOUNT`, `REFRESH_TOKEN`, `AI_PROCESSING`) and default retry/backoff behavior
  - `queue.registry.ts`: queue instance initialization/caching and cleanup
  - `queue.service.ts`: job enqueue helpers for sync-account, refresh-token, and AI processing jobs
  - `redis.connection.ts`: shared Redis connection for queue processing using `REDIS_URL` with `SERVICE_URI` fallback, reconnect handling, and graceful shutdown
  - `scheduler.service.ts`: synchronizes BullMQ repeatable sync schedules with active/sync-enabled account settings and user-level sync preferences
  - `index.ts`: queue startup/shutdown hooks used by the server lifecycle, including event bootstrap, worker startup, scheduler sync, and teardown
- `Backend/src/core/types/queue.types.ts`: dedicated queue payload types (`SyncAccountPayload`, `RefreshTokenPayload`, `EnqueueJobOptions`, `AIProcessingJobPayload`)
- `Backend/src/core/queue/__tests__/queue.service.test.ts`: queue integration coverage for sync job enqueue flow
- `Backend/src/core/queue/__tests__/scheduler.service.test.ts`: scheduler coverage for repeatable sync job registration and cleanup

### Events

- `Backend/src/core/events/*`: internal event bus and event handlers for background sync milestones
  - `event-bus.ts`: typed event emitter wrapper with safe subscriber execution and sanitized logging, now powered by shared event contracts from `@mailsense/types`
  - `handlers/email-created.handler.ts`: subscriber hook for newly indexed email events
  - `handlers/sync-completed.handler.ts`: subscriber hook for sync completion events; triggers `AnalyticsService.refreshAccountMetrics` to update daily account metrics snapshots
  - `handlers/email-batch-synced.handler.ts`: subscriber hook for `EMAIL_BATCH_SYNCED` system events; enqueues ingested email batches into the `ai-processing` queue
  - `index.ts`: system-event initialization entry point used during background jobs startup
- `Backend/src/core/events/__tests__/event-bus.test.ts`: event bus coverage for publish/subscribe behavior and subscriber error isolation
- `Backend/src/core/events/__tests__/email-batch-synced.handler.test.ts`: unit tests for `EMAIL_BATCH_SYNCED` event subscriber and error containment

### Workers

- `Backend/src/workers/base.worker.ts`: reusable BullMQ worker base with startup, shutdown, customizable worker options (`getWorkerOptions`), lifecycle hooks, `{ forwardToMonitoring: false }` boundary logger, and non-blocking `observabilityService.recordAndAlertError` persistence on worker failures
- Categorized worker architecture (`Backend/src/workers/workers/*`):
  - `ai.worker.ts`: `AIProcessingWorker` with `concurrency: 5`, token bucket rate limiter `limiter: { max: 50, duration: 60000 }`, and `onActive`/`onCompleted`/`onFailed` lifecycle hooks persisting `AiJob` telemetry via `@modules/ai/database/index.js`
  - `sync.worker.ts`: sync-account queue worker that updates sync-job/account status on active, completed, and failed events
  - `token-refresh.worker.ts`: worker for refresh-token queue processing
- Processors (`Backend/src/workers/processors/*`):
  - `ai-processing.processor.ts`: email intelligence processor with idempotency checks, user privacy verification, LLM classification via `AiProviderFactory`, `tokenUsage`/`modelName` result forwarding, and structured rate-limit queue pausing via `queue.rateLimit()`
  - `sync-account.processor.ts`: executes provider-based folder sync and incremental/full email sync inside background jobs, refactored into focused private helper methods (`syncAccountFoldersStep`, `fetchEmailChangesStep`, `applyIncrementalSyncStep`, `applyFullSyncStep`) with cyclomatic complexity $\le 8$
  - `refresh-token.processor.ts`: refreshes provider access tokens with per-account Redis locking
- `Backend/src/workers/worker.types.ts`: shared worker result types
- `Backend/src/workers/__tests__/sync.worker.test.ts`: coverage for incremental and full background sync processor flows

### Middleware and Request Flow

- `Backend/src/core/middlewares/index.ts`: barrel export for core backend middleware accessible via `@middlewares` alias
- `Backend/src/core/middlewares/auth.ts`: JWT validation via Auth0 bearer-token middleware; populates `req.user`/`req.auth`, binds user context to `TraceStore`, and registers `monitoring.setUser()`
- `Backend/src/core/middlewares/validator.ts`: Zod request validation (`headers`, `params`, `query`, `body`)
- `Backend/src/core/middlewares/error.handler.ts`: centralized structured error responses with `traceId` correlation, extracted `reportUnhandledException` helper bridging Sentry once, and `observabilityService.recordAndAlertError` persistence + throttled admin alerts
- `Backend/src/shared/utils/request.handler.ts`: async wrapper for controllers

### Observability & Tracing (`Backend/src/core/observability/*`)

- `trace.ts`: Node.js `AsyncLocalStorage`-backed distributed tracing store capturing `traceId`, `userId`, `userEmail`, `userName`, and `accountId` across async call chains; provides `traceMiddleware`, `runWithTrace`, `getTraceStore`, and `setTraceContext`
- `logger.factory.ts`: `createLogger(moduleName, options)` returning module-scoped child Pino loggers with automatic non-blocking APM bridging (`addBreadcrumb`, `captureException`), recursion guards, and `withTiming` helper
- `request-logger.middleware.ts`: Express middleware logging inbound/outbound HTTP transactions with latency timing, auto-skipping health check probes
- `Backend/src/core/constants/observability.constants.ts`: centralizes `LOGGER_MODULE` enum (including AI, observability, and mailer tags) and health probe endpoint paths (`HEALTH_PROBES_API_ENDPOINTS`)

### Monitoring Infrastructure (`Backend/src/core/monitoring/*`)

- `monitoring.manager.ts`: singleton APM orchestrator supporting pluggable providers via `MONITORING_PROVIDER` environment variable (default release fallback `'3.8.0'`)
- `providers/sentry.provider.ts`: Sentry provider supporting Sentry Native Structured Logging (`enableLogs: true`, `Sentry.logger.*`), breadcrumbs, worker error reporting, and canonical user modeling (`user.id`, `user.email`, `user.username`)
- `providers/sentry.utils.ts`: user extraction and breadcrumb data sanitizer helpers (`extractUserId`, `extractUserEmail`, `extractUserUsername`, `extractUserIp`, `omitUserKeys`)
- `providers/noop.provider.ts`: silent fallback provider for development and testing environments
- `Backend/src/core/types/monitoring.types.ts`: `IMonitoringProvider` strategy contract and monitoring DTOs

### Error Infrastructure (`Backend/src/core/errors/*`)

- `ErrorCodes.ts`: standardized `ErrorCode` string enum providing compiler-enforced error codes including `AI_PROCESSING_FAILED`
- `AppError.ts`: base operational error class carrying `errorCode`, `httpStatus`, `traceId`, and typed context
- `DomainErrors.ts`: 12 domain error subclasses (`NotFoundError`, `BadRequestError`, `UnauthorizedError`, `ForbiddenError`, `ConflictError`, `ValidationError`, `ProviderApiError`, `TokenExpiredError`, `RateLimitError`, `SyncError`, `ExternalServiceError`, `AiProcessingError`); all services, controllers, provider clients, and background workers are fully migrated from generic `new Error` to these domain error classes
- `ErrorFactories.ts`: ergonomic helpers for domain error instantiation

### Health Probes & Readiness Checks (`Backend/src/core/health/*`)

- `health.service.ts`: verifies MongoDB and Redis operational connection states
- `health.controller.ts`: handles `/health` (Koyeb liveness probe) and `/health/ready` (readiness probe with dependency verification)
- `health.routes.ts`: unauthenticated Express route definitions mounted prior to auth middleware

### Modules

All 9 backend feature modules adhere to the standardized categorized subdirectory architecture (`constants/`, `controllers/`, `database/`, `routes/`, `schema/` or `schemas/`, `services/`, `types/`, `utils/`) with clean barrel exports (`index.ts`) per Rule 5.5.

- Observability (`Backend/src/modules/observability/*`)
  - Categorized architecture with barrel exports (`index.ts`): `constants/`, `controllers/`, `database/`, `routes/`, `schemas/`, `services/`, `types/`, `utils/`
  - Database layer (`database/`): `ErrorLog` model (`error-log.model.ts`) with deduplicated `fingerprint` unique index and 90-day TTL retention (`expireAfterSeconds: 7776000`), and pure `ErrorLogRepository` (`upsertErrorLog`, `countUnresolved`) without `try/catch`
  - Service layer (`services/observability.service.ts`): exports `ObservabilityService` and `observabilityService` singleton implementing `recordAndAlertError`, `recordClientError`, Redis cooldown throttling (`SET alert:cooldown:<fingerprint> 1 EX <cooldown> NX`) with bounded in-memory fallback map, and maintainer alert email dispatch via `MailerFactory`
  - Utils & constants: `observability.utils.ts` (`computeFingerprint`, `sanitizeContext`, `escapeHtml`) and `observability.constants.ts` (`ALERT_EMAIL_TEXT`, HTML-escaped `ALERT_EMAIL_HTML`)
  - Controller, Zod validation & route (`controllers/observability.controller.ts`, `schemas/observability.schema.ts`, `routes/observability.routes.ts`): mounts rate-limited (`clientErrorRateLimiter`) `POST /api/observability/client-errors`
  - Unit tests (`__tests__/observability.service.test.ts`): verifies fingerprint deduplication, context redaction, Redis & memory cooldown throttling, and non-blocking DB failure handling

- Accounts (`Backend/src/modules/accounts/*`)
  - Categorized architecture with barrel exports: `controllers/`, `database/`, `routes/`, `schema/`, `services/`, `types/`, `constants/`
  - Decomposed service layer architecture:
    - `AccountOAuthService` (`services/account-oauth.service.ts`): Specialized domain service handling OAuth connection URL generation (`getOAuthUrl`), authorization code exchange (`handleOAuthCallback`), provider profile retrieval, and initial sync.
    - `AccountSyncCoordinatorService` (`services/account-sync-coordinator.service.ts`): Specialized domain service managing BullMQ queue sync job submission, queue status checks, and sync job records.
    - `AccountsReadService` (`services/account-read.service.ts`): Account listing, details retrieval, and payload sanitization (`sanitizeAccount` emitting normalized `emailAddress`, `active`, `lastSyncedAt`, and `syncInterval`).
    - `AccountsWriteService` (`services/account-write.service.ts`): Account deletion, activation/enable toggles, and sync settings updates.
    - `AccountService` (`services/account.service.ts`): Composite facade delegating to read, write, and OAuth services ($\le 250$ lines).
  - Database layer (`database/`): `AccountModel` (`account.model.ts`), `SyncJobModel` (`sync-job.model.ts`), `AccountRepository` (`account.repository.ts`), `SyncJobRepository` (`sync-job.repository.ts`)
  - Connect/callback OAuth for Gmail/Outlook
  - Sync one/all accounts
  - Account list/details/delete
  - Strips sensitive OAuth tokens (`accessToken`, `refreshToken`) on public account responses, returning normalized `SanitizedAccountAttributes` (`emailAddress`, `active`, `lastSyncedAt`, `syncInterval`)
  - Enforces caller `userId` verification on `deleteAccount`, `syncAccount`, and `enableAccount`
  - Account-level sync settings update endpoint for `syncEnabled`, `syncInterval`, and related scheduler refresh
  - Provider callback token exchange, profile fetch, and sync execution route through `EmailProviderFactory`
  - Sync requests enqueue background jobs and persist sync-job tracking records
  - Account activation, deactivation, creation, and deletion synchronize repeatable background sync schedules
  - Dedicated types in `types/account.types.ts`: `OAuthConnectResponse`, `OAuthCallbackParams`, `SyncAccountsResponse`, `SyncAccountJobResponse`
- AI (`Backend/src/modules/ai/*`)
  - Categorized architecture with barrel exports (`index.ts`): `constants/`, `controllers/`, `database/`, `routes/`, `schema/`, `services/`, `types/`
  - Database layer (`database/`): `AiJob` Mongoose model (`ai-job.model.ts`) with compound `(userId, operationType, startedAt)` and `(status, startedAt)` indexes, and pure `AiJobRepository` (`ai-job.repository.ts`) without `try/catch` for background and on-demand AI telemetry persistence
  - Controller layer (`controllers/ai.controller.ts`): endpoints for retrieving thread summaries (`getThreadSummary`) and generating suggested replies (`getSuggestedReplies`) with caller `userId` multi-tenant validation
  - Service layer (`services/ai.service.ts`): orchestrates on-demand thread summarization and suggested reply generation via `AiProviderFactory`, records `ON_DEMAND_SUMMARY` and `ON_DEMAND_SUGGESTIONS` `AiJob` telemetry non-blockingly (`recordOnDemandAiJob`, `recordFailedOnDemandAiJob`), verifies caller email ownership, sanitizes thread bodies, and throws typed domain errors (`NotFoundError`, `ForbiddenError`, `AiProcessingError`)
  - Validation schema (`schema/ai.schema.ts`): Zod schemas for email ID route parameters (`emailIdParamSchema`)
  - Route definitions (`routes/ai.routes.ts`): mounted at `/api/ai` (`GET /summary/:emailId`, `GET /suggestions/:emailId`)
  - Dedicated types (`types/ai.types.ts`): `EmailIdParam`, `AiJobInput`, `OnDemandAiTelemetryContext`, `OnDemandAiTelemetryParams`, `SuggestedRepliesTelemetryBundle`
  - Centralized constants (`constants/ai.constants.ts`): `AI_ROUTES`
  - Unit tests (`__tests__/ai-job-tracking.test.ts`): verifies Gemini `usageMetadata` extraction and `AiJobRepository` persistence
- Analytics (`Backend/src/modules/analytics/*`)
  - Categorized architecture with barrel exports: `constants/`, `controllers/`, `database/`, `routes/`, `schema/`, `services/`, `types/`, `utils/`
  - Database layer (`Backend/src/modules/analytics/database/*`):
    - `analytics.repository.ts`: Pure database query repository with MongoDB aggregation pipelines for overview metrics, volume trends, top senders, thread response turnaround times, account breakdown, and single-snapshot `upsertDailyAccountMetrics`
    - `analytics.queries.ts`: Specialized aggregation pipeline builders for time series and sender distributions
  - Modularized utility layer (`Backend/src/modules/analytics/utils/*`) with barrel export (`utils/index.ts`):
    - `analytics-formatters.ts`: Date bucketing, contiguous timeline backfilling, title formatting, and regex name/email extraction
    - `analytics-calculators.ts`: Statistical turnaround math, distribution aggregations, and SLA metric calculations
    - `analytics-common.utils.ts`: Common statistical and percentile calculation helpers
  - Service layer (`services/analytics.service.ts`) orchestrating account authorization, concurrent queries, period percentage changes, and metrics snapshot refresh; throws `ForbiddenError` when requested accounts are unauthorized or inactive
  - HTTP controller and route handlers (`controllers/analytics.controller.ts`, `routes/analytics.routes.ts`, `schema/analytics.schema.ts`) mounted under `/api/analytics`
  - Internal type definitions and centralized constants (`types/analytics.types.ts`, `types/index.ts`, `constants/analytics.constants.ts`)
- Attachments (`Backend/src/modules/attachments/*`)
  - Categorized architecture with barrel exports: `controllers/`, `database/`, `routes/`, `schema/`, `services/`, `types/`
  - Attachment staging file upload (`POST /api/attachments/upload`) to Cloudflare R2 object storage with caller account ownership verification
  - Staged attachment deletion endpoint (`DELETE /api/attachments/:attachmentId`) with user ownership verification throwing `ForbiddenError` on unauthorized deletions
  - Staged metadata tracking with 24-hour TTL expiration index in `database/attachment.model.ts` and `database/attachment.repository.ts`
- Emails (`Backend/src/modules/emails/*`)
  - Categorized architecture with barrel exports: `constants/`, `controllers/`, `database/`, `routes/`, `schema/`, `services/`, `types/`
  - Decomposed controller layer (`Backend/src/modules/emails/controllers/*`) with barrel export (`controllers/index.ts`):
    - `email-query.controller.ts`: Pure read endpoints (`getEmails`, `getEmail`, `getFilters`, `searchOtherContacts`, `getThread`, `downloadAttachment` with RFC 5987 UTF-8 `filename*` + CORS header exposure in `app.ts`) with caller `userId` authorization enforcement
    - `email-mutation.controller.ts`: Pure mutation endpoints (`composeEmail`, `deleteEmail`, `archiveEmails`, `starEmails`, `unreadEmails`, `moveEmails`)
  - Categorized database layer (`Backend/src/modules/emails/database/*`):
    - `email.model.ts`: Mongoose schema and document models with deduplicated compound indexes
    - `email.queries.ts`: Typed database query filter builders
    - `email.repository.ts`: Pure database persistence and aggregation queries
  - Decomposed service layer (`Backend/src/modules/emails/services/*`):
    - `email-query.service.ts`: Query operations enforcing active-account scoping (`resolveTargetAccountIds` & `getAccountEmails`), mailbox lists (`getAllEmails`, `getEmails`), filter aggregation (`getFilters`), contact search (`searchOtherContacts`), and regex search (`searchEmails`)
    - `email-thread.service.ts`: Thread conversation loading (`getThread`) and individual message retrieval (`getEmail`) with projected `userId` multi-tenant validation
    - `email-attachment.service.ts`: Binary attachment streaming (`downloadAttachmentStream`) and buffer retrieval (`downloadAttachment`)
    - `email-write.service.ts`: Write operations, email composition (`composeEmail`, `composeEmailWithAttachments`), staged attachment tenancy validation (`stagedAttachment.userId === userId && stagedAttachment.accountId === accountId`), parallelized multi-account folder migration (`moveEmails`), DRY multi-account batch operations via `executePerAccountProviderAction` (`deleteEmail`, `archiveEmails`, `starEmails`, `unreadEmails`), and staged attachment lifecycle cleanup
    - `email.service.ts`: Lightweight backward-compatible facade delegating read and write calls to underlying services (`EmailQueryService`, `EmailThreadService`, `EmailAttachmentService`, `EmailWriteService`), preserving 100% of method signatures for `DraftService`
  - Unified list, per-account list, email details
  - Thread details endpoint for conversation view by email ID
  - Attachment download endpoint (`GET /api/emails/attachment/:emailId/:attachmentId`) streams binary data directly from upstream providers (`getAttachmentStream`) into Express response with zero heap buffering
  - Search, delete, archive, star, unread, and move to folder
  - Resolves canonical MongoDB `_id` to `providerMessageId` via `EmailRepository.getEmailsByIds` before dispatching batch provider actions (`deleteEmail`, `archiveEmails`, `starEmails`, `unreadEmails`, `moveEmails`)
  - Resolves folder MongoDB `_id` arrays to `providerFolderId` before querying database or dispatching `moveEmails`
  - Parallelized multi-account email moves and batch actions: `moveEmails` and `executePerAccountProviderAction` execute account dispatches concurrently via `Promise.allSettled`, updating MongoDB email records exclusively for successful accounts while isolating partial failures
  - Enforces caller ownership validation over target emails before executing folder move operations
  - Enforces caller `userId` and account matching validation over staged attachments in `composeEmailWithAttachments`, throwing `ForbiddenError` on unauthorized access
  - Accurate search pagination using `EmailRepository.countDocuments`
  - Compose/send mail through Gmail (MIME Base64URL generator) and Outlook (direct <=3MB / chunked >3MB upload session) providers with staged attachments support and sender account ownership verification
  - Search recipient suggestions across connected provider contacts
  - Supports account/date/folder-based filtering
  - Mailbox list responses support thread-grouped conversation summaries with per-thread counts
  - Email persistence includes attachment metadata for detail, thread, and list rendering
  - Uses provider APIs + DB projection/sorting
  - Provider-specific email details and mail actions dispatch through shared provider strategy instances
  - Dedicated types in `types/email.types.ts`: `ThreadSummaryItem`, `GroupedEmailThreadItem`
- Drafts (`Backend/src/modules/drafts/*`)
  - Categorized architecture with barrel exports: `controllers/`, `database/`, `routes/`, `schema/`, `services/`, `types/`
  - Local draft persistence schema (`database/draft.model.ts`) with compound indexes on `{ userId: 1, lastSavedAt: -1 }` and `{ userId: 1, accountId: 1 }`
  - Data repository (`database/draft.repository.ts`) with strictly scoped mutations (`_id: draftId, userId`) preventing cross-tenant draft modification
  - Service layer (`services/draft.service.ts`) for draft saving (`saveDraft`), retrieval (`getUserDrafts`), deletion (`deleteDraft`), HTML plain-text normalization (`htmlToText`), and provider email dispatch (`sendDraft` forwarding `cc`, `bcc`, `inReplyTo`, and `attachmentIds`) with caller authorization enforcement throwing `ForbiddenError`
  - HTTP controller and route handlers (`controllers/draft.controller.ts`, `routes/draft.routes.ts`, `schema/draft.schema.ts` including `draftAttachmentSchema`) mounted under `/api/drafts`
- Folders (`Backend/src/modules/folders/*`)
  - Categorized architecture with barrel exports: `constants/`, `controllers/`, `database/`, `routes/`, `schema/`, `services/`, `types/`
  - Folder sync from providers
  - Folder list/details
  - Folder create/update/delete
  - Enforces caller `userId` verification on `syncFolders`, `getFolder`, `getAccountFolders`, and `createFolder`, throwing `ForbiddenError` on cross-tenant attempts
  - Resolves canonical MongoDB `_id` to `providerFolderId` before delegating to provider adapters in `updateFolder` and `deleteFolder`
  - Synchronizes MongoDB folder documents via `FolderRepository.updateFolder` and `FolderRepository.deleteFolder`
  - Enforces caller ownership verification over folders in `updateFolder` and `deleteFolder` throwing `ForbiddenError` on cross-tenant attempts
  - Folder sync and CRUD dispatch through shared provider strategy instances
- Users (`Backend/src/modules/user/*`)
  - Categorized architecture with barrel exports: `constants/`, `controllers/`, `database/`, `routes/`, `schema/`, `services/`, `types/`
  - Validation schemas (`schema/user.schema.ts`): `updateUserSchema` (supporting `nickname`, `picture`, `email_verified`, `sub`, and `user_metadata`), `userMetadataSchema`, `changePasswordSchema`, `userAiFeatureSettingsSchema`, `updateUserAiSettingsSchema`, and `deleteUserAccountSchema` (`confirmationText` `'DELETE'`)
  - Session-scoped user/profile fetch/update
  - Change password via Auth0 Management API
  - User sync settings fetch/update endpoints for global account background-sync preferences
  - User AI settings fetch/update endpoints (`GET /users/settings/ai`, `PATCH /users/settings/ai`) for global AI engine toggle, granular feature flags, per-account exclusions, and consent timestamps
  - GDPR complete user account wipe endpoint (`DELETE /users/me` guarded by `authRateLimiter`): `UserService.deleteUserCompletely` cascades across `AccountsWriteService.deleteAccount` (revoking OAuth + deleting emails/folders/drafts/sync & AI jobs/metrics/R2 objects), orphan user drafts/AI jobs, `UserSettingsRepository.deleteUserSettings`, `UserRepository.deleteUser`, and best-effort `Auth0Service.deleteUser`
  - Unit tests (`__tests__/user-ai-settings.test.ts`, `__tests__/user-gdpr-deletion.test.ts`): coverage for AI preference updates and GDPR confirmation + cascade wipe
  - Database layer (`database/`): `UserRepository.deleteUser`, `UserSettingsRepository.getAiSettings`, `updateAiSettings`, `removeAccountFromAiExclusions`, and `deleteUserSettings` with zero `try/catch`
  - Service layer (`services/user.service.ts`): structured module logging via `LOGGER_MODULE.USER_SERVICE` and typed domain errors (`BadRequestError`, `NotFoundError`)
- Feedback (`Backend/src/modules/feedback/*`)
  - Categorized architecture with barrel exports: `constants/`, `controllers/`, `database/`, `routes/`, `schemas/`, `services/`, `types/`
  - Persistent MongoDB `Feedback` schema (`database/feedback.model.ts`) with nested `FeedbackDiagnosticsSchema` (`_id: false`) and pure `FeedbackRepository` (`database/feedback.repository.ts`, zero `try/catch`)
  - Service layer (`services/feedback.service.ts`) persisting user reports first before best-effort HTML-escaped notification email dispatch (`constants/feedback.constants.ts` using `escapeHtml` via `MailerFactory.getMailer()`)
  - Zod-validated `createFeedbackSchema` (`schemas/feedback.schema.ts`), `FeedbackController.submitFeedback`, and authenticated `POST /api/feedback` route protected by `feedbackRateLimiter` (`5 / 15m`), plus unit test suite (`__tests__/feedback.service.test.ts`)

### Integrations

- Cloud Storage (`Backend/src/integrations/storage/cloud-storage.service.ts`)
  - AWS S3 SDK wrapper targeting Cloudflare R2 object storage bucket (`mailsense-attachments-staging`) for attachment staging
- Email provider abstraction (`Backend/src/integrations/email/*`)
  - `email.provider.ts`: shared provider contract for OAuth, token refresh, `revokeAccess`, sync, email actions, compose, contact search, folder CRUD, and move/relabel operations
  - `email.provider.factory.ts`: provider selector and singleton cache for Gmail and Outlook adapters
  - `email.provider.types.ts`: shared auth/profile/send-result types used by provider implementations
  - `index.ts`: unified barrel export accessible via `@integrations/email`
  - `__tests__/provider.factory.test.ts`: factory coverage for provider selection and singleton behavior
- Gmail (`Backend/src/integrations/gmail/*`)
  - Modular domain client architecture (`Backend/src/integrations/gmail/clients/*`) with unified static facade (`clients/index.ts`):
    - `GmailAuthClient`: OAuth token exchange, refresh, and best-effort upstream token revocation (`revokeToken` via `OAUTH_REVOKE_URI.GMAIL`)
    - `GmailMessageClient`: history and message fetching, batch modification (`users.messages.batchModify`), send (RFC 2822 Base64URL)
    - `GmailLabelClient`: label CRUD and sync
    - `GmailContactClient`: search Google other contacts
  - Modular service layer architecture (`Backend/src/integrations/gmail/services/*`) with unified facade (`services/index.ts`):
    - `GmailAuthService`: OAuth authentication, access token retrieval, and user profile queries
    - `GmailMessageReadService`: message retrieval and delta sync history tracking
    - `GmailMessageWriteService`: message sending, batch modifications, archiving, trashing, and starring
    - `GmailAttachmentService`: attachment buffers and binary stream downloads
    - `GmailLabelService`: label synchronization, creation, renaming, and deletion
  - Modularized utility layer (`Backend/src/integrations/gmail/utils/*`) with unified barrel export (`utils/index.ts`):
    - `gmail-mime.utils.ts`: RFC 2822 MIME message construction and Base64URL encoding
    - `gmail-header.utils.ts`: header parsing, recipient extraction, and message metadata normalization
  - `gmail.provider.ts`: adapts Gmail service capabilities to the shared provider contract, including token refresh via stored refresh token
- Outlook (`Backend/src/integrations/outlook/*`)
  - Modular domain client architecture (`Backend/src/integrations/outlook/clients/*`) with unified static facade (`clients/index.ts`):
    - `OutlookAuthClient`: OAuth token exchange and refresh
    - `OutlookMailReadClient`: message details, delta sync, and message listing
    - `OutlookMailWriteClient`: send direct, draft creation/sending, chunked upload sessions, message deletion, archiving, flagging, and unreading
    - `OutlookFolderClient`: folder CRUD and sync
    - `OutlookAttachmentClient`: attachment metadata and binary streaming
    - `OutlookContactClient`: search Microsoft Graph people
  - Modular service layer architecture (`Backend/src/integrations/outlook/services/*`) with unified composite facade (`services/index.ts`):
    - `OutlookSyncService`: Delta synchronization, message change extraction, and sync cursor state management
    - `OutlookMailReadService`: Message details, message listing, attachment buffers, and attachment binary streaming
    - `OutlookMailWriteService`: Message composition, large attachment chunked upload sessions, message deletion, archiving, flagging, and unreading
    - `OutlookFolderService`: Folder listing, synchronization, creation, renaming, and deletion
  - `outlook.provider.ts`: adapts Outlook service capabilities to the shared provider contract, including access-token refresh
- Auth0 (`Backend/src/integrations/auth0/*`)
  - Management API token + user/profile/password operations
  - `auth0.client.ts`: `Auth0Api` handling Management API token acquisition, user details retrieval/updating, and password changes, wrapped in structured `AxiosApiError` error handling
  - `auth0.utils.ts`: `buildAuth0UpdatePayload` to sanitize and strip undefined values before dispatching to Auth0 Management API
  - `auth0.types.ts`: typed contracts including `Auth0UpdateUserPayload`, `Auth0UserDetailsResponse`, `Auth0AccessTokenResponse`, and `Auth0UserChangePassword`
- AI Provider Strategy (`Backend/src/integrations/ai/*`)
  - `ai.provider.ts`: `IAiProvider` interface defining core AI contracts (`classifyAndScoreEmail`, `summarizeEmailThread`, `generateSuggestedReplies`)
  - `ai.provider.types.ts`: typed provider configuration contracts (`GeminiProviderConfig`, `SanitizedEmailContent`, `GeminiStructuredGenerationResult<T>`)
  - `ai.provider.factory.ts`: singleton strategy provider selector and cache (`AiProviderFactory`), defaulting to Gemini or test-mode Noop
  - `providers/gemini.provider.ts`: Google Gemini provider adapter utilizing `@google/genai` with `gemini-3.6-flash`, structured JSON response schema enforcement, `extractTokenUsage(response.usageMetadata)` token spend parsing, 30s `AbortController` timeout, content sanitization, and `RateLimitError` detection
  - `providers/noop.provider.ts`: deterministic mock AI provider emitting synthetic `tokenUsage` and `modelName` telemetry for offline development and CI test environments
  - `utils/gemini.utils.ts`: JSON schemas for classification, summarization, and suggested replies
  - `index.ts`: unified barrel export accessible via `@integrations/ai`
  - `__tests__/`: comprehensive unit tests for `AiProviderFactory` and `GeminiAiProvider`
- Transactional Mailer Strategy (`Backend/src/integrations/mailer/*`)
  - `mailer.types.ts`: `ITransactionalMailer` contract, `MailerStrategyConfig`, and `ResendEmailRequestPayload`
  - `mailer.constants.ts`: centralized Resend endpoint (`RESEND_API_BASE_URL`, `RESEND_APIs`) and `MAILER_TIMEOUT_MS`
  - `mailer.factory.ts`: singleton strategy selector (`RESEND`, `SMTP`, `NOOP`) falling back safely to `NoopMailerProvider` in `test` or when credentials are absent
  - `providers/`: `ResendMailerProvider` (REST over shared `apiRequest`), `SmtpMailerProvider` (`nodemailer` transport with timeout config), `NoopMailerProvider` (safe log-only mock)
  - `index.ts`: unified barrel export accessible via `@integrations/mailer`
  - `__tests__/mailer.factory.test.ts`: unit coverage for factory resolution, missing credential fallback, Resend payload formatting, and non-blocking error containment

### Data Models

- `Backend/src/modules/ai/database/ai-job.model.ts`
  - `AiJob` for background & on-demand AI execution status, duration, and token spend tracking
- `Backend/src/modules/observability/database/error-log.model.ts`
  - `ErrorLog` for deduplicated API, worker, and frontend crash persistence with 90-day TTL expiration index
- `Backend/src/modules/feedback/database/feedback.model.ts`
  - `Feedback` for authenticated bug reports, feature requests, client diagnostics (`traceId`, `pageUrl`, `appVersion`), triage status, and support email dispatch flag

- `Backend/src/modules/accounts/database/account.model.ts`
  - `Account`, `AccountMetrics` (with `unreadCount`, `sentCount`, `totalEmails`, `totalThreads`)
- `Backend/src/modules/accounts/database/sync-job.model.ts`
  - `SyncJob` for queued account-sync lifecycle tracking
- `Backend/src/modules/attachments/database/attachment.model.ts`
  - `StagedAttachment` with 24-hour TTL expiration index for Cloudflare R2 staging metadata
- `Backend/src/modules/emails/database/email.model.ts`
  - `Email` with compound indexes on `(accountId, providerMessageId)`, `(accountId, receivedAt)`, `(accountId, folders, receivedAt)`, `(accountId, isRead)`, `(accountId, from)`, `(accountId, threadId, receivedAt)`, `(accountId, aiCategory, receivedAt)`, and `(accountId, aiPriority, receivedAt)`
- `Backend/src/modules/drafts/database/draft.model.ts`
  - `Draft` with compound indexes on `(userId, lastSavedAt)` and `(userId, accountId)`
- `Backend/src/modules/folders/database/folder.model.ts`
  - `Folder` with provider folder identity + counts/role metadata
- `Backend/src/modules/user/database/user.model.ts`
  - `User` indexed by `auth0UserId`
  - `UserSettingsModel` for persisted account sync preferences and AI feature flags/privacy settings per user

### Shared Types / Utils

- `Backend/src/core/types/express.d.ts`: extends Express request typing for validated payloads and Auth0 JWT user context
- Backend module and integration contracts are sourced from `@mailsense/types` (`^1.9.0`) with normalized `string[]` recipients for `to`, `cc`, and `bcc`, normalized `SanitizedAccountAttributes`, `AiProcessingJobAttributes`, `ErrorLogAttributes`, `FeedbackAttributes`, and `DeleteUserAccountResponse`
- `Backend/src/shared/utils/index.ts`: barrel export for shared backend utilities
- `Backend/src/shared/utils/common.ts`: reusable date-range helpers (`getDateRange`) and shared HTML escaping (`escapeHtml`)
- `Backend/src/core/errors/AppError.ts`: base structured application error
- `Backend/src/core/errors/AxiosApiError.ts`: wraps provider/API failures into consistent app errors
- `Backend/src/core/types/*`: core type definitions with barrel export (`index.ts`):
  - `database.types.ts`: `DatabaseConnectionOptions` for MongoDB connection configuration including explicit `dbName` binding
  - `event.types.ts`: `PublishEventPayload` for event bus summary logging
  - `middleware.types.ts`: `SchemaMap` for Zod request validation
  - `common.types.ts`: `GetDataRangeResponse` for standardized date range filtering
- `Backend/src/integrations/storage/storage.types.ts`: `ObjectStream` for S3/R2 binary stream downloads
- `Backend/src/integrations/gmail/gmail.types.ts`: domain types including `GmailMessageIdParam`, `GmailAttachmentBufferResult`, and `GmailMimeMessageAttachment`
- `Backend/src/integrations/outlook/outlook.types.ts`: domain types including `OutlookMessageIdParam`, `OutlookDeltaMessagesResponse`, `OutlookMessageAttachmentResponse`, `SplitAttachmentsResponse`, and `OutlookAttachmentBufferResult`
- `Backend/src/modules/accounts/account.types.ts`: dedicated interfaces for `OAuthConnectResponse`, `OAuthCallbackParams`, `SyncAccountsResponse`, `SyncAccountJobResponse`, and Mongo projections
- `Backend/src/modules/analytics/analytics.types.ts`: dedicated interfaces for `EmailVolumeDataPointBase`, `AccountEmailMetricsBase`, and aggregation payloads
- `Backend/src/modules/emails/email.types.ts`: dedicated interfaces for `ThreadSummaryItem`, `GroupedEmailThreadItem`, `PaginationParams`, and mailbox action parameters
- Tooling: ESLint 9 Flat Config (`eslint.config.js`) with TypeScript-ESLint enforcing zero inline object types (with targeted exemptions for type definition files `*.types.ts` and `*.interface.ts`), line length, and complexity limits

### API Surface (mounted at `/api`)

- `GET /`
- Users:
  - `GET /users/`
  - `PUT /users/`
  - `GET /users/profile`
  - `PUT /users/profile`
  - `PATCH /users/change-password`
  - `GET /users/settings`
  - `PATCH /users/settings`
  - `GET /users/settings/ai`
  - `PATCH /users/settings/ai`
  - `DELETE /users/me`
- Accounts:
  - `GET /accounts/providers/list`
  - `GET /accounts/list/all`
  - `GET /accounts/:accountId`
  - `DELETE /accounts/:accountId`
  - `PATCH /accounts/settings/:accountId`
  - `GET /accounts/connect/:provider`
  - `GET /accounts/callback/:provider`
  - `GET /accounts/sync-all`
  - `GET /accounts/sync/:accountId`
- Attachments:
  - `POST /attachments/upload`
  - `DELETE /attachments/:attachmentId`
- Drafts:
  - `POST /drafts/save`
  - `GET /drafts/`
  - `GET /drafts/:draftId`
  - `DELETE /drafts/:draftId`
  - `POST /drafts/:draftId/send`
- Emails:
  - `POST /emails/list`
  - `GET /emails/filters`
  - `GET /emails/list/:accountId`
  - `GET /emails/details/:emailId`
  - `GET /emails/thread/:emailId`
  - `GET /emails/attachment/:emailId/:attachmentId`
  - `POST /emails/search`
  - `POST /emails/compose`
  - `POST /emails/searchOtherContacts`
  - `POST /emails/delete`
  - `POST /emails/archive`
  - `POST /emails/star`
  - `POST /emails/unread`
  - `POST /emails/move`
- Folders:
  - `GET /folders/sync/:accountId`
  - `POST /folders/`
  - `GET /folders/:folderId`
  - `PATCH /folders/:folderId`
  - `DELETE /folders/:folderId`
  - `POST /folders/list`
  - `GET /folders/list/:accountId`
- Analytics:
  - `GET /analytics/dashboard`
- AI:
  - `GET /ai/summary/:emailId`
  - `GET /ai/suggestions/:emailId`
- Observability:
  - `POST /observability/client-errors`
- Feedback:
  - `POST /feedback/`

## Frontend Index (`/Frontend`)

### Runtime Entry

- `Frontend/src/app/layout.tsx`: root layout + providers + conditional `<GoogleAnalytics />` (`@shared/analytics`) + centralized SEO metadata (`shared/constants/seo.ts`)
- `Frontend/src/app/global-error.tsx`: Next.js App Router root error boundary capturing fatal layout crashes to Sentry and `reportClientError`
- `Frontend/src/instrumentation-client.ts`: Next.js App Router client Sentry initialization (`release: '3.8.0'`), replacing deprecated `sentry.client.config.ts`
- `Frontend/src/shared/providers/index.tsx`: Centralized application providers wrapper (ErrorBoundary root wrapper, Auth0, custom AuthProvider, React Query, theme, global `<FeedbackModal />`, toaster)
- `Frontend/src/shared/analytics/*`: Privacy-first Google Analytics 4 loader (`GoogleAnalytics.tsx` with `GA_ID_PATTERN` validation, `hasMountedRef` initial-load deduplication, `anonymize_ip: true`, `allow_google_signals: false`, and SPA route pageview tracking) and zero-PII event helpers (`ga.utils.ts`: `trackGaEvent`, `trackGaPageView`) exposed via `@shared/analytics`
- `Frontend/src/shared/components/ErrorBoundary.tsx`: Functional React Error Boundary with `dispatchClientErrorReport` bridging unhandled errors/rejections to backend observability and anonymized `client_error_captured` GA4 events alongside user-friendly fallback UI (`ErrorFallback` with "Copy Trace ID" and "Report Issue" feedback triggers)
- `Frontend/src/middleware.ts`: route protection via Auth0 session (redirect unauthenticated visitors to `/get_started`, permitting `/login`, `/get_started`, `/auth`, `/privacy`, and `/terms`)
- `Frontend/src/shared/components/legal/LegalDocumentLayout.tsx`: reusable client/page layout component for public Privacy Policy and Terms of Service routes (`LegalPageLayoutProps`)
- `Frontend/src/app/(home)/layout.tsx`: authenticated shell with sidebar, breadcrumb, and global compose-email popup

### Observability & Monitoring (`Frontend/src/shared/monitoring/*`)

- `Frontend/src/shared/monitoring/index.ts`: barrel export for `frontendMonitoring` singleton and `sessionTracker`
- `Frontend/src/shared/monitoring/frontend-monitoring.interfaces.ts`: `IMonitoringProvider` strategy interface and frontend user context contracts
- `Frontend/src/shared/monitoring/providers/sentry-frontend.provider.ts`: Sentry browser SDK integration (`release: '3.8.0'`) with performance tracing, session replay, and privacy masking for rich-text editors and email bodies
- `Frontend/src/shared/monitoring/session.tracker.ts`: tracks client route changes, user actions, breadcrumbs, and API mutation failures

### App Router Pages

- `Frontend/src/app/robots.ts`: Next.js SEO crawler directives
- `Frontend/src/app/sitemap.ts`: Next.js XML sitemap
- `Frontend/src/app/opengraph-image.png`: social media sharing preview banner (1200x630)
- `Frontend/src/app/privacy/page.tsx`: publicly accessible Privacy Policy page (`PRIVACY_POLICY_SECTIONS`)
- `Frontend/src/app/terms/page.tsx`: publicly accessible Terms of Service page (`TERMS_OF_SERVICE_SECTIONS`)
- `Frontend/src/app/(home)/page.tsx`: redirects to `/inbox`
- `Frontend/src/app/(home)/inbox/page.tsx`: unified inbox page
- `Frontend/src/app/(home)/inbox/[account]/page.tsx`: account inbox page
- `Frontend/src/app/(home)/inbox/[account]/email/[email]/page.tsx`: email details page
- `Frontend/src/app/(home)/folders/page.tsx`: folders overview page
- `Frontend/src/app/(home)/folders/[folder]/page.tsx`: folder-specific email list page
- `Frontend/src/app/(home)/drafts/page.tsx`: drafts list page via `@features/drafts/pages`
- `Frontend/src/app/(home)/accounts/page.tsx`: account connect/manage page via `@features/accounts/pages`
- `Frontend/src/app/(home)/settings/[setting]/page.tsx`: settings page
- `Frontend/src/app/get_started/page.tsx`: auth entry page via `@features/auth/pages`

### Frontend Architecture

- `Frontend/src/features/*`: feature-owned UI, hooks, and data access
  - `features/accounts/*`: accounts page, provider grouping, account actions, account sync settings modal, account API layer, `AccountProviderIcon` component, and dedicated type definitions (`types/`: `accounts-api.types.ts`, `accounts-components.types.ts`, `accounts-hooks.types.ts`)
  - `features/analytics/*`: dashboard feature types (`types/index.ts`), API client wrapper (`analytics.api.ts`), React Query hook (`analytics.queries.ts`), composite state orchestration hook (`useDashboardPage.ts`), UI components (`DashboardHeader`, `OverviewKpiCards`, `EmailVolumeChart`, `AccountDistributionPieChart`, `ResponseTimeCard`, `TopSendersCard`, `AccountActivityGrid`, `DashboardSkeleton`), shared `EmptyState` rendering, and primary dashboard page view (`pages/index.tsx`)
  - `features/auth/*`: login page (`LoginCard` with `LEGAL_LABELS`, links to `/privacy` and `/terms`, and non-PII `login_initiated` GA4 tracking) and profile fetch query
  - `features/feedback/*`: in-app feedback & bug reporting feature (`FeedbackModal.tsx`, `FeedbackForm.tsx`, boundary `submitFeedbackRequest` API client in `feedback.api.ts`, React Query `useSubmitFeedbackMutation` in `feedback.mutations.ts`, `feedback.constants.ts`, `feedback.utils.ts`, and `feedback.types.ts`) launched from `NavUser`, `AboutFooter`, and `ErrorFallback` (prefilling `traceId`)
  - `features/compose-email/*`: compose popup modal and rich-text editing controls organized in standardized kebab-case directory (`Frontend/src/features/compose-email/`)
  - `features/emails/*`: email details page, thread view, portal attachment preview (`AttachmentPreview` with `Escape`/backdrop dismissal) & `Blob` lifecycle management, compose flow (`use-compose-email-header`, `SearchToEmailPopup`), rich-text editor, delete modal, email actions, toolbar (`EmailMenuBarOptions`), `FormatEmailFromString` component, decomposed action hooks (`use-email-actions/`), compose hooks (`use-compose-email/`), keyboard navigation engine (`use-email-keyboard-shortcuts/` with `KEY_ACTIONS` dictionary lookup including `/` search focus in `useEvaluateKeyPress`), move-to-folder dropdown (`use-move-to-folder-dropdown/` with extracted `useFolderFilterState`), keyboard shortcuts modal (`KeyboardShortcutsModal`), input guard utilities (`isInputElement`), attachment staging API/mutations (`attachment.api.ts`, `attachment.mutations.ts`), and email API mutations decomposed into specialized mutation files (`email-status.mutations.ts`, `email-folder.mutations.ts`, `email-write.mutations.ts`) with composite barrel re-export (`email.mutations.ts`) featuring React Query cache snapshotting and optimistic rollbacks; query layer (`email.queries.ts`) features resilient retry suppression on 403/404 client errors for `useGetThreadQuery`; AI API client (`ai.api.ts`) and lazy on-demand queries (`ai.queries.ts`) providing thread summaries (`useSummarizeThreadQuery`) and reply suggestions (`useSuggestedRepliesQuery`); AI UI components in `components/ai/` (`CategoryBadge`, `PriorityFlag`, `EmailAiSummaryCard`, `SuggestedRepliesBar`); `CATEGORY_STYLES` palette mapping in `@shared/constants/email.ts`; API client (`email.api.ts`) and attachment helpers (`utils/attachments.ts`) provide RFC 5987 filename parsing & binary blob streaming via `downloadAttachment`; dedicated type definitions in `email-api.types.ts`, `email-component.types.ts`, `email-hooks.types.ts` (reusing `AccountsHookState`), and `email-ui.types.ts` eliminate inline object types with unified barrel export in `types/index.ts`; strictly references canonical MongoDB `_id` (`email._id`) across all selection and detail views
  - `features/folders/*`: folders overview with connected-account `EmptyState` onboarding (`useFoldersPage`), folder email list (`useFolderEmailListPage` delegating actions to `useEmailActions` with keyboard shortcuts and modal), modular folder card components (`FolderCardHeader`, `FolderCardActions`, `FolderCard`), folder API layer with `syncAccountFolders` and strongly-typed `getFolderDetails`, dedicated mutation typing via `UpdateFolderMutationVariables` in `folders.types.ts` and `folders-components.types.ts`, folder action hooks, and explicitly named `FolderEmailListHeader.tsx` (eliminating anonymous `index.tsx`); strictly references canonical MongoDB `_id` (`folder._id`) across all UI operations
  - `features/inbox/*`: unified inbox with connected-account `EmptyState` onboarding, account inbox, shared inbox header (`EmailListHeader` with shortcuts button and single-click Priority quick filter), inbox filters (including AI Category and AI Priority dropdowns via `useInboxPageFilters`), inbox table (`EmailListTable` with integrated `CategoryBadge` and `PriorityFlag` across desktop table and mobile card views, `focusedIndex` active keyboard cursor styling `ring-2 ring-primary ring-inset` and auto-scroll), inbox API layer, clean modern inbox page hook (`use-inbox-page/index.ts`) coordinating decomposed sub-hooks (`useInboxPageData`, `useInboxPageFilters`) with zero ESLint suppression comments, menubar options under `use-inbox-email-menubar-options/` with sync-aware refresh behavior and keyboard shortcuts integration, and dedicated query/mutation and component types (`types/`: `inbox-components.types.ts`, `SearchEmailPayload`, `DeleteEmailPayload`); strictly uses `email._id` for selection state, checkboxes, trash actions, and DOM IDs, and `folder.id` for folder filter dropdowns
  - `features/settings/*`: settings page tabs (honoring route `setting` param via `value={activeTab}`), profile page/form, account sync settings page, AI & Privacy tab view (`pages/ai/index.tsx`), About & Privacy Overview view (`pages/about/index.tsx`) composed of modular `AboutHeader`, `AboutBody`, and `AboutFooter` components (`components/about/`), modular AI setting cards (`components/ai/`: `GlobalAiToggleCard`, `AiFeatureTogglesCard`, `PerAccountAiExclusionCard`), custom hook `useAiSettings`, React Query hooks (`useGetAiSettingsQuery`, `useUpdateAiSettingsMutation`, `useDeleteUserAccountMutation`), password modal, confirmed GDPR `AccountDeletionModal`, settings API layer (`settings.api.ts` including `deleteUserAccount`), and dedicated mutation and component types (`types/`: `settings-api.types.ts`, `settings-component.types.ts`, `ai-settings.types.ts`, `ChangePasswordPayload`)
- `Frontend/src/shared/components/EmptyState.tsx`: shared empty-state card used across Inbox, Drafts, Folders, and Analytics Dashboard with optional `showConnectAccountCTA` gating (`EmptyStateProps`)
- `Frontend/src/shared/api/*`: centralized Axios clients, isolated `reportClientError` client (`observability.api.ts`), API endpoint constants (`OBSERVABILITY_API_ENDPOINTS`, `ANALYTICS_QUERY_KEYS`, `DRAFT_QUERY_KEYS`), and error parsing (`errors.ts` extracting domain errors and HTTP 429 rate limit retry guidance)
- `Frontend/src/shared/monitoring/*`: client observability and action tracking
  - `frontend.manager.ts`: `FrontendMonitoringManager` singleton (`'3.8.0'`) and `trackUserAction` helper
  - `providers/sentry-frontend.provider.ts`: `SentryFrontendProvider` integrating `@sentry/nextjs` (`'3.8.0'`) for client error capture, user identity mapping (`setUser`), distributed `traceId` correlation, and typed breadcrumbs (Session Replay omitted to avoid paid tier costs)
  - `providers/console-frontend.provider.ts`: `ConsoleFrontendProvider` for structured local console logging
  - `session.tracker.ts`: in-memory rolling action ring buffer (FIFO 50 items) with strict privacy masking for rich-text editors, inputs, and email content
- `Frontend/src/shared/components/ErrorBoundary.tsx`: React Error Boundary dispatching crashes to backend `ErrorLog` (`dispatchClientErrorReport`) alongside user-friendly recovery UI and "Copy Trace ID" action
- `Frontend/next.config.ts`: wraps Next.js build with `withSentryConfig` and transpiles the shared `@mailsense/types` package
- `Frontend/pnpm-workspace.yaml`: pnpm build approval configuration (permits `@sentry/cli` builds)

### State and Data

- Zustand:
  - `Frontend/src/shared/store/auth.store.ts` auth session data (`user`, loading, authenticated flag)
  - `Frontend/src/shared/store/theme.store.ts` theme state
  - `Frontend/src/shared/store/composeEmailPopup.store.ts` compose popup open/close state
  - `Frontend/src/shared/store/feedback.store.ts` in-app feedback modal state (`isOpen`, `prefill`, `openFeedbackModal`, `closeFeedbackModal`)
  - `Frontend/src/shared/store/index.ts` barrel export for shared Zustand stores
- Shared hooks/types:
  - `Frontend/src/shared/hooks/index.ts` barrel export for shared hooks such as `useIsMobile`, `UseDebounceQuery`, and breadcrumb reset
  - `Frontend/src/shared/types/index.ts` barrel export for shared types:
    - `component.types.ts`: `PageHeaderProps` typed with `AccountProviders`, `LegalSectionItem`, `LegalPageLayoutProps`, `EmptyStateProps`, `AccountsHookState`
    - `constants.types.ts`: `VolumeChartSeries`, `DateRangeOption`, `SettingOption`
    - `pages.types.ts`: Next.js App Router async params and page props (`AccountsPageParams`, `EmailPageParams`, `FoldersPageParams`, `SettingsPageParams`, `RootLayoutProps`)
    - `store.types.ts`: `AuthState`, `ThemeState`, `BreadcrumbItem`, `BreadcrumbStore`, `ComposeEmailPopupStore`, `FeedbackModalPrefill`, `FeedbackModalStore`
    - `analytics.types.ts`: `GaEventName`, `GaEventParams`, `GtagFunction`, and global `Window.gtag` declaration
    - `sidebar.types.ts`: `NavSubItem`, `NavMainItem`, `SidebarUser`, `SidebarProject`, `SidebarTeam`, `SidebarData`, `NavMainProps`, `NavProjectsProps`, `NavTeamsProps`, `NavUserProps`
  - `Frontend/src/shared/types/filter.types.ts` filter model types and option structures
  - `Frontend/src/shared/types/settings.types.ts` shared profile/settings response types
- React Query:
  - query keys in `Frontend/src/shared/api/query-keys.ts`
  - includes `USER_SYNC_SETTINGS` for account background-sync preferences, `SETTINGS_QUERY_KEYS.USER_AI_SETTINGS` for AI preferences, `ANALYTICS_QUERY_KEYS` for dashboard query caching, and `AI_QUERY_KEYS` for on-demand summaries and suggestion caching
  - feature-level queries and mutations under `features/*/api/*.queries.ts`, `features/*/api/*.mutation.ts`, and `features/*/api/*.mutations.ts`
- Axios clients:
  - `Frontend/src/shared/api/client.ts`
  - `axiosClient` -> backend API base URL + Auth0 client-side bearer token injection + distributed tracing headers (`X-Trace-Id`, `X-User-Id`, `X-User-Email`, `X-User-Name`) and typed error interceptors
  - `auth0ApiClient` -> frontend `/auth/*` routes

### Backend API Endpoint Constants in Frontend

- Accounts: `Frontend/src/shared/api/endpoints.ts`
- AI: `Frontend/src/shared/api/endpoints.ts` (`AI_API_ENDPOINTS.SUMMARY`, `AI_API_ENDPOINTS.SUGGESTIONS`)
- Analytics: `Frontend/src/shared/api/endpoints.ts`
- Auth: `Frontend/src/shared/api/endpoints.ts`
- Emails: `Frontend/src/shared/api/endpoints.ts`
- Feedback: `Frontend/src/shared/api/endpoints.ts` (`FEEDBACK_API_ENDPOINTS.SUBMIT`)
- Folders: `Frontend/src/shared/api/endpoints.ts`
- Inbox search/list actions: `Frontend/src/shared/api/endpoints.ts`
- Settings: `Frontend/src/shared/api/endpoints.ts` (`SETTINGS_API_ENDPOINTS.USER_SETTINGS`, `SETTINGS_API_ENDPOINTS.USER_AI_SETTINGS`)

### Shared UI / Types

- `Frontend/src/shared/components/utils/FilterModal.tsx`: reusable filter modal component wrapped in `React.Fragment` key reconciliation, used in folders and inbox list views, including folder and unread filters for inbox
- `Frontend/src/features/emails/components/attachments/AttachmentPreview.tsx`: attachment preview modal using native `<img>` for blob and presigned image rendering
- `Frontend/src/shared/ui/badge.tsx`: reusable recipient chip/badge UI used in compose flow
- `Frontend/src/shared/types/sidebar.types.ts`: shared sidebar navigation item and project typing
- `Frontend/src/shared/constants/sidebar.constants.ts`: base sidebar navigation configuration
- `Frontend/src/shared/constants/dashboard.ts`: timeframe options, stale cache configuration, and volume chart color series
- `Frontend/src/shared/constants/email.ts`: email list pagination and date-range dropdown options backed by email entity enums
- `Frontend/src/shared/api/endpoints.ts`: centralized Auth0 route helpers and backend endpoint constants, including analytics, account sync-settings, user settings, and attachment download endpoints (`EMAILS_API_ENDPOINTS.ATTACHMENT`)
- `Frontend/src/shared/utils/cn.ts`: centralized Tailwind CSS class merging helper combining `clsx` and `tailwind-merge`
- `Frontend/src/shared/utils/index.ts`: centralized barrel export for shared utilities (`cn`, `crypto`, `emails`, `formatter`)
- `Frontend/src/shared/utils/emails.ts`: shared email display-formatting helpers such as recipient label formatting for thread headers
- `Frontend/src/features/emails/utils/attachments.ts`: frontend attachment download and preview helpers using centralized `EMAILS_API_ENDPOINTS.ATTACHMENT`
- `Frontend/src/features/emails/components/KeyboardShortcutsModal.tsx`: accessible dialog displaying grouped keyboard shortcuts categories using Radix primitives
- `Frontend/src/features/emails/components/DeleteModal.tsx`: accessible delete confirmation modal with window capture-phase `Enter` (confirm deletion) and `Escape` (cancel and close) bindings
- `Frontend/src/features/emails/hooks/use-email-keyboard-shortcuts/`: keyboard navigation engine (`j`/`k`, `Enter`, `s`, `u`, `e`, `Delete`, `c`, `/`, `?`) with input element typing guards (`isInputElement`) and decomposed keypress evaluator (`useEvaluateKeyPress`)

## End-to-End Flow Summary

1. User authenticates with Auth0 (frontend middleware + provider).
2. Frontend sends backend requests through `axiosClient` with bearer token header.
3. Account connect flow:
   - frontend requests `/accounts/connect/:provider`
   - redirects to provider OAuth
   - backend callback stores encrypted tokens and triggers sync
4. Connected Accounts page loads all linked accounts, including disabled ones, so users can review and re-enable them from account-management UI.
5. Inbox UI reads paginated email data and performs mutation actions (delete/archive/star/unread).
   - available filter options are fetched from `GET /emails/filters`
   - filters can include account, folder, date range, search text, and unread state
6. Folders UI reads paginated folder data, supports folder CRUD, and opens filtered email lists for a selected folder.
7. Compose popup lets the user select files (staged securely via `POST /api/attachments/upload` to Cloudflare R2 object storage with staged attachment chips rendered in UI), select a sender account, and dispatch composed emails with attachments through provider-specific adapters (RFC 2822 Base64URL MIME message for Gmail vs. direct/chunked upload session for Outlook).
8. Compose recipient search uses provider contacts/people APIs to suggest and add recipients as chips while typing.
9. Post-send cleanup executes asynchronously in the background to purge staged R2 object storage files and MongoDB `StagedAttachment` records.
10. Sidebar navigation builds connected account inbox entries dynamically from the fetched account list while preserving direct navigation to parent sections.
11. Background sync and mailbox views still limit operational flows to active accounts only.
12. Backend now includes queue infrastructure for future asynchronous account-sync execution, with Redis-backed job enqueue support and graceful queue shutdown handling.

## Important Notes

- Backend and frontend both now use barrel exports for shared types/utilities/hooks/stores to reduce deep relative imports.
- Backend architecture now separates core concerns into `core/*`, third-party provider integrations into `integrations/*`, and reusable helpers into `shared/utils/*`.
- Backend queue infrastructure now lives under `Backend/src/core/queue/*` and is configured for BullMQ with Upstash Redis connectivity.
- Frontend runtime API base URL and Auth0 route helpers are now centralized in `Frontend/src/shared/api/endpoints.ts`.
- Backend auth middleware now validates Auth0 JWTs for protected routes.
- Backend now uses structured app/provider error classes for cleaner API error responses.
- Outlook backend sync and inbox mutations are implemented; frontend release availability may still be controlled by product rollout.
- Protected backend APIs now resolve user context from the signed-in session instead of client-supplied user IDs.
- Newly connected accounts are persisted as active, so they appear immediately in active-account-driven flows after OAuth completion.
- Connected Accounts now intentionally includes disabled accounts for management/re-enable workflows, while sync and inbox flows remain active-account-only.
- Shared sidebar/navigation structure is now defined in centralized constants and types instead of inline component-local data.
- Frontend account/auth/email/inbox/folders/settings code is fully consolidated into `features/*` and `shared/*` (with deprecated `modules/*` and `entities/*` directories removed entirely).
- Release changelog is maintained in `CHANGELOG.md` and should stay user-facing (avoid internal refactor/tooling-only notes).
- Centralized `FilterModal` component is introduced under `@shared/components/utils` to unify the filter logic/UI for both inbox lists and folders overview.
- Full-stack observability and error reliability infrastructure is established (Phase 3 of development roadmap), featuring custom domain error hierarchy, distributed tracing (`X-Trace-Id`) via AsyncLocalStorage and Axios interceptors, module-scoped Pino loggers (`createLogger`) with non-blocking APM bridging, pluggable monitoring manager with Sentry Native Structured Logging, Koyeb health probes (`/health`, `/health/ready`), and frontend Error Boundary with user-friendly recovery UI.
- Strict database ID isolation: Frontend exclusively passes MongoDB `_id` for both emails (`email._id`) and folders (`folder._id`), while Backend repositories and services resolve external third-party IDs (`providerMessageId`, `providerFolderId`) before delegating to Gmail and Outlook provider adapters, guaranteeing zero ID mismatch regressions and clean separation of concerns.
- Keyboard navigation and deletion parity: Mailbox rows support full keyboard shortcut navigation (`j`/`k`, `Enter`, `s`, `u`, `e`, `Delete`, `c`, `/`, `?`) with automatic focus cursor indication. Both mouse trash clicks and `Delete`/`Backspace` shortcuts trigger `<DeleteModal />` requiring confirmation (`Enter` confirms deletion, `Escape` cancels), with all email actions (`s`, `u`, `e`, delete) updating local UI state optimistically and displaying confirmation toasts.
- ErrorBoundary isolation & bulk operation resilience: Top-level `ErrorBoundary` isolates unhandled promise rejections to monitoring and avoids crashing to the full-screen error fallback on API/500 failures. Bulk email operations (`star`, `unread`, `archive`, `delete`, `move`) use React Query `.mutate()` with `onError` handling, displaying polite sonner toasts advising the user to retry in some time and refetching mailbox data to keep server state in sync.
- Multi-Tenant Staging Isolation & Security Guardrails: Enforces caller `userId` and account matching verification across staged attachment composition (`composeEmailWithAttachments`) and staged attachment deletions, preventing cross-tenant IDOR access.
- Modular Integration Domain Clients: Gmail and Outlook integration clients are decomposed into specialized sub-clients (`AuthClient`, `MessageClient`, `LabelClient`/`FolderClient`, `ContactClient`) behind static facades, reducing file bloat while maintaining seamless caller contracts.
- DRY Multi-Account Batch Processing: `EmailWriteService.executePerAccountProviderAction` consolidates multi-account batch mutations (`star`, `unread`, `archive`, `delete`) with `Promise.allSettled` resilience and isolated database updates.
- Frontend Hook Architecture & Subdirectory Modularization: Decomposed monolithic custom hooks into modular subdirectories (`use-compose-email`, `use-email-actions`, `use-email-keyboard-shortcuts`, `use-move-to-folder-dropdown`, `use-inbox-page`, `use-inbox-email-menubar-options`) adhering strictly to function size ($\le 50$ lines) and custom hook size ($\le 120$ lines) standards, with composite facades preserving existing caller contracts.
- Frontend Mutation Modularization: Split monolithic `email.mutations.ts` into single-responsibility mutation modules (`email-status.mutations.ts`, `email-folder.mutations.ts`, `email-write.mutations.ts`) with unified re-export facade.
- Backend Categorized Subdirectory Architecture: All 7 backend feature modules (`accounts/`, `analytics/`, `attachments/`, `drafts/`, `emails/`, `folders/`, `user/`) are standardized into categorized subdirectories (`constants/`, `controllers/`, `database/`, `routes/`, `schema/`, `services/`, `types/`) with clean barrel exports (`index.ts`).
- Debug Endpoint Decommissioning: Unmounted `/api/utils` router and deleted `Backend/src/modules/utils/` to ensure zero exposure of OAuth tokens and decryption routines.
- Universal Kebab-Case Directory Architecture: Frontend features strictly use kebab-case directories (`features/compose-email/`), and component folders avoid anonymous `index.tsx` files.
- Zero Inline Types & Zero-Warning ESLint Compliance: Source code enforces typed, named interfaces from dedicated types files (`@mailsense/types` and local `*.types.ts`), achieving 0 errors and 0 warnings with strict ESLint 9 Flat Config rules.
