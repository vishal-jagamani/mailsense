# Public Launch Readiness - Phase 6 Implementation Details

> **Feature:** 12. public-launch-readiness · **Phase:** 6 (Full Page-by-Page & Backend E2E Validation, Live GA4 Verification, Error Log Zeroing & `v3.8.0` Launch)
> **Status:** COMPLETED (v3.8.0 Released)
> **Created:** 2026-11-27 · **Last Updated:** 2026-12-19

---

## 1. Goal Description & Scope

Now that Google Analytics 4 (`GA4`), Helmet CSP allowlists, and the in-app Feedback Module are **completed and verified in Phase 5**, Phase 6 provides the complete, systematic pre-launch QA playbook to validate **every Frontend page, interaction, and modal** and **every Backend API, background worker, AI pipeline, observability path, and database invariant** without regressions before cutting `Backend v3.8.0`, `Frontend v3.8.0`, and `@mailsense/types v1.9.0`:

1. **Completed Prerequisites from Phase 5 (Already Implemented & Verified):**
   - `Backend/src/core/security/helmet.config.ts` CSP allows `*.googletagmanager.com`, `*.google-analytics.com`, `*.analytics.google.com`, and `*.sentry.io`.
   - `Frontend/src/shared/analytics/{ga.utils.ts,GoogleAnalytics.tsx,index.ts}`, `shared/types/analytics.types.ts`, and `<GoogleAnalytics />` in `Frontend/src/app/layout.tsx` implement conditional IP-anonymized GA4 tracking (`GA_ID_PATTERN` validation, `hasMountedRef` initial-load deduplication) and zero-PII events (`login_initiated`, `account_connected`, `ai_feature_used`, `feedback_submitted`, `client_error_captured`).
   - `POST /api/feedback` + `FeedbackModal` (`Frontend/src/features/feedback/*`) + `NavUser` / `AboutFooter` / `ErrorFallback` triggers are implemented and verified.
2. **Frontend Page-by-Page End-to-End Verification:**
   - Walk through all public routes, SEO assets, authenticated views (`/`, `/inbox`, `/inbox/[account]`, `/inbox/[account]/email/[email]`, `/drafts`, `/folders`, `/folders/[folder]`, `/accounts`, `/settings/[setting]`), global overlays, empty states, responsive layouts, error boundaries, and live GA4 event payloads.
3. **Backend Feature-by-Feature Verification:**
   - Verify Auth & Security guardrails, IDOR protection, rate limiters, Health Probes, OAuth connect/refresh/revoke, BullMQ Workers (`SyncWorker`, `TokenRefreshWorker`, `AIProcessingWorker`), EventBus handlers, AI pipeline & `AiJob` token telemetry, Email/Draft/Folder/Attachment/Analytics services, Observability/Alerting + Feedback persistence, GDPR cascade deletion, and error-log zeroing (`errorlogs` unresolved = 0).
4. **Release Cut (`v3.8.0` / `@mailsense/types v1.9.0`) & Launch Readiness:**
   - Bump versions across `Backend/package.json`, `Frontend/package.json`, and `@mailsense/types`, promote `## [Unreleased]` $\to$ `## [3.8.0]` across changelogs, sync `features-list.md` / `README.md`, and run final build/lint/test gates.

---

## 2. User Review Required & Architectural Notes

> [!IMPORTANT]
> **Pre-Launch Quality, Privacy & Zero-Error Guardrails**
>
> - **Zero PII in GA4 Telemetry:** Inspect DevTools Network requests to `google-analytics.com/g/collect` and verify payloads contain **no** user emails, subject lines, message previews, or OAuth tokens—only allowed fields in `GaEventParams` (`{ category, provider, feature, method, page_path }`).
> - **Error Log Zeroing Rule:** Every exception persisted in MongoDB `errorlogs` or Sentry during the QA pass MUST be investigated and resolved (or proved as benign non-persisted `4xx` operational input) until `db.errorlogs.countDocuments({ resolved: false }) === 0`.
> - **Build-Time Frontend Env Parity:** Before building `Frontend` for staging/production, ensure `NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX` and `NEXT_PUBLIC_APP_VERSION=3.8.0` are configured at build time (`Next.js` inlines `NEXT_PUBLIC_*` during `next build`).

---

## 3. Component Overview & Release Artifacts

| Component            | Target File                                                                                      |    Action    | Purpose                                                          |
| :------------------- | :----------------------------------------------------------------------------------------------- | :----------: | :--------------------------------------------------------------- |
| **Shared Contracts** | `mailsense-types/{package.json,CHANGELOG.md}`                                                    | **[MODIFY]** | Release `@mailsense/types v1.9.0`                                |
| **Backend Release**  | `Backend/{package.json,CHANGELOG.md}`                                                            | **[MODIFY]** | Bump version to `3.8.0` and stamp `## [3.8.0]` release notes     |
| **Frontend Release** | `Frontend/{package.json,CHANGELOG.md}`                                                           | **[MODIFY]** | Bump version to `3.8.0` and stamp `## [3.8.0]` release notes     |
| **Root Docs & Plan** | `CHANGELOG.md`, `CODEBASE_INDEX.md`, `README.md`, `.agents/rules/features-list.md`, roadmap/plan | **[MODIFY]** | Stamp `## [3.8.0]`, mark completed launch features & plan status |
| **QA Execution Log** | `.agents/implementations/12. public-launch-readiness/phase-6-e2e-test-cases.md`                  |  **[NEW]**   | Interactive screen-wise & API-wise Pass/Fail E2E test tracker    |

---

## 4. Frontend Page-by-Page End-to-End Verification Checklist

> [!TIP]
> Execute and mark `[x] Pass` / `[x] Fail` step-by-step in the dedicated tracker: **[phase-6-e2e-test-cases.md](file:///Users/vishaljagamani/Projects/Projects/mailsense/.agents/implementations/12.%20public-launch-readiness/phase-6-e2e-test-cases.md)** (`TC-UNAUTH-*`, `TC-AUTH-*`, `TC-LEGAL-*`, `TC-SEO-*`, `TC-ERR-*`, `TC-SHELL-*`, `TC-COMP-*`, `TC-FB-*`, `TC-GA4-*`, `TC-DASH-*`, `TC-ACC-*`, `TC-INB-*`, `TC-DET-*`, `TC-DRF-*`, `TC-FLD-*`, `TC-SET-*`).

Execute in a clean staging/local production build (`pnpm build && pnpm start`) across both **Desktop (`1440px`)** and **Mobile (`375px`)** viewports, checking Chrome DevTools Console (0 uncaught errors/warnings) and Network tab on every step.

### 4.1 Public Routes, SEO & Auth Entry (Unauthenticated Incognito Session)

1. **`/` Root Redirect & Auth Guard (`Frontend/src/middleware.ts`)**
   - [ ] Visit `/` while logged out $\to$ verify clean redirect to `/get_started` with no flash of protected sidebar chrome.
   - [ ] Visit `/inbox`, `/drafts`, `/folders`, `/accounts`, `/settings` while logged out $\to$ verify middleware redirects cleanly to `/get_started`.
2. **`/get_started` Landing & Auth0 Sign-In (`LoginCard.tsx`)**
   - [ ] Verify card renders cleanly without horizontal overflow at `375px` and `1440px`, with legal disclaimer (`LEGAL_LABELS`) and working links to `/privacy` and `/terms`.
   - [ ] Open DevTools Network (filter `collect?v=2`), click **Login**, verify GA4 emits `login_initiated` (`{ method: 'auth0' }`) with zero email PII before Auth0 redirect.
   - [ ] Complete Auth0 Sign-Up / Sign-In and verify callback lands smoothly in authenticated workspace.
3. **`/privacy` & `/terms` Legal Pages (`LegalDocumentLayout.tsx`)**
   - [ ] Verify `/privacy` and `/terms` return HTTP `200` both **logged out** and **logged in** without Auth0 redirect.
   - [ ] Confirm sections render cleanly in Dark and Light themes (Google API Limited Use Policy, Microsoft permissions, AES-256-GCM encryption, AI data minimization, Privacy/GA4 notice, Back/Navigation links).
4. **SEO & Social Preview Discovery (`robots.ts`, `sitemap.ts`, `opengraph-image.png`)**
   - [ ] Verify `GET /robots.txt` returns `200` and disallows private workspace paths while allowing public pages.
   - [ ] Verify `GET /sitemap.xml` returns `200` valid XML listing canonical public URLs (`/get_started`, `/privacy`, `/terms`).
   - [ ] Verify `GET /opengraph-image.png` returns `200` (`1200x630` PNG) and `<head>` OpenGraph / Twitter meta tags point cleanly to `APP_BASE_URL`.

### 4.2 Global Chrome, Navigation, Overlays & Telemetry

1. **Sidebar & `NavUser` Dropdown (`nav-user.tsx`, `sidebar.constants.ts`)**
   - [ ] Verify workspace branding renders **MailSense** (no `shadcn` / `CN` placeholders), user avatar initials compute accurately, and breadcrumbs update cleanly on route changes.
   - [ ] Verify **Toggle Theme** switches Light $\leftrightarrow$ Dark persistently across reloads.
   - [ ] Click **Settings** $\to$ navigates to `/settings/profile`.
   - [ ] Click **About & Privacy** $\to$ navigates to `/settings/about`.
   - [ ] Click **Feedback & Support** $\to$ opens `<FeedbackModal />`.
   - [ ] Click **Log out** $\to$ clears session cleanly and returns to Auth0 / `/get_started`.
2. **Global Feedback Modal (`FeedbackModal.tsx` & `FeedbackForm.tsx`)**
   - [ ] Verify form validation (Title `< 3` chars, Description `< 10` chars, invalid optional email format).
   - [ ] Select category (`BUG_REPORT` / `FEATURE_REQUEST` / `GENERAL_FEEDBACK` / `OTHER`), submit valid payload, verify `POST /api/feedback` returns `201`, success toast renders, modal closes, and GA4 emits `feedback_submitted` (`{ category }`).
   - [ ] Verify **Email Support** (`mailto:${SUPPORT_EMAIL}`) and **GitHub Issue** (`${GITHUB_REPO_URL}/issues/new`) fallback links work.
3. **Global Compose Email Popup (`features/compose-email/`)**
   - [ ] Open Compose from header CTA or pressing `c` shortcut.
   - [ ] Select sender account, enter To/CC/BCC with recipient contact search autocomplete, format rich text body, attach staged file(s), and test **Save Draft** vs **Send Email** (`POST /api/emails/compose`) + remove staged attachment cleanly before sending.
4. **Google Analytics 4 & Error Boundary (`GoogleAnalytics.tsx`, `ErrorBoundary.tsx`, `ErrorFallback.tsx`, `global-error.tsx`)**
   - [ ] Verify `gtag.js` loads once (`anonymize_ip: true`), initial load sends 1 `page_view` (verified via `hasMountedRef` fix), and client route transitions send 1 `page_view` each without query-string PII.
   - [ ] Simulate a client component error (dev test throw) $\to$ verify `ErrorFallback` displays Trace ID + **Copy Trace ID** + **Retry view** + **Report Issue**. Click **Report Issue** and confirm `<FeedbackModal />` opens prefilled with `BUG_REPORT` and `traceId`; confirm `POST /api/observability/client-errors` succeeds and GA4 emits `client_error_captured`.

### 4.3 Authenticated Feature Pages (Step-by-Step)

1. **`/` Authenticated Dashboard (`features/analytics/pages/index.tsx`)**
   - [ ] **Empty State:** With 0 connected accounts, confirm shared `EmptyState` renders account-connection CTA cleanly.
   - [ ] **Populated View:** With connected accounts, verify `DashboardSkeleton` transitions to `DashboardHeader` (Account filter + Date range selector `7d`/`30d`/etc.), `OverviewKpiCards` (Total Emails, Unread, Important/Counts), `EmailVolumeChart`, `AccountDistributionPieChart`, `ResponseTimeCard`, `TopSendersCard`, and `AccountActivityGrid`.
   - [ ] Switch timeframe & account filter $\to$ confirm React Query refetches smoothly without UI crashes.
2. **`/accounts` Connected Accounts (`features/accounts/`)**
   - [ ] Verify provider list loads (`Gmail`, `Outlook`), initiate **Connect Gmail** and **Connect Outlook** $\to$ confirm `account_connected` GA4 event fires (`{ provider }`), complete OAuth callback, and confirm account card shows email, provider icon, and `"Last synced ..."` timestamp.
   - [ ] Toggle account **Enable/Disable** in unified inbox and verify inbox reflects toggle immediately.
   - [ ] Click **Sync Now** $\to$ confirm sync triggers (`GET /api/accounts/sync/:accountId`) and newly arrived messages appear.
   - [ ] Open Account Sync Settings modal $\to$ update interval (`SYNC_INTERVAL_OPTIONS`), save, and reload page to verify persistence.
   - [ ] Test **Remove / Disconnect Account** (`DELETE /api/accounts/:accountId`) on a test account $\to$ verify account, its emails/folders/drafts/jobs disappear cleanly without orphaned errors.
3. **`/inbox` Unified Inbox & `/inbox/[account]` Account Inbox (`features/inbox/`)**
   - [ ] **Empty State:** With 0 accounts, verify shared `EmptyState` displays cleanly.
   - [ ] Verify thread-grouped list renders sender, subject, snippet, timestamp, AI `CategoryBadge`, AI `PriorityFlag`, attachment icon, and thread message count cleanly in both desktop table and mobile card views.
   - [ ] Test Filters & Search: keyword search (`/` shortcut), **Date range**, **Account**, **Folder/label**, **Read/Unread**, **AI Category**, **AI Priority**, and single-click **Priority** header quick-filter button.
   - [ ] Test Pagination / Infinite loading cleanly across multiple pages.
   - [ ] Test Single & Bulk Selection Actions: **Mark Read/Unread**, **Star/Unstar**, **Archive**, **Move to Folder** (`MoveToFolderDropdown`), **Trash/Delete** (`DeleteModal` with `Enter`/`Escape`).
   - [ ] Test Keyboard Shortcuts (`?` opens `KeyboardShortcutsModal`): `j`/`↓`, `k`/`↑` move focus ring (`ring-2 ring-primary`), `Enter`/`o` opens thread, `s` stars, `u` marks unread, `e` archives, `Del`/`Backspace` prompts delete, `/` focuses search, `c` opens compose (confirm shortcuts do NOT fire while typing in `<input>` / `<textarea>` / rich-text editor!).
4. **`/inbox/[account]/email/[email]` Email & Thread Detail View (`features/emails/`)**
   - [ ] Open multi-message thread $\to$ confirm full chronological messages expand cleanly without HTML/CSS leakage or broken encoding.
   - [ ] Verify **AI Thread Summary Card** (`EmailAiSummaryCard`) loads overview, key takeaways, and action items (`ai_feature_used` `{ feature: 'summary' }`), and stays disabled/hidden when user disabled AI or excluded that account.
   - [ ] Verify **Suggested Replies Bar** (`SuggestedRepliesBar`) loads quick reply chips (`ai_feature_used` `{ feature: 'replies' }`), clicking a chip opens Reply Compose prefilled & editable before sending.
   - [ ] Test **Attachments**: preview image attachments (`AttachmentPreview`) and download binary attachments (`GET /api/emails/attachment/:emailId/:attachmentId`), verifying file integrity and non-corrupted filenames.
   - [ ] Perform single-thread actions (Reply, Star, Archive, Move Folder, Delete) and verify redirect / list sync via React Query optimistic updates.
5. **`/drafts` Drafts Management (`features/drafts/`)**
   - [ ] **Empty State:** Verify `EmptyState` renders with 0 connected accounts.
   - [ ] Create/Edit local draft, verify persistence after reload, **Send Draft** (`POST /api/drafts/:draftId/send` with attachments), and **Delete Draft** (`DELETE /api/drafts/:draftId`).
6. **`/folders` & `/folders/[folder]` Folder / Label Management (`features/folders/`)**
   - [ ] **Empty State:** Verify `EmptyState` renders with 0 connected accounts.
   - [ ] Verify unified & per-account folders render (`FolderCard`, color badges for Gmail labels, unread/total counts), trigger **Sync Folders**, **Create** custom label/folder, **Rename** folder, and **Delete** custom folder — confirming upstream sync in Gmail/Outlook.
   - [ ] Open `/folders/[folder]` (`FolderEmailListHeader`) $\to$ verify folder-scoped emails load cleanly and support bulk/keyboard actions.
7. **`/settings/[setting]` Settings Pages (`features/settings/`)**
   - [ ] Verify direct deep-links (`/settings/profile`, `/settings/account`, `/settings/ai`, `/settings/about`) activate the exact matching tab on first load.
   - [ ] **Profile Tab:** Update user name/metadata, trigger Password Change modal (when using email/password Auth0 connection), and verify toast + persisted state.
   - [ ] **Account Tab (`GlobalBackgroundSyncSettings`):** Toggle background sync preferences and verify persistence.
   - [ ] **AI & Privacy Tab (`useAiSettings`):** Toggle Global AI On/Off, toggle individual features (`categorization`, `priorityScoring`, `summarization`, `suggestedReplies`), exclude/re-include specific connected email accounts, reload page to verify persistence, and confirm subsequent inbound emails respect exclusions.
   - [ ] **About Tab (`/settings/about`):** Verify `AboutHeader`, `AboutBody`, `AboutFooter` display correct `APP_VERSION` (`3.8.0`), repository link, Privacy/Terms links, and **Send Feedback / Report Bug** button.
   - [ ] **GDPR Account Deletion (Execute LAST on a dedicated test account!):** Open Delete Account modal, verify button stays disabled until typing exact **`DELETE`**, submit, verify `DELETE /api/users/me` returns `200`, React Query/Zustand clear, Auth0 logs out, and signing back in creates a clean fresh empty user.

---

## 5. Backend Feature-by-Feature End-to-End Verification Checklist

> [!TIP]
> Execute and mark `[x] Pass` / `[x] Fail` across every backend subsystem in **[phase-6-e2e-test-cases.md](file:///Users/vishaljagamani/Projects/Projects/mailsense/.agents/implementations/12.%20public-launch-readiness/phase-6-e2e-test-cases.md)** (`TC-BE-SEC-*`, `TC-BE-ACC-*`, `TC-BE-AI-*`, `TC-BE-MAIL-*`, `TC-BE-OBS-*`, `TC-BE-GDPR-*`, `TC-CI-*`).

Verify via Jest automated suites, HTTP `curl`/Postman checks against running Express API + Worker process, Redis inspection, and `mongosh` queries.

### 5.1 Health Probes, Security Headers & Rate Limiting

1. **Liveness & Readiness Probes (`Backend/src/app.ts`, `core/health/`)**
   - [ ] `GET /health` and `GET /api/health` return `200` (`uptime`, process health).
   - [ ] `GET /health/ready` and `GET /api/health/ready` verify active **MongoDB** and **Redis** connections and return `200` (`503` when dependencies are unavailable).
2. **Removed Debug Endpoints & 404 Envelope**
   - [ ] Confirm `GET /api/testEndpoint` returns `404` (`RESOURCE_NOT_FOUND`), ensuring zero debug routes exist.
3. **Helmet CSP & Security Headers (`Backend/src/core/security/helmet.config.ts`)**
   - [ ] Inspect HTTP response headers: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Strict-Transport-Security` (`max-age=31536000; includeSubDomains; preload`), `Referrer-Policy: strict-origin-when-cross-origin`, and CSP directives permitting `*.googletagmanager.com`, `*.google-analytics.com`, `*.analytics.google.com`, and `*.sentry.io`.
4. **Authentication & Multi-Tenant IDOR Protection**
   - [ ] Call protected routes (`/api/emails/list`, `/api/accounts/list/all`, `/api/users/profile`, `/api/feedback`, `DELETE /api/users/me`) without a Bearer JWT $\to$ expect `401 Unauthorized`.
   - [ ] Verify cross-tenant attempts with User A's JWT targeting User B's `accountId`, `emailId`, `folderId`, `draftId`, or `stagedAttachmentId` (including `EmailWriteService.resolveStagedAttachments` `BUG-V12-02`) return `403 Forbidden` (never `200` or silent data leak).
5. **Rate Limiters (`Backend/src/core/security/rate-limit.config.ts`)**
   - [ ] Confirm standardized `429 RateLimitError` payloads and `RateLimit` headers across `defaultApiRateLimiter`, `authRateLimiter`, `syncRateLimiter`, `composeRateLimiter`, `clientErrorRateLimiter` (`20 / 15m`), and `feedbackRateLimiter` (`5 / 15m`).

### 5.2 Account OAuth, Token Encryption & Sync Engine (`BullMQ`)

1. **Token Encryption & Sanitization**
   - [ ] Inspect `db.accounts` in MongoDB $\to$ verify `accessToken` and `refreshToken` are encrypted (`AES-256-GCM`), never stored in plaintext.
   - [ ] Call `GET /api/accounts/list/all` and `GET /api/accounts/:accountId` $\to$ verify response omits `accessToken`, `refreshToken`, and secrets (`SanitizedAccount`).
2. **OAuth Connect, Token Refresh Worker & Upstream Revocation**
   - [ ] Verify `TokenRefreshWorker` (`refresh-token.processor.ts`) refreshes expiring Gmail/Outlook tokens cleanly before expiry without race failures.
   - [ ] Verify `GmailProvider.revokeAccess` revokes upstream Google OAuth token cleanly (HTTP call to `OAUTH_REVOKE_URI`) and `OutlookProvider.revokeAccess` completes audit-logged teardown on disconnect without throwing on already-expired tokens.
3. **Sync Worker & Incremental Delta Sync (`sync.worker.ts`, `sync-account.processor.ts`)**
   - [ ] Trigger manual sync (`GET /api/accounts/sync/:accountId`) and repeatable scheduler sync (`GET /api/accounts/sync-all`).
   - [ ] Verify `SyncJob` documents persisted in `db.syncjobs` with status progression, timestamps, and counts (`emailsAdded`, `durationMs`).
   - [ ] Verify `AccountMetrics` updated accurately (`unreadCount`, `sentCount`, `totalEmails`, `totalThreads`) and EventBus emits `email:created` / `email:batch:synced`.

### 5.3 AI Processing Pipeline (`BullMQ` + Gemini + Token Telemetry)

1. **Provider Factory & Consent Enforcement**
   - [ ] Verify `AiProviderFactory` selects `GeminiAiProvider` (`GOOGLE_GEMINI_MODEL`) in staging/prod or `NoopAiProvider` when configured offline.
   - [ ] Verify `AIProcessingWorker` (`ai.worker.ts`, `ai-processing.processor.ts`) checks `UserSettingsModel` AI flags and `disabledAccountIds` before calling Gemini; excluded accounts/disabled features record `SKIPPED` cleanly without external LLM API calls.
2. **Background & On-Demand `AiJob` Persistence**
   - [ ] On incoming emails, confirm `aiProcessingProcessor` classifies `aiCategory` + `aiPriority` on `Email` documents and `AIProcessingWorker` `onActive`/`onCompleted`/`onFailed` hooks persist `AiJob` documents (`bullJobId` sparse unique index, `provider`, `modelName`, `tokenUsage`, `processingDurationMs`).
   - [ ] Call `GET /api/ai/summary/:emailId` and `GET /api/ai/suggestions/:emailId` $\to$ confirm `AIService` records `ON_DEMAND_SUMMARY` and `ON_DEMAND_SUGGESTIONS` `AiJob` docs cleanly (and non-blocking telemetry catch does not fail user response if telemetry DB write fails).
   - [ ] Verify malformed or rate-limited (`429`) Gemini responses map cleanly to `RateLimitError` / `AiProcessingError` without crashing worker process.

### 5.4 Core Mail, Attachments (`Cloudflare R2`), Drafts, Folders & Analytics APIs

1. **Emails & Threads (`Backend/src/modules/emails/`)**
   - [ ] Verify `POST /api/emails/list`, `POST /api/emails/search` (accurate `countDocuments` pagination total), `GET /api/emails/details/:emailId`, `GET /api/emails/thread/:emailId` (decompressed bodies + ordered messages), `POST /api/emails/star`, `POST /api/emails/unread`, `POST /api/emails/archive`, `POST /api/emails/move`, `POST /api/emails/delete`.
   - [ ] Verify `POST /api/emails/compose` works for both Gmail (Base64URL MIME) and Outlook (direct $\le 3$ MB and chunked upload session $> 3$ MB) with staged attachments cleaned up post-send.
2. **Attachments (`Backend/src/modules/attachments/`, `integrations/storage/`)**
   - [ ] Verify `POST /api/attachments/upload` stages file in **Cloudflare R2** (`mailsense-attachments-staging`) and creates `StagedAttachment` with 24h TTL index; verify `GET /api/emails/attachment/:emailId/:attachmentId` streams binary buffer with accurate `Content-Type` / `Content-Disposition`.
3. **Drafts, Folders & Analytics (`drafts/`, `folders/`, `analytics/`)**
   - [ ] Verify Drafts CRUD + `POST /api/drafts/:draftId/send` (forwarding `cc`, `bcc`, `inReplyTo`, `attachmentIds`).
   - [ ] Verify Folders sync (`GET /api/folders/sync/:accountId`), `POST /api/folders/`, `PATCH /api/folders/:folderId`, `DELETE /api/folders/:folderId` synchronize both provider (Gmail label / Outlook folder) and MongoDB `Folder` docs.
   - [ ] Verify `GET /api/analytics/dashboard` returns overview counts, volume timeseries, top senders, and response-time stats matching seeded mailbox state.

### 5.5 Observability, Alerting & Feedback (`observability/`, `feedback/`, `mailer/`)

1. **Error Persistence, Deduplication & Alert Cooldown (`observability.service.ts`)**
   - [ ] Trigger a controlled `POST /api/observability/client-errors` payload $\to$ verify `ErrorLog` upserted in `db.errorlogs` with sanitized context (no JWTs/emails/bodies), valid SHA-256 `fingerprint`, `occurrenceCount` increment on repeat hits, and 90-day TTL index present.
   - [ ] Verify Redis alert cooldown lock (`SET alert:cooldown:<fingerprint> 1 EX <seconds> NX`) ensures only 1 maintainer alert email is dispatched via `MailerFactory.getMailer()` (`ResendMailerProvider` / `SmtpMailerProvider`) per cooldown window.
   - [ ] Verify `errorHandler` and `BaseWorker` forward unhandled errors to `ObservabilityService` cleanly with `{ forwardToMonitoring: false }` on internal loggers (no infinite loops, no duplicate Sentry events).
2. **In-App Feedback Persistence & Support Email (`feedback.service.ts`)**
   - [ ] Call `POST /api/feedback` with valid payload $\to$ verify MongoDB `db.feedbacks` stores document (`status: 'NEW'`, trimmed fields, optional `diagnostics`) and `FEEDBACK_EMAIL_HTML` escapes HTML entities safely; confirm `emailDispatched` flips to `true` when mailer succeeds, and endpoint still returns `201` gracefully if mailer rejects.

### 5.6 Database Telemetry Inspection & Error Log Zeroing (`mongosh`)

Run against your staging/QA MongoDB database after completing Section 4 & Section 5 manual walkthroughs:

```javascript
// 1. Verify zero unresolved ErrorLog records remain before public launch
db.errorlogs.countDocuments({ resolved: false });

// 2. Inspect any ErrorLog records created during QA (resolve root causes first!)
db.errorlogs
  .find(
    { resolved: false },
    {
      source: 1,
      severity: 1,
      module: 1,
      errorCode: 1,
      message: 1,
      occurrenceCount: 1,
      traceId: 1,
    },
  )
  .sort({ lastOccurredAt: -1 });

// 3. Verify AiJob telemetry aggregated across background & on-demand flows
db.aijobs.aggregate([
  {
    $group: {
      _id: { op: "$operationType", status: "$status" },
      count: { $sum: 1 },
      tokens: { $sum: "$tokenUsage.totalTokens" },
    },
  },
]);

// 4. Verify Feedback persistence & email dispatch flags
db.feedbacks
  .find(
    {},
    {
      category: 1,
      status: 1,
      emailDispatched: 1,
      "diagnostics.traceId": 1,
      createdAt: 1,
    },
  )
  .sort({ createdAt: -1 })
  .limit(10);

// 5. Verify SyncJob execution history & account counts
db.syncjobs
  .find(
    {},
    { accountId: 1, status: 1, emailsAdded: 1, durationMs: 1, createdAt: 1 },
  )
  .sort({ createdAt: -1 })
  .limit(10);
```

### 5.7 Full GDPR User Account Wipe (`DELETE /api/users/me`)

1. [ ] Execute `DELETE /api/users/me` with invalid confirmation text $\to$ confirm `400 BadRequestError`.
2. [ ] Execute `DELETE /api/users/me` with `{ "confirmationText": "DELETE" }` on a dedicated QA user $\to$ verify cascade purge leaves **0** documents for that user/accounts across `db.users`, `db.usersettings`, `db.accounts`, `db.accountmetrics`, `db.syncjobs`, `db.emails`, `db.folders`, `db.drafts`, `db.aijobs`, `db.stagedattachments`, R2 staged objects, and triggers best-effort `Auth0Service.deleteUser`.

---

## 6. Low-Level Design & End-to-End Release Readiness Flow

```mermaid
flowchart LR
    Env["1. Configure GA4 ID & Env"] --> QA["2. Execute Frontend Page-by-Page & Backend Checklists"]
    QA --> DBCheck["3. Inspect MongoDB errorlogs, aijobs, feedbacks & syncjobs"]
    DBCheck -->|"unresolved > 0"| Fix["Fix Root Cause & Re-Verify"]
    Fix --> DBCheck
    DBCheck -->|"unresolved = 0"| Release["4. Stamp v3.8.0 & Release"]
```

---

## 7. Step-by-Step Task Checklist

- [x] **Task 1 (Completed in Phase 5 — Helmet CSP for GA4):** Google Analytics & Sentry domains allowed in `Backend/src/core/security/helmet.config.ts`.
- [x] **Task 2 (Completed in Phase 5 — Google Analytics 4 Integration):** Implemented `analytics.types.ts`, `ga.utils.ts`, `<GoogleAnalytics />` (`GA_ID_PATTERN` + `hasMountedRef`) in `app/layout.tsx`, and non-PII `trackGaEvent` calls.
- [x] **Task 3 (Completed in Phase 5 — Feedback Module):** Implemented `POST /api/feedback` + `FeedbackModal` + `NavUser` / `AboutFooter` / `ErrorFallback` triggers.
- [x] **Task 4 (Execute `phase-6-e2e-test-cases.md` & Error Zeroing):** Provision real GA4 `G-XXXXXXXXXX` Measurement ID, execute Parts 1–4 Pass/Fail checklists in [phase-6-e2e-test-cases.md](file:///Users/vishaljagamani/Projects/Projects/mailsense/.agents/implementations/12.%20public-launch-readiness/phase-6-e2e-test-cases.md), fix any regressions uncovered (including checking `SuggestedRepliesBar` visibility on single emails vs `noreply`), verify GA4 Realtime & `aijobs`/`syncjobs`/`feedbacks` telemetry, and bring unresolved `errorlogs` and Sentry issues to **0**.
- [x] **Task 5 (Final Release `v3.8.0` Packaging):** Bump `Backend/package.json` & `Frontend/package.json` to `3.8.0` (and release `@mailsense/types v1.9.0`), promote `## [Unreleased]` to `## [3.8.0]` across changelogs, update `.agents/rules/features-list.md` & `README.md`, and run final full build/lint/test suite.

---

## 8. Verification & Build Commands

```bash
# 1. Build & Type-Check @mailsense/types
cd /Users/vishaljagamani/Projects/Projects/mailsense-types
pnpm build && npx tsc --noEmit

# 2. Backend Tests, Lint & Production Build
cd /Users/vishaljagamani/Projects/Projects/mailsense/Backend
npx jest && pnpm lint && pnpm build

# 3. Frontend Lint, Type-check & Production Build
cd /Users/vishaljagamani/Projects/Projects/mailsense/Frontend
pnpm lint && npx tsc --noEmit && pnpm build
```
