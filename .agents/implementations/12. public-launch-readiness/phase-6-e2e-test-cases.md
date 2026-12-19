# Public Launch Readiness - Phase 6 End-to-End Test Cases

> **Feature:** 12. public-launch-readiness · **Phase:** 6 (Pre-Launch E2E Test Execution Tracker)
> **Status:** READY FOR QA EXECUTION
> **Created:** 2026-12-07 · **Last Updated:** 2026-12-07
> **Companion Guide:** [phase-6-ga4-e2e-validation-launch.md](file:///Users/vishaljagamani/Projects/Projects/mailsense/.agents/implementations/12.%20public-launch-readiness/phase-6-ga4-e2e-validation-launch.md)

---

## QA Run Metadata & Progress Summary

| Field              | Value                                                            |
| :----------------- | :--------------------------------------------------------------- |
| **Target Release** | `Backend v3.8.0` · `Frontend v3.8.0` · `@mailsense/types v1.9.0` |
| **Tester**         | Vishal Jagamani                                                  |
| **Run Date**       | `YYYY-MM-DD`                                                     |

**Test Environment:**

- [ ] Local Staging
- [ ] Production Preview (Vercel / Cloud)

**GA4 Measurement ID Active:**

- [ ] Yes (`G-__________`)
- [ ] No (Conditional Disabled)

> [!NOTE]
> **How to mark checkboxes:** Use standard GitHub-Flavored Markdown task syntax (`- [x] Pass` or `- [x] Fail`, without extra spaces or backticks). GFM renders checkboxes natively on list items rather than inside pipe tables, so updating `[ ]` to `[x]` immediately displays a checked box in Preview.
>
> **Execution Order:** Run **Part 1 $\to$ Part 2 $\to$ Part 3 $\to$ Part 4**. Notice **TC-SET-08 / TC-BE-GDPR-02 (GDPR Account Deletion)** permanently wipes user data—execute it **last** using a dedicated test account.

---

# Part 1 — Frontend: Unauthenticated Pages, SEO & Root Error Handling

### 1.1 Route Middleware & Root Entry (`/`)

- **TC-UNAUTH-01 · `/` (Logged out)** — _Action:_ Open `/` in incognito browser without Auth0 cookie. _Expected:_ Middleware redirects cleanly to `/get_started` with no flash of protected sidebar chrome.
  - [x] Pass
  - [ ] Fail
- **TC-UNAUTH-02 · Protected Routes (Logged out)** — _Action:_ Directly visit `/inbox`, `/drafts`, `/folders`, `/accounts`, `/settings`, `/settings/ai` while logged out. _Expected:_ `Frontend/src/middleware.ts` blocks access and redirects every route to `/get_started`.
  - [x] Pass
  - [ ] Fail
- **TC-UNAUTH-03 · Public Routes (Logged out)** — _Action:_ Directly visit `/get_started`, `/privacy`, `/terms` while logged out. _Expected:_ All three routes load with HTTP `200` and zero Auth0 redirect.
  - [x] Pass
  - [ ] Fail

### 1.2 Landing & Auth0 Login Screen (`/get_started`)

- **TC-AUTH-01 · `LoginCard` Layout & Responsive** — _Action:_ Inspect `/get_started` on Desktop (`1440px`) and Mobile (`375px`) in Light & Dark modes. _Expected:_ Card (`w-full max-w-md`), `LEGAL_LABELS.LOGIN_CARD` title/description, and links render cleanly with zero overflow.
  - [x] Pass
  - [ ] Fail
- **TC-AUTH-02 · `Terms` & `Privacy Policy` Links** — _Action:_ Click **Terms** and **Privacy Policy** links below Login button. _Expected:_ Navigates cleanly to `/terms` (`ROUTES.TERMS`) and `/privacy` (`ROUTES.PRIVACY`).
  - [x] Pass
  - [ ] Fail
- **TC-AUTH-03 · Login Button + GA4 Funnel** — _Action:_ Open DevTools Network (`collect?v=2`) and click **Login** (`AUTH0_URLS.LOGIN`). _Expected:_ Fires GA4 event `login_initiated` (`{ method: 'auth0' }`) with zero email PII, then redirects to Auth0 Universal Login.
  - [x] Pass
  - [ ] Fail
- **TC-AUTH-04 · Auth0 Signup / Login Callback** — _Action:_ Complete email/password or Google Auth0 signup/login. _Expected:_ `/auth/callback` establishes session, populates `useAuthStore`, syncs user via Backend, and lands in authenticated workspace.
  - [x] Pass
  - [ ] Fail

### 1.3 Legal Pages (`/privacy` & `/terms`)

- **TC-LEGAL-01 · `/privacy` Privacy Policy** — _Action:_ Inspect all sections of `PRIVACY_POLICY_SECTIONS` in Light & Dark modes. _Expected:_ Displays Auth0 sign-in, Google API Limited Use & Microsoft permissions, AES-256-GCM encryption, AI privacy & GA4/diagnostic disclosures cleanly.
  - [x] Pass
  - [ ] Fail
- **TC-LEGAL-02 · `/terms` Terms of Service** — _Action:_ Inspect all sections of `TERMS_OF_SERVICE_SECTIONS` on Desktop & Mobile. _Expected:_ Displays clean typography, zero layout clipping, working navigation links back into app.
  - [x] Pass
  - [ ] Fail

### 1.4 SEO, Metadata & Social Sharing Assets

- **TC-SEO-01 · `/robots.txt`** — _Action:_ Request `GET /robots.txt`. _Expected:_ HTTP `200`; allows public discovery while disallowing private mailbox paths.
  - [x] Pass
  - [ ] Fail
- **TC-SEO-02 · `/sitemap.xml`** — _Action:_ Request `GET /sitemap.xml`. _Expected:_ HTTP `200`; valid XML sitemap containing canonical public URLs (`/get_started`, `/privacy`, `/terms`) using `APP_BASE_URL`.
  - [x] Pass
  - [ ] Fail
- **TC-SEO-03 · `/opengraph-image.png` & `<head>`** — _Action:_ Request `GET /opengraph-image.png` and inspect `<meta property="og:*">` tags. _Expected:_ HTTP `200` (`1200x630` PNG banner); `LAYOUT_METADATA(APP_BASE_URL)` tags match MailSense branding.
  - [ ] Pass
  - [x] Fail

### 1.5 Error Boundaries & Fatal Crash Recovery (`ErrorBoundary`, `ErrorFallback`, `global-error.tsx`)

- **TC-ERR-01 · React `ErrorBoundary` & `ErrorFallback`** — _Action:_ Trigger a controlled runtime component throw inside authenticated layout. _Expected:_ Fallback renders message + Trace ID pill; calls `POST /api/observability/client-errors` + Sentry + GA4 `client_error_captured` (`page_path` only).
  - [ ] Pass
  - [ ] Fail
- **TC-ERR-02 · Copy Trace ID & Retry view Buttons** — _Action:_ Click Copy icon beside `Trace: <id>`, then click **Retry view**. _Expected:_ Clipboard receives `traceId` with green Check feedback; **Retry view** reloads cleanly.
  - [ ] Pass
  - [ ] Fail
- **TC-ERR-03 · Report Issue Button (`ErrorFallback`)** — _Action:_ Click **Report Issue** button on `ErrorFallback`. _Expected:_ Opens `<FeedbackModal />` pre-selected to `BUG_REPORT` with `Attached Trace ID: <traceId>` banner.
  - [ ] Pass
  - [ ] Fail
- **TC-ERR-04 · Root `global-error.tsx`** — _Action:_ Simulate root layout error escaping inner `ErrorBoundary`. _Expected:_ Renders dark fallback card with Trace ID, calls `Sentry.captureException` & `reportClientError`, **Reload Application** button recovers.
  - [ ] Pass
  - [ ] Fail

---

# Part 2 — Frontend: Global Authenticated Shell, Navigation & Modals

### 2.1 Sidebar Chrome, Breadcrumbs & `NavUser` Menu

- **TC-SHELL-01 · `TeamSwitcher` & Collapse Rail** — _Action:_ Toggle sidebar collapse rail on Desktop and drawer trigger on Mobile. _Expected:_ Displays **MailSense** branding (no placeholder labels); Compose CTA switches cleanly between expanded button and icon button.
  - [x] Pass
  - [ ] Fail
- **TC-SHELL-02 · `NavMain` & `NavProjects` Links** — _Action:_ Click **Dashboard** (`/`), **Inbox** (`/inbox`) + per-account sub-links (`/inbox/[account]`), **Drafts** (`/drafts`), **Folders** (`/folders`), **Connected Accounts** (`/accounts`), **Settings** (`/settings`). _Expected:_ Each item routes to the exact page and updates top `Breadcrumb` path accurately.
  - [x] Pass
  - [ ] Fail
- **TC-SHELL-03 · `NavUser` — Toggle Theme** — _Action:_ Open bottom user menu (`NavUser`) and click **Toggle Theme**. _Expected:_ Toggles Light $\leftrightarrow$ Dark mode immediately and persists across browser reloads (`useTheme`).
  - [x] Pass
  - [ ] Fail
- **TC-SHELL-04 · `NavUser` — Settings & About & Privacy** — _Action:_ Click **Settings**, reopen menu and click **About & Privacy**. _Expected:_ Routes to `/settings` (`profile`) and `/settings/about` cleanly.
  - [x] Pass
  - [ ] Fail
- **TC-SHELL-05 · `NavUser` — Feedback & Support** — _Action:_ Click **Feedback & Support** in `NavUser` dropdown. _Expected:_ Opens global `<FeedbackModal />` mounted in `Providers`.
  - [x] Pass
  - [ ] Fail
- **TC-SHELL-06 · `NavUser` — Log out** — _Action:_ Click **Log out** in `NavUser` dropdown. _Expected:_ Triggers `/auth/logout`, clears session, and redirects out cleanly.
  - [x] Pass
  - [ ] Fail

### 2.2 Global Compose Email Modal (`ComposeEmail` in `(home)/layout.tsx`)

- **TC-COMP-01 · Open Compose (`Compose` button / `c` key)** — _Action:_ Click Sidebar **Compose** button (and test `c` shortcut on inbox). _Expected:_ Compose modal opens smoothly without page navigation.
  - [x] Pass
  - [ ] Fail
- **TC-COMP-02 · Recipients Input & `SearchToEmailPopup`** — _Action:_ Type `> 2` characters in To input, select contact from popup; also type manual email and press `Enter`. _Expected:_ Autocomplete queries `/emails/searchOtherContacts`; `Enter` adds recipient chip badge; clicking badge `X` removes recipient.
  - [x] Pass
  - [ ] Fail
- **TC-COMP-03 · Sender Account `Select` & Subject / Editor** — _Action:_ Switch sender account in footer `Select`, type Subject, format body in Tiptap Rich Text Editor. _Expected:_ Selected sender `accountId` updates; bold/italic/lists/links render properly in editor.
  - [x] Pass
  - [ ] Fail
- **TC-COMP-04 · Paperclip Attachment Upload & State** — _Action:_ Click Paperclip, select 1+ allowed files (`<= 25MB`), watch upload spinner. _Expected:_ Shows `Loader2` spinner while staging (`POST /api/attachments/upload`), blocks **Send** during upload, then attaches file badge.
  - [ ] Pass
  - [ ] Fail
- **TC-COMP-05 · Auto-Save Draft (`useAutoSaveDraft`)** — _Action:_ Enter recipient/subject/body and pause without clicking Send. _Expected:_ Draft persists automatically via `POST /api/drafts/save` and appears in `/drafts`.
  - [x] Pass
  - [ ] Fail
- **TC-COMP-06 · Send Button** — _Action:_ Click **Send** with valid recipient, subject, body (+ optional staged attachment). _Expected:_ Sends via `POST /api/emails/compose`, clears staged attachment, shows success toast, closes modal.
  - [x] Pass
  - [ ] Fail
- **TC-COMP-07 · Discard Draft (`Trash2`) Icon** — _Action:_ Click `Trash2` icon in `ComposeEmailFooter`. _Expected:_ Discards active draft cleanly and closes modal.
  - [x] Pass
  - [ ] Fail

### 2.3 Global In-App Feedback Modal (`FeedbackModal.tsx` & `FeedbackForm.tsx`)

- **TC-FB-01 · Validation Guards (`validateFeedbackForm`)** — _Action:_ Submit empty form; submit Title (`2` chars); submit Details (`9` chars); enter malformed Contact Email. _Expected:_ Inline validation errors display for Title (`>= 3`), Details (`>= 10`), and Email format; API is not called.
  - [x] Pass
  - [ ] Fail
- **TC-FB-02 · Category Selector & Prefill** — _Action:_ Test all 4 options: `Bug Report`, `Feature Request`, `General Feedback`, `Other`; confirm `contactEmail` prefills from `useAuthStore`. _Expected:_ Category switches cleanly; prefill `user?.email` and optional `traceId` appear accurately.
  - [x] Pass
  - [ ] Fail
- **TC-FB-03 · Submit Feedback (`POST /api/feedback`)** — _Action:_ Submit valid feedback payload. _Expected:_ Shows `'Submitting...'` disabled state, `POST /api/feedback` returns `201`, displays toast, emits GA4 `feedback_submitted` (`{ category }`), and closes modal.
  - [x] Pass
  - [ ] Fail
- **TC-FB-04 · Direct Fallback Links & Cancel** — _Action:_ Inspect **Email Support** (`mailto:`) & **GitHub Issue** (`target="_blank"`) links; click **Cancel**. _Expected:_ Links point to `SUPPORT_EMAIL` and `${GITHUB_REPO_URL}/issues/new`; **Cancel** closes cleanly without submitting.
  - [x] Pass
  - [ ] Fail

### 2.4 Privacy-First Google Analytics 4 (`GA4`) Verification

- **TC-GA4-01 · Conditional Loader (`NEXT_PUBLIC_GA_MEASUREMENT_ID`)** — _Action:_ Test build with empty `GA_MEASUREMENT_ID` vs valid `G-XXXXXXXXXX`. _Expected:_ Empty: zero `googletagmanager.com` requests. Valid: `gtag.js` loads once under CSP without console block.
  - [x] Pass
  - [ ] Fail
- **TC-GA4-02 · Pageview Deduplication & Privacy Flags** — _Action:_ Hard-load `/inbox`, then navigate client-side to `/drafts` $\to$ `/folders`. _Expected:_ Initial load sends 1 `page_view` (no duplicate via `hasMountedRef`), subsequent route switches send 1 each; `anonymize_ip: true`, `allow_google_signals: false`, zero PII.
  - [x] Pass
  - [ ] Fail

---

# Part 3 — Frontend: Authenticated Feature Screens (Page-by-Page)

### 3.1 Dashboard (`/`)

- **TC-DASH-01 · Empty State (0 Accounts)** — _Action:_ Visit `/` with a user having 0 connected accounts. _Expected:_ Renders shared `EmptyState` card with mailbox onboarding CTA linking cleanly to `/accounts`.
  - [x] Pass
  - [ ] Fail
- **TC-DASH-02 · Loading Skeleton & KPI Grid** — _Action:_ Refresh `/` with connected accounts. _Expected:_ Shows `DashboardSkeleton` briefly, then renders all 6 `OverviewKpiCards`, `EmailVolumeChart`, `AccountDistributionPieChart`, `TopSendersCard`, `ResponseTimeCard`, and `AccountActivityGrid`.
  - [x] Pass
  - [ ] Fail
- **TC-DASH-03 · `DashboardHeader` Account & Timeframe Filters** — _Action:_ Switch **Account** filter (`AccountFilterDropdown`) and **Timeframe** selector in `DashboardHeaderActionBar`. _Expected:_ Queries `/analytics/dashboard` with updated `accountId` & timeframe params and redraws charts without NaN/crash.
  - [x] Pass
  - [ ] Fail
- **TC-DASH-04 · Manual Refresh Button & Cached Error Banner** — _Action:_ Click Refresh icon/button; simulate transient error while cached data exists. _Expected:_ Spinner animates during refetch; if refresh fails with cache present, red banner + **Retry** button render cleanly.
  - [x] Pass
  - [ ] Fail

### 3.2 Connected Accounts (`/accounts`)

- **TC-ACC-01 · Connect Gmail & Outlook (`ProviderAccountList`)** — _Action:_ Click **Connect** for Gmail and Outlook providers. _Expected:_ Emits GA4 `account_connected` (`{ provider }`), redirects via `/accounts/connect/:provider` + encrypted state, OAuth callback succeeds & lists connected account.
  - [x] Pass
  - [ ] Fail
- **TC-ACC-02 · Enable / Disable Account `Switch`** — _Action:_ Toggle `Switch` on an account card (`AccountCardActionButtons`). _Expected:_ Calls `PATCH /api/accounts/enable/:accountId`; unified `/inbox` includes/excludes account's emails accordingly.
  - [x] Pass
  - [ ] Fail
- **TC-ACC-03 · Sync Status Label & Failure Tooltip** — _Action:_ Check `"Last synced ... ago"` / `'Never synced'` text and `AlertTriangle` when `lastSyncStatus === FAILED`. _Expected:_ Relative time formats accurately; failed accounts show amber warning icon with `lastSyncError` tooltip.
  - [x] Pass
  - [ ] Fail
- **TC-ACC-04 · Account Settings Gear (`AccountSettingsModal`)** — _Action:_ Click `Settings` icon, change sync frequency / settings, click Save. _Expected:_ Calls `PATCH /api/accounts/settings/:accountId`, updates BullMQ repeatable schedule, persists on reload.
  - [x] Pass
  - [ ] Fail
- **TC-ACC-05 · Manual Sync Button (`RefreshCw`)** — _Action:_ Click `RefreshCw` icon on account card. _Expected:_ Icon spins (`isSyncingAccount`), calls `GET /api/accounts/sync/:accountId`, syncs new emails.
  - [x] Pass
  - [ ] Fail
- **TC-ACC-06 · Remove Account (`CircleMinus` + `AlertDialog`)** — _Action:_ Click `CircleMinus`, cancel first, then confirm deletion on a test account. _Expected:_ Cancel leaves account intact; Confirm calls `DELETE /api/accounts/:accountId`, revokes OAuth token & removes account/emails cleanly.
  - [x] Pass
  - [ ] Fail

### 3.3 Unified Inbox (`/inbox`) & Account Inbox (`/inbox/[account]`)

- **TC-INB-01 · Empty State & Account Scoping** — _Action:_ Test `/inbox` with 0 accounts; test `/inbox/[account]` with an active account. _Expected:_ 0 accounts renders shared `EmptyState`; `/inbox/[account]` updates breadcrumb to account email and lists only that account's emails.
  - [x] Pass
  - [ ] Fail
- **TC-INB-02 · Active Background Sync Banner** — _Action:_ Trigger account sync (`syncInProgress === true`) and view `/inbox`. _Expected:_ Displays blue `"Background sync in progress..."` banner with spinning icon and polls every 10s until finished.
  - [x] Pass
  - [ ] Fail
- **TC-INB-03 · `EmailListTable` Rendering & AI Badges** — _Action:_ Inspect rows on Desktop table and Mobile card layout. _Expected:_ Displays sender, subject, snippet, date, attachment indicator, unread bold styling, AI `CategoryBadge`, and AI `PriorityFlag`.
  - [x] Pass
  - [ ] Fail
- **TC-INB-04 · `SearchHeader` & `FilterModal`** — _Action:_ Search keyword in `SearchHeader`; apply `FilterModal` criteria (Account, Date Range, Folder, Read/Unread, AI Category, AI Priority). _Expected:_ Resets to page 1 cleanly; calls `POST /api/emails/search` / `list` and returns matching emails with accurate total count.
  - [x] Pass
  - [ ] Fail
- **TC-INB-05 · Priority Quick Filter Button** — _Action:_ Click **Priority** (`Flag`) button in `EmailListHeader`, then click again to clear. _Expected:_ Toggles `aiPriority === HIGH` filter immediately and highlights button active state.
  - [x] Pass
  - [ ] Fail
- **TC-INB-06 · Multi-Select Bulk `EmailMenuBarOptions`** — _Action:_ Select 2+ checkboxes $\to$ test Star, Mark Read/Unread, Archive, Move Folder, and Delete (`DeleteModal`). _Expected:_ Each bulk action updates UI optimistically/cleanly, resets selection, and persists on reload.
  - [x] Pass
  - [ ] Fail
- **TC-INB-07 · `PaginationComponent` & URL Page Sync** — _Action:_ Change page size and navigate to page 2+. _Expected:_ Updates `?page=` URL query param accurately without infinite loops and renders requested slice.
  - [x] Pass
  - [ ] Fail
- **TC-INB-08 · Keyboard Shortcuts & Input Guards** — _Action:_ Press `?` (`KeyboardShortcutsModal`), `j`/`↓`, `k`/`↑`, `Enter`/`o`, `s`, `u`, `e`, `Del`, `/`, `c`; also type `j/k/s/c` inside search `Input`. _Expected:_ Navigation ring (`ring-2 ring-primary`) & actions trigger accurately; keys pressed inside inputs/textareas are safely ignored (`isInputElement`).
  - [x] Pass
  - [ ] Fail

### 3.4 Email & Thread Detail View (`/inbox/[account]/email/[email]`)

- **TC-DET-01 · `EmailMenuBarOptions` Bar** — _Action:_ Click `ArrowLeft` Back, Star/Unstar, Mark Unread, Archive, `MoveToFolderDropdown`, Trash (`DeleteModal`). _Expected:_ All single-email/thread actions execute cleanly; `Mark Unread` avoids auto-re-marking as read; Back/Move/Delete return safely.
  - [x] Pass
  - [ ] Fail
- **TC-DET-02 · `ThreadView` Multi-Message Collapse/Expand** — _Action:_ Open thread with `> 1` message. _Expected:_ Latest message starts expanded (`expandedIds`); clicking older `ThreadViewHeaderBar` headers toggles expand/collapse smoothly.
  - [x] Pass
  - [ ] Fail
- **TC-DET-03 · `EmailBodyPreview` Sanitization & Encoding** — _Action:_ Inspect HTML and plain-text emails containing links, tables, images. _Expected:_ Renders clean formatted content cleanly inside layout bounds without broken characters or XSS script execution.
  - [x] Pass
  - [ ] Fail
- **TC-DET-04 · `AttachmentList` Preview & Download** — _Action:_ Click image attachment preview and click download on PDF/binary attachment. _Expected:_ Image previews via `AttachmentPreview` modal; download streams via `/emails/attachment/:emailId/:attachmentId` with valid filename & uncorrupted bytes.
  - [x] Pass
  - [ ] Fail
- **TC-DET-05 · `EmailAiSummaryCard`** — _Action:_ Open summarized thread/email and toggle expand/collapse. _Expected:_ Displays executive summary, bulleted Key Points, and Action Items cleanly; emits GA4 `ai_feature_used` (`{ feature: 'summary' }`) on fetch.
  - [x] Pass
  - [ ] Fail
- **TC-DET-06 · `SuggestedRepliesBar` (Thread & Single Email)** — _Action:_ Open multi-message thread AND non-`noreply` single email vs `noreply` single email. _Expected:_ Formal/Casual/Concise chips render and click opens Compose; **(Verify L64 `!includes('noreply')` condition on single email view!)**.
  - [x] Pass
  - [ ] Fail

### 3.5 Drafts (`/drafts`)

- **TC-DRF-01 · Empty State & List Rendering** — _Action:_ View `/drafts` with 0 accounts; view with saved drafts on Desktop & Mobile. _Expected:_ 0 accounts shows shared `EmptyState`; populated table shows recipients/`(No Recipient)`, subject, snippet, timestamp.
  - [x] Pass
  - [ ] Fail
- **TC-DRF-02 · `DraftListHeader` Search & Bulk Delete** — _Action:_ Filter drafts by search input; select multiple checkboxes $\to$ click **Delete (N)**. _Expected:_ Filters drafts immediately; bulk **Delete (N)** removes selected drafts via API and updates count.
  - [x] Pass
  - [ ] Fail
- **TC-DRF-03 · Open Draft in Compose & Single Delete** — _Action:_ Click a draft row to edit & **Send**; click `Trash2` icon on another draft. _Expected:_ Row opens Compose popup populated with saved fields (`openWithDraft`); single delete removes draft cleanly.
  - [x] Pass
  - [ ] Fail

### 3.6 Folders & Folder Detail (`/folders` & `/folders/[folder]`)

- **TC-FLD-01 · `/folders` Empty State, Search & Filter** — _Action:_ View `/folders` with 0 accounts; search folder name; filter by `Accounts` / `Date Range` in `FilterModal`. _Expected:_ 0 accounts renders `EmptyState`; search/filters narrow cards cleanly; Gmail label colors & counts display accurately.
  - [x] Pass
  - [ ] Fail
- **TC-FLD-02 · `CreateFolderModal`** — _Action:_ Open **Create Folder** modal, pick account, enter folder name (+ color for Gmail), submit. _Expected:_ Calls `POST /api/folders/`, creates label/folder on provider and MongoDB, updates list immediately.
  - [x] Pass
  - [ ] Fail
- **TC-FLD-03 · `FolderCardActions` Popover (`Rename`, `Sync`, `Delete`)** — _Action:_ Open `Ellipsis` popover on custom folder: test **Rename**, **Sync**, **Delete**. _Expected:_ Inline rename saves via `PATCH /api/folders/:folderId`; Delete deletes on provider + MongoDB (`DELETE /api/folders/:folderId`).
  - [x] Pass
  - [ ] Fail
- **TC-FLD-04 · `/folders/[folder]` (`FolderEmailListHeader`)** — _Action:_ Click `FolderOpenDot` (`Open folder`) icon on folder card. _Expected:_ Navigates to `/folders/[folder]`, loads folder-scoped emails with search, filter, bulk `EmailMenuBarOptions`, and `?` keyboard shortcuts.
  - [ ] Pass
  - [x] Fail

### 3.7 Settings (`/settings` & `/settings/[setting]`)

- **TC-SET-01 · Deep-Link Route Tab Sync** — _Action:_ Directly visit `/settings/profile`, `/settings/account`, `/settings/ai`, `/settings/about`. _Expected:_ Active tab indicator and rendered view match URL param `setting` (`value={activeTab}`) on first load.
  - [x] Pass
  - [ ] Fail
- **TC-SET-02 · Profile — `UserProfileForm` & Save** — _Action:_ Edit name / profile fields and click Save (`PUT /api/users/profile`). _Expected:_ Saves cleanly, shows toast, persists across reload.
  - [x] Pass
  - [ ] Fail
- **TC-SET-03 · Profile — Change My Password Modal** — _Action:_ Click **Change My Password**, test mismatched passwords vs matching new password. _Expected:_ Sends encrypted password to `PATCH /api/users/change-password`, closes modal & displays toast.
  - [x] Pass
  - [ ] Fail
- **TC-SET-04 · Account — `GlobalBackgroundSyncSettings`** — _Action:_ Toggle Auto Sync, change Sync Mode (`realtime` / `interval` / `manual`), change Interval, verify `ConnectedAccountsStatus`. _Expected:_ Persists via `PATCH /api/users/settings` and reflects accurately after page reload.
  - [x] Pass
  - [ ] Fail
- **TC-SET-05 · AI & Privacy — Global & Feature Toggles** — _Action:_ Toggle Global AI Off $\to$ verify `AiFeatureTogglesCard` & `PerAccountAiExclusionCard` disable cleanly; turn On and toggle individual features. _Expected:_ Calls `PATCH /api/users/settings/ai`, updates `consentGivenAt`, persists on reload, and skips disabled features.
  - [x] Pass
  - [ ] Fail
- **TC-SET-06 · AI & Privacy — Per-Account Exclusions** — _Action:_ Toggle off an account inside `PerAccountAiExclusionCard`. _Expected:_ Account ID added to `disabledAccountIds`; background worker & AI endpoints skip that mailbox.
  - [x] Pass
  - [ ] Fail
- **TC-SET-07 · About (`/settings/about`)** — _Action:_ Inspect `AboutHeader`, `AboutBody`, `AboutFooter`; click **Privacy Policy**, **Terms of Service**, **Send Feedback / Report Bug**. _Expected:_ Shows `APP_VERSION` (`3.8.0`), repo link, security/privacy overview, working legal links, and opens `<FeedbackModal />`.
  - [x] Pass
  - [ ] Fail
- **TC-SET-08 · Profile — GDPR Delete Account _(RUN LAST!)_** — _Action:_ Click **Delete Account** $\to$ confirm disabled button when typing `'delete'` $\to$ type exact `'DELETE'` $\to$ click **Permanently Delete Account**. _Expected:_ Calls `DELETE /api/users/me` (`200`), clears React Query + Zustand caches, logs out of Auth0 cleanly.
  - [x] Pass
  - [ ] Fail

---

# Part 4 — Backend: APIs, Security, Queues, AI & Database Verification

### 4.1 Health Probes, Security Headers, IDOR & Rate Limiters

- **TC-BE-SEC-01 · Health Probes (`health.routes.ts`)** — _Action:_ Call `GET /health`, `GET /api/health`, `GET /health/ready`, `GET /api/health/ready`. _Expected:_ Liveness returns `200`; Readiness verifies live **MongoDB** + **Redis** connections and returns `200` (`503` if disconnected).
  - [x] Pass
  - [ ] Fail
- **TC-BE-SEC-02 · Decommissioned Debug Endpoint** — _Action:_ Call `GET /api/testEndpoint`. _Expected:_ Returns `404` (`RESOURCE_NOT_FOUND`), confirming test route removal.
  - [x] Pass
  - [ ] Fail
- **TC-BE-SEC-03 · Helmet CSP & Security Headers (`helmet.config.ts`)** — _Action:_ Inspect response headers on any `/api/*` response. _Expected:_ Includes `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Strict-Transport-Security`, and CSP allowing `googletagmanager.com`, `google-analytics.com`, `analytics.google.com`, `sentry.io`.
  - [x] Pass
  - [ ] Fail
- **TC-BE-SEC-04 · Auth Guard (`authMiddleware`)** — _Action:_ Call protected APIs (`/api/users/profile`, `/api/accounts/list/all`, `/api/emails/list`, `/api/feedback`, `DELETE /api/users/me`) with no/invalid JWT. _Expected:_ Every endpoint rejects with `401 Unauthorized`.
  - [x] Pass
  - [ ] Fail
- **TC-BE-SEC-05 · Multi-Tenant IDOR Isolation** — _Action:_ As User A, supply User B's `accountId`, `emailId`, `thread`, `stagedAttachmentId` (`compose`), `draftId`, or `folderId`. _Expected:_ Every attempt throws `403 ForbiddenError` (including `EmailWriteService.resolveStagedAttachments` `BUG-V12-02`).
  - [x] Pass
  - [ ] Fail
- **TC-BE-SEC-06 · Rate Limiters (`rate-limit.config.ts`)** — _Action:_ Exceed threshold on `feedbackRateLimiter` (`> 5 / 15m`), `clientErrorRateLimiter` (`> 20 / 15m`), `syncRateLimiter`, `composeRateLimiter`, `authRateLimiter`, `defaultApiRateLimiter`. _Expected:_ Returns structured `429 RateLimitError` JSON envelope with `RateLimit-*` headers and retry guidance.
  - [x] Pass
  - [ ] Fail

### 4.2 Accounts, OAuth 2.0, Encryption & Background Queues (`BullMQ`)

- **TC-BE-ACC-01 · OAuth Connect & Callback (`/accounts/connect/:provider`, `/callback/:provider`)** — _Action:_ Complete Gmail & Outlook OAuth flow; inspect `db.accounts` in MongoDB & `GET /api/accounts/list/all`. _Expected:_ `accessToken` & `refreshToken` stored AES-256-GCM encrypted in DB; HTTP response omits tokens (`SanitizedAccount`).
  - [x] Pass
  - [ ] Fail
- **TC-BE-ACC-02 · `SyncWorker` (`sync.worker.ts`, `sync-account.processor.ts`)** — _Action:_ Trigger `GET /api/accounts/sync/:accountId` and `GET /api/accounts/sync-all`; inspect Redis queues + `db.syncjobs` + `db.accountmetrics`. _Expected:_ `SyncJob` tracks start/completion/duration/`emailsAdded`; `AccountMetrics` updates unread/sent/total counts; incremental delta sync skips duplicates.
  - [x] Pass
  - [ ] Fail
- **TC-BE-ACC-03 · Repeatable Auto-Sync (`scheduler.service.ts`)** — _Action:_ Enable auto-sync (`PATCH /api/accounts/settings/:accountId`, e.g., 5 min); inspect BullMQ repeatable jobs. _Expected:_ Registers/updates repeatable job in `sync-account` queue; stops cleanly when account disabled or removed.
  - [x] Pass
  - [ ] Fail
- **TC-BE-ACC-04 · `TokenRefreshWorker` (`token-refresh.worker.ts`)** — _Action:_ Enqueue / wait for expiring token refresh (`refresh-token` queue). _Expected:_ Refreshes Gmail/Outlook access token seamlessly without corrupting concurrent sync jobs.
  - [x] Pass
  - [ ] Fail
- **TC-BE-ACC-05 · EventBus (`event-bus.ts`)** — _Action:_ Monitor logs during account sync completion. _Expected:_ Publishes `email:created` and `email:batch:synced`; `EmailBatchSyncedHandler` enqueues `ai-processing` jobs automatically.
  - [x] Pass
  - [ ] Fail
- **TC-BE-ACC-06 · Upstream Revoke & Account Delete (`DELETE /api/accounts/:accountId`)** — _Action:_ Delete a connected Gmail & Outlook account; inspect MongoDB + R2. _Expected:_ Calls `GmailProvider.revokeAccess` (`OAUTH_REVOKE_URI`) / `OutlookProvider.revokeAccess`, deletes repeatable schedule, purges emails/folders/drafts/syncjobs/aijobs/metrics/staged R2 objects.
  - [x] Pass
  - [ ] Fail

### 4.3 AI Pipeline & Token Telemetry (`ai-processing` Queue + On-Demand API)

- **TC-BE-AI-01 · `AIProcessingWorker` (`ai.worker.ts`) & Consent Gate** — _Action:_ Sync new emails with AI enabled vs AI disabled (`enabled: false`) vs excluded `accountId`. _Expected:_ Enabled accounts classify `aiCategory` + `aiPriority` via `GeminiAiProvider` (or `NoopAiProvider` in CI); disabled/excluded accounts record `SKIPPED` without calling Gemini.
  - [x] Pass
  - [ ] Fail
- **TC-BE-AI-02 · `db.aijobs` Background Telemetry** — _Action:_ Inspect `db.aijobs` after `ai-processing` jobs complete/fail. _Expected:_ `bullJobId` sparse unique index populated; `tokenUsage` (`inputTokens`, `outputTokens`, `totalTokens`), `modelName`, `processingDurationMs`, `status` accurately recorded.
  - [x] Pass
  - [ ] Fail
- **TC-BE-AI-03 · On-Demand AI APIs (`GET /api/ai/summary/:emailId`, `/suggestions/:emailId`)** — _Action:_ Request summary & reply suggestions for owned email; inspect `db.aijobs`. _Expected:_ Returns structured summary & 2–3 tone suggestions; writes `ON_DEMAND_SUMMARY` / `ON_DEMAND_SUGGESTIONS` `AiJob` doc safely (telemetry failure never breaks response).
  - [x] Pass
  - [ ] Fail
- **TC-BE-AI-04 · Gemini `429` / Timeout Resilience** — _Action:_ Simulate Gemini rate limit / 30s timeout. _Expected:_ Maps to `RateLimitError` / `AiProcessingError`, records `RATE_LIMITED` / `FAILED` in `AiJob`, worker remains healthy.
  - [x] Pass
  - [ ] Fail

### 4.4 Mail, R2 Attachments, Drafts, Folders & Dashboard Analytics APIs

- **TC-BE-MAIL-01 · Email Query & Actions (`/emails/list`, `/search`, `/details/:id`, `/thread/:id`, `/star`, `/unread`, `/archive`, `/move`, `/delete`)** — _Action:_ Exercise each endpoint with valid owned email IDs + pagination (`countDocuments`). _Expected:_ Returns accurate paginated totals, decompressed thread bodies, and syncs star/read/archive/move/trash state with Gmail/Outlook.
  - [ ] Pass
  - [ ] Fail
- **TC-BE-MAIL-02 · Attachments (`POST /api/attachments/upload`, `DELETE /attachments/:id`, `GET /emails/attachment/:emailId/:attId`)** — _Action:_ Upload normal file (`<= 25MB`), upload blocked extension (`.exe`/`.sh`/`.js`), upload `> 25MB`, stream email attachment. _Expected:_ Allowed upload persists in Cloudflare R2 + `db.stagedattachments` (24h TTL); blocked/oversized rejected `400`; download streams binary bytes intact.
  - [ ] Pass
  - [ ] Fail
- **TC-BE-MAIL-03 · Compose & Drafts (`POST /emails/compose`, `/drafts/*`, `/drafts/:id/send`)** — _Action:_ Send via Gmail (MIME) & Outlook (both $\le 3$ MB direct & $> 3$ MB chunked session); save/list/update/send/delete drafts. _Expected:_ Upstream delivery succeeds; `cleanupStagedAttachments` deletes R2 objects + DB staging rows after send.
  - [ ] Pass
  - [ ] Fail
- **TC-BE-MAIL-04 · Folders (`/folders/sync/:id`, `POST /folders`, `PATCH /:id`, `DELETE /:id`, `/list`)** — _Action:_ Sync, create, rename, and delete folder/label via API. _Expected:_ Resolves MongoDB `_id` $\leftrightarrow$ `providerFolderId`, syncs upstream provider & `db.folders` consistently.
  - [ ] Pass
  - [ ] Fail
- **TC-BE-MAIL-05 · Analytics (`GET /api/analytics/dashboard`)** — _Action:_ Query dashboard metrics for `all` accounts and single `accountId` across timeframes. _Expected:_ Overview, volume series, top senders, and response-time metrics match stored `Email` documents accurately.
  - [ ] Pass
  - [ ] Fail

### 4.5 Observability, Alerting, Feedback & Database Zero-Error Audit

- **TC-BE-OBS-01 · Client Error Ingestion (`POST /api/observability/client-errors`)** — _Action:_ Submit `ReportClientErrorPayload` twice with identical error signature. _Expected:_ Upserts 1 `db.errorlogs` doc keyed by SHA-256 `fingerprint`, increments `occurrenceCount`, enforces 90-day TTL, strips PII.
  - [ ] Pass
  - [ ] Fail
- **TC-BE-OBS-02 · Maintainer Email Alert Cooldown & Mailer** — _Action:_ Verify Redis `alert:cooldown:<fingerprint>` key and inbox of `EMAIL_ADMIN_ALERT_EMAIL`. _Expected:_ First critical error dispatches 1 HTML-escaped alert email via `MailerFactory` (`Resend`/`SMTP`); repeat occurrences in cooldown window do not spam.
  - [ ] Pass
  - [ ] Fail
- **TC-BE-OBS-03 · In-App Feedback Persistence (`POST /api/feedback`)** — _Action:_ Submit feedback via `/api/feedback` (with HTML chars like `<script>` in title/desc); inspect `db.feedbacks` & `EMAIL_SUPPORT_EMAIL`. _Expected:_ Returns `201` with `feedbackId`; saves `Feedback` doc; alert HTML escapes entities via `escapeHtml`; sets `emailDispatched: true` (or `false` gracefully if mailer fails).
  - [ ] Pass
  - [ ] Fail
- **TC-BE-OBS-04 · Pre-Launch Error Zeroing (`mongosh` + Sentry)** — _Action:_ Run `db.errorlogs.countDocuments({ resolved: false })` & inspect Sentry project issues after resolving all QA bugs. _Expected:_ **Unresolved `db.errorlogs` count === 0** and **0 unresolved Sentry issues**.
  - [ ] Pass
  - [ ] Fail

### 4.6 Users, Profile & GDPR Complete Account Wipe (`DELETE /api/users/me`)

- **TC-BE-GDPR-01 · `DELETE /api/users/me` Confirmation Guard** — _Action:_ Send `DELETE /api/users/me` with `{ "confirmationText": "delete" }`. _Expected:_ Returns `400 BadRequestError` without deleting any records.
  - [x] Pass
  - [ ] Fail
- **TC-BE-GDPR-02 · `DELETE /api/users/me` Full Cascade _(RUN LAST!)_** — _Action:_ Send `DELETE /api/users/me` with `{ "confirmationText": "DELETE" }` for test user; query all MongoDB collections (`users`, `usersettings`, `accounts`, `accountmetrics`, `syncjobs`, `emails`, `folders`, `drafts`, `aijobs`, `stagedattachments`) + R2 + Auth0. _Expected:_ Returns `200`; **0 remaining documents** for that user/accounts in MongoDB, staged R2 objects deleted, upstream OAuth revoked, Auth0 user deleted best-effort.
  - [x] Pass
  - [ ] Fail

### 4.7 Automated CI Build, Type-Check & Test Gates (Final Pre-Tag Gate)

- **TC-CI-01 · `@mailsense/types`: `cd ../mailsense-types && pnpm build && npx tsc --noEmit`** — _Action:_ Verify shared contracts build cleanly for `v1.9.0`. _Expected:_ Exits `0` with zero TypeScript errors.
  - [x] Pass
  - [ ] Fail
- **TC-CI-02 · `Backend`: `cd Backend && npx jest && pnpm lint && pnpm build`** — _Action:_ Run full Jest security/unit suite, ESLint `--max-warnings 0`, and `tsc && tsc-alias`. _Expected:_ `29/29` Jest suites pass, 0 ESLint warnings/errors, clean `dist/` build.
  - [x] Pass
  - [ ] Fail
- **TC-CI-03 · `Frontend`: `cd Frontend && pnpm lint && npx tsc --noEmit && pnpm build`** — _Action:_ Run ESLint, strict `tsc --noEmit`, and `next build --webpack`. _Expected:_ 0 ESLint warnings/errors, 0 TypeScript errors, all static/dynamic App Router routes built cleanly.
  - [x] Pass
  - [ ] Fail
