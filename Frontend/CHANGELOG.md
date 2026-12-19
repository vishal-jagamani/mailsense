# Frontend Changelog

All notable frontend changes for MailSense are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this frontend follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [3.8.0] - 2026-12-19

### Added

- **In-App Feedback Modal & Multi-Entry Triggers (`Frontend/src/features/feedback/`):**
    - Added `FeedbackModalPrefill` & `FeedbackModalStore` (`shared/types/store.types.ts`), `useFeedbackStore` (`shared/store/feedback.store.ts`), and `FEEDBACK_API_ENDPOINTS.SUBMIT` (`shared/api/endpoints.ts`).
    - Implemented boundary error-handled `submitFeedbackRequest` (`feedback.api.ts`), React Query `useSubmitFeedbackMutation` (`feedback.mutations.ts`), `FEEDBACK_CATEGORY_OPTIONS` / `FEEDBACK_LIMITS` (`feedback.constants.ts`), `validateFeedbackForm` (`feedback.utils.ts`), and accessible `FeedbackModal.tsx` & `FeedbackForm.tsx` with automatic page/app-version/`traceId` diagnostics plus `mailto:${SUPPORT_EMAIL}` and GitHub Issues fallback links.
    - Mounted `<FeedbackModal />` globally inside `Frontend/src/shared/providers/index.tsx` and wired launch triggers into `NavUser` (`About & Privacy` + `Feedback & Support`), `AboutFooter.tsx` (`Send Feedback / Report Bug`), and `ErrorFallback.tsx` (`Report Issue` prefilling `BUG_REPORT` and `traceId`).
- **Privacy-First Google Analytics 4 Integration (`Frontend/src/shared/analytics/`):**
    - Added `GA_MEASUREMENT_ID`, `SUPPORT_EMAIL`, and `GITHUB_REPO_URL` configuration constants (`Frontend/src/config/config.ts`), strict non-PII `GaEventName` / `GaEventParams` / `GtagFunction` & global `Window.gtag` contracts (`shared/types/analytics.types.ts`), `ga.utils.ts` (`trackGaEvent`, `trackGaPageView`), and conditional `<GoogleAnalytics />` script/pageview component (`GoogleAnalytics.tsx`, mounted in `Frontend/src/app/layout.tsx`) enforcing regex ID validation (`/^G-[A-Z0-9]+$/i`), duplicate initial-mount pageview suppression (`hasMountedRef`), `anonymize_ip: true`, and disabled Google Signals/ad personalization.
    - Instrumented privacy-safe `trackGaEvent` calls in `LoginCard.tsx` (`login_initiated`), `useConnectAccount.ts` (`account_connected`), `ai.queries.ts` (`ai_feature_used`), `feedback.mutations.ts` (`feedback_submitted`), and `ErrorBoundary.tsx` (`client_error_captured`).

- **Shared Onboarding Empty State & Multi-Feature Adoption:**
    - Added reusable `Frontend/src/shared/components/EmptyState.tsx` (`EmptyStateProps`) and shared `AccountsHookState` in `Frontend/src/shared/types/component.types.ts`, replacing `features/analytics/components/dashboard-empty-state/index.tsx`.
    - Integrated connected-account empty-state rendering across `features/analytics/pages/index.tsx`, `features/drafts/` (`useDraftsPage.ts`, `pages/index.tsx`, `types/index.ts`), `features/folders/` (`useFoldersPage.ts`, `pages/index.tsx`), and `features/inbox/` (`use-inbox-page/index.ts`, `useInboxPageData.ts`, `pages/index.tsx`, `email-hooks.types.ts`).
- **Modular Settings About Architecture & UI Refinements:**
    - Decomposed `Frontend/src/features/settings/pages/about/index.tsx` into `AboutHeader.tsx`, `AboutBody.tsx`, and `AboutFooter.tsx` (`features/settings/components/about/`), backed by centralized `SETTINGS_ABOUT_LABELS` (`shared/constants/messages.ts`) and `APP_VERSION` / `GITHUB_REPO_URL` (`Frontend/src/config/config.ts`).
    - Updated `LoginCard.tsx` responsive card sizing (`w-full max-w-md`) cleanly around legal footer links.
- **Public Legal Routes & Consent UI:**
    - Added publicly accessible Next.js App Router pages `Frontend/src/app/privacy/page.tsx` and `Frontend/src/app/terms/page.tsx` backed by shared `LegalDocumentLayout` (`Frontend/src/shared/components/legal/LegalDocumentLayout.tsx`), centralized legal sections (`Frontend/src/shared/constants/legal.ts`), and named props (`LegalSectionItem`, `LegalPageLayoutProps` in `Frontend/src/shared/types/component.types.ts`).
    - Whitelisted `/privacy` and `/terms` in `Frontend/src/middleware.ts` `publicPaths`, added `ROUTES.PRIVACY`, `ROUTES.TERMS`, and `ROUTES.SETTINGS_ABOUT` in `shared/constants/routes.ts`, and added legal trust disclosures (`LEGAL_LABELS`) with `/privacy` & `/terms` links to `LoginCard.tsx`.
- **Settings About Tab & GDPR Account Deletion Flow:**
    - Added `Frontend/src/features/settings/pages/about/index.tsx` mounted in `Frontend/src/features/settings/pages/index.tsx` (replacing `AboutSettingsStub.tsx`) displaying application version, GitHub link, security & AI privacy guarantees, OAuth revocation guidance, and legal links.
    - Added `SETTINGS_API_ENDPOINTS.DELETE_ME` (`endpoints.ts`), `deleteUserAccount` (`settings.api.ts`), and `useDeleteUserAccountMutation` (`settings.mutation.ts`) with full React Query cache & Zustand state cleanup and Auth0 logout redirect.
    - Upgraded `Frontend/src/features/settings/components/profile/AccountDeletionModal.tsx` with typed `"DELETE"` confirmation input and centralized copy (`USER_ACCOUNT_DELETION_LABELS`).
- **Root Global Error Boundary & Client Crash Bridge:**
    - Added Next.js App Router `Frontend/src/app/global-error.tsx` capturing fatal root layout errors to Sentry and backend observability storage with `traceId`.
    - Added isolated `reportClientError` Axios helper (`Frontend/src/shared/api/observability.api.ts`, re-exported via `shared/api/index.ts`) and centralized `OBSERVABILITY_API_ENDPOINTS.CLIENT_ERRORS` (`shared/api/endpoints.ts`) without Auth0 token coupling so unauthenticated/pre-login errors report reliably.
    - Wired `dispatchClientErrorReport` in `Frontend/src/shared/components/ErrorBoundary.tsx` across `showBoundary`, `handleError`, and `handleRejection`.
- **SEO, Social Preview & Robots Infrastructure (Phase 1):**
    - Added centralized SEO metadata constants (`Frontend/src/shared/constants/seo.ts`) wired into `Frontend/src/app/layout.tsx`.
    - Added `Frontend/src/app/robots.ts`, `Frontend/src/app/sitemap.ts`, and social preview asset `Frontend/src/app/opengraph-image.png`.
- **Attachment Staging Client & Settings About Slot (Phase 1):**
    - Added `Frontend/src/features/emails/api/attachment.api.ts` and `attachment.mutations.ts` separating attachment upload/delete network calls cleanly from hooks.
    - Added `AboutSettingsStub.tsx` (`Frontend/src/features/settings/components/about/AboutSettingsStub.tsx`) and `about` tab slot in Settings.

### Changed

- **Attachment Preview/Download Reliability & On-Demand AI Summary:** Upgraded `AttachmentPreview.tsx` (`createPortal`, `Escape`/backdrop close, `onError` fallback toast), `AttachmentList` `Blob` lifecycle cleanup, RFC 5987 `filename*` parsing in `utils/attachments.ts`, and dedicated param interfaces (`PreviewAttachmentState`, `DownloadAttachmentParams`, `PreviewAttachmentParams` in `email-component.types.ts`); switched `EmailAiSummaryCard.tsx` and `useSummarizeThreadQuery` (`ai.queries.ts`) to explicit on-demand generation.
- **Compose Recipient Search, Drafts & Navigation Refinements:** Extracted `use-compose-email-header`, persisted draft attachments cleanly in `useAutoSaveDraft` and `useComposeEmailDraftActions`, filtered disabled accounts in `AppSidebar`, invalidated `EMAIL_QUERY_KEYS.all` across account enable/remove and unread mutations, fixed `useEmailMenuBarOptions` + `useEmailsPage` unread return redirect, enabled `/` search shortcut (`useEvaluateKeyPress`), canonicalized `/settings` tab redirects + breadcrumbs (`settings/pages/index.tsx`), added empty-mailbox states across `/inbox`, `/inbox/[account]`, and `/folders/[folder]`, and added `showConnectAccountCTA` gating on `EmptyState`.
- **Client Sentry Instrumentation Migration & Release Sync (Phase 1):** Migrated `Frontend/sentry.client.config.ts` to Next.js App Router `Frontend/src/instrumentation-client.ts`, updating release tags from `'3.2.0'` to `'3.8.0'` across `instrumentation-client.ts`, `frontend.manager.ts`, and `sentry-frontend.provider.ts`.
- **Settings Deep-Linking & Sidebar Cleanup (Phase 1):** Fixed `/settings/[setting]` tab routing in `Frontend/src/features/settings/pages/index.tsx` to honor active route params (`value={activeTab}`), and replaced placeholder `'shadcn'`/`'CN'` labels and removed commented JSX blocks in `sidebar.constants.ts` and `nav-user.tsx`.
- **Custom Hook Boundary Hygiene (Phase 1):** Removed prohibited `try/catch` blocks in `useDashboardPage.ts`, `useDraftsPage.ts`, and `useComposeEmailAttachments.ts`; replaced `console.error` calls with `trackUserAction` in `use-email-keyboard-shortcuts/index.ts` and `PageHeader.tsx`.
- **Release & Contract Sync (`v3.8.0` / `@mailsense/types@^1.9.0`):** Bumped `mailsense` Frontend package to `3.8.0` and transitioned `@mailsense/types` in `Frontend/package.json` from local link to published npm package `^1.9.0`.

## [3.7.0] - 2026-11-24

### Added

- **Shared AI Contract Integration:** Synchronized `@mailsense/types` v1.8.0 contracts for email AI classifications, priority triage levels, thread summarization, and suggested reply types in preparation for AI interface features.
- **AI REST Client & React Query Hooks (Phase 3):**
    - Added centralized AI endpoints in `Frontend/src/shared/api/endpoints.ts` (`AI_API_ENDPOINTS.SUMMARY`, `AI_API_ENDPOINTS.SUGGESTIONS`).
    - Added query key factories in `Frontend/src/shared/api/query-keys.ts` (`AI_QUERY_KEYS`).
    - Implemented `fetchEmailThreadSummary` and `fetchSuggestedReplies` in `Frontend/src/features/emails/api/ai.api.ts`.
    - Implemented `useSummarizeThreadQuery` and `useSuggestedRepliesQuery` in `Frontend/src/features/emails/api/ai.queries.ts`.
- **AI & Privacy Settings Management (Phase 4):**
    - Centralized `SETTINGS_API_ENDPOINTS.USER_AI_SETTINGS` and `SETTINGS_QUERY_KEYS.USER_AI_SETTINGS`.
    - Added `AI & Privacy` tab to `SETTINGS_OPTIONS` with `Sparkles` icon and `AI_FEATURE_ITEMS` metadata in `Frontend/src/shared/constants/settings.ts`.
    - Centralized label and privacy copy in `USER_AI_SETTINGS_LABELS` (`Frontend/src/shared/constants/messages.ts`).
    - Added `fetchUserAiSettings` and `updateUserAiSettings` in `Frontend/src/features/settings/api/settings.api.ts`.
    - Added `useGetAiSettingsQuery` in `settings.queries.ts` and `useUpdateAiSettingsMutation` in `settings.mutation.ts`.
    - Created dedicated TypeScript types in `Frontend/src/features/settings/types/ai-settings.types.ts`.
    - Implemented `useAiSettings` custom hook managing optimistic toggles and multi-account exclusion state.
    - Implemented modular, streamlined UI components in `Frontend/src/features/settings/components/ai/` (`GlobalAiToggleCard.tsx`, `AiFeatureTogglesCard.tsx`, `PerAccountAiExclusionCard.tsx`) using semantic div/p layout elements.
    - Added AI settings page view in `Frontend/src/features/settings/pages/ai/index.tsx` and mounted in Settings tabs.
- **AI Inbox & Conversation Thread UI Integration (Phase 5):**
    - Created smart visual indicators in `Frontend/src/features/emails/components/ai/`:
        - `CategoryBadge.tsx`: Displays color-coded category labels (Work, Personal, Finance, Social, Promotions, Updates, General) with dark mode border styling.
        - `PriorityFlag.tsx`: Visual priority indicator flagging Critical, High, and Low urgency levels with semantic alert colors.
    - Defined `CATEGORY_STYLES` palette mapping in `Frontend/src/shared/constants/email.ts`.
    - Integrated `CategoryBadge` and `PriorityFlag` into `EmailListTable.tsx` across desktop table columns and mobile card views.
    - Added one-click "Priority" inbox quick filter button in `EmailListHeader.tsx` to instantly isolate urgent correspondence.
    - Added AI Category and AI Priority dropdown options into `useInboxPageFilters.ts` and integrated into `useInboxPageData.ts`.
    - Implemented interactive AI conversation components in `Frontend/src/features/emails/components/ai/`:
        - `EmailAiSummaryCard.tsx`: Collapsible summary card rendering executive summary, key takeaways, and action items with on-demand regenerate triggers.
        - `SuggestedRepliesBar.tsx`: Contextual reply chip selector with formal, casual, and concise tone badges and single-click composer prefill.
    - Integrated `EmailAiSummaryCard` and `SuggestedRepliesBar` into `ThreadView` and single-message `EmailPage`.

## [3.6.1] - 2026-11-17

### Changed

- **Attachment Image Preview Rendering:** Updated `AttachmentPreview.tsx` (`src/features/emails/components/attachments/AttachmentPreview.tsx`) to use native `<img>` with ESLint suppression instead of `next/image` to reliably render dynamic object blob URLs and remote presigned S3/R2 attachment URLs without domain whitelist constraints.

### Fixed

- **Filter Modal List Reconciliation:** Fixed adjacent JSX expression structure in `FilterModal.tsx` (`src/shared/components/utils/FilterModal.tsx`) by wrapping mapped items in `<React.Fragment key={item.id}>`, ensuring valid JSX and stable React key reconciliation.

## [3.6.0] - 2026-11-15

### Added

- **Attachment Binary Download API:** Added `downloadAttachment` in `Frontend/src/features/emails/api/email.api.ts` wrapping `axiosClient` with `responseType: 'blob'` and strongly-typed `Promise<Blob>` return.
- **Account Folder Synchronization API:** Added `syncAccountFolders` client method in `Frontend/src/features/folders/api/folder.api.ts` to trigger on-demand folder sync with connected providers.
- **Dedicated Hook & Mutation Types (Zero Inline Types Standard):**
    - Created `UpdateFolderMutationVariables` in `Frontend/src/features/folders/types/folders.types.ts` for typed folder update mutations.
    - Created named state and return interfaces in `Frontend/src/features/emails/types/email-ui.types.ts`: `EmailsPageAccountState`, `EmailsPageEmailState`, `EmailsPageThreadState`, `EmailsPageUnreadOperationState`, `EmailsPageSetterState`, and `UseEmailsPageReturnParams`.
    - Created feature types: `EnableAccountPayload`, `UpdateAccountSettingsPayload`, and `UpdateAccountSettingsVariables` in `Frontend/src/features/accounts/types/index.ts`.
    - Created inbox query/mutation types: `SearchEmailPayload` and `DeleteEmailPayload` in `Frontend/src/features/inbox/types/index.ts`.
    - Created settings mutation types: `ChangePasswordPayload` in `Frontend/src/features/settings/types/index.ts`.
    - Created shared component and constant types: `PageHeaderProps` in `Frontend/src/shared/types/component.types.ts`, and `VolumeChartSeries`, `DateRangeOption`, and `SettingOption` in `Frontend/src/shared/types/constants.types.ts`.
    - Created App Router page parameter interfaces in `Frontend/src/shared/types/pages.types.ts`: `RootLayoutProps`, `AccountsPageParams`, `EmailPageParams`, `FoldersPageParams`, `SettingsPageParams`, `AccountsPageProps`, `EmailPageProps`, `FoldersPageParam`, and `SettingsPageProps`.
    - Created shared Zustand store types in `Frontend/src/shared/types/store.types.ts`: `AuthState`, `ThemeState`, `BreadcrumbItem`, `BreadcrumbStore`, and `ComposeEmailPopupStore`.
    - Refactored sidebar types in `Frontend/src/shared/types/sidebar.types.ts`: `NavSubItem`, `NavMainItem`, `SidebarUser`, `SidebarProject`, `SidebarTeam`, `SidebarData`, `NavMainProps`, `NavProjectsProps`, `NavTeamsProps`, and `NavUserProps`.
- **Modular Custom Hook Subdirectory Architecture:**
    - Decomposed monolithic `useComposeEmail` into focused sub-hooks under `Frontend/src/features/emails/hooks/use-compose-email/`: `useComposeEmailDraftActions`, `useComposeEmailAttachments`, and `useComposeEmailActions` with composite facade `index.ts`.
    - Decomposed monolithic `useEmailActions` into focused sub-hooks under `Frontend/src/features/emails/hooks/use-email-actions/`: `useEmailSelection`, `useSingleEmailActions`, `useBatchEmailOperations`, and `useEmailActionsState` with composite facade `index.ts`.
    - Modularized `useEmailKeyboardShortcuts` into `useEvaluateKeyPress` helper hook under `Frontend/src/features/emails/hooks/use-email-keyboard-shortcuts/` with barrel export `index.ts`.
    - Modularized `useMoveToFolderDropdown` into focused hook directory `Frontend/src/features/emails/hooks/use-move-to-folder-dropdown/` with barrel export `index.ts`.
    - Decomposed monolithic `useInboxPage` into focused sub-hooks under `Frontend/src/features/inbox/hooks/use-inbox-page/`: `useInboxData` and `useInboxRefresh` with composite facade `index.ts`.
    - Modularized `useInboxEmailMenuBarOptions` into dedicated sub-directory `Frontend/src/features/inbox/hooks/use-inbox-email-menubar-options/` with barrel export `index.ts`.
- **Dedicated Hook & Component Type Contracts:**
    - Created `Frontend/src/features/emails/types/email-component.types.ts` (`MoveToFolderDropdownProps`).
    - Created `Frontend/src/features/emails/types/email-hooks.types.ts` (`UseComposeEmailDraftActions`, `UseComposeEmailActionsParams`, `UseComposeEmailAttachmentsParams`, `UseEvaluateKeyPressParams`, `EvaluateKeyPressParams`).
    - Created centralized barrel export in `Frontend/src/features/emails/types/index.ts` re-exporting component, hook, and UI contracts.
- **Entities Directory Consolidation & Modularization:**
    - Consolidated redundant `Frontend/src/entities/` directory directly into domain feature modules.
    - Relocated `AccountProviderIcon.tsx` to `Frontend/src/features/accounts/components/AccountProviderIcon.tsx`.
    - Relocated `FormatEmailFromString.tsx` to `Frontend/src/features/emails/components/FormatEmailFromString.tsx`.
    - Relocated provider icon mappings to centralized `Frontend/src/shared/constants/accounts.ts`.
- **Comprehensive Dedicated Feature Types:**
    - Added `accounts-api.types.ts`, `accounts-components.types.ts`, and `accounts-hooks.types.ts` in `Frontend/src/features/accounts/types/`.
    - Added `email-api.types.ts` in `Frontend/src/features/emails/types/`.
    - Added `folders-components.types.ts` in `Frontend/src/features/folders/types/`.
    - Added `inbox-components.types.ts` in `Frontend/src/features/inbox/types/`.
    - Added `settings-api.types.ts` and `settings-component.types.ts` in `Frontend/src/features/settings/types/`.
    - Added `hooks.types.ts` and `utils.types.ts` in `Frontend/src/shared/types/`.
- **Specialized Mutation Architecture (`REFACTOR-V14-04`):** Decomposed `email.mutations.ts` into `email-status.mutations.ts`, `email-folder.mutations.ts`, and `email-write.mutations.ts` with composite barrel re-export in `email.mutations.ts`.
- **Folder Filter State Hook (`REFACTOR-V14-06`):** Extracted `useFolderFilterState.ts` from `use-move-to-folder-dropdown/index.ts`, isolating selection resolution and account filtering.
- **Dictionary-Driven Keyboard Evaluation (`REFACTOR-V14-08`):** Refactored switch ladder in `useEvaluateKeyPress.ts` to `KEY_ACTIONS` dictionary table, reducing lines to 77 and cyclomatic complexity to $\le 5$.
- **Dedicated Hook Types:** Added `UseFolderFilterStateParams`, `UseFolderFilterStateReturn`, and `EvaluateKeyPressActionHandler` in `email-hooks.types.ts`.

### Removed

- **Dead Code Cleanup (`STRUCT-V14-02`):** Purged redundant `useInboxPage.ts` and empty stub `useInboxPageActions.ts`.

### Changed

- **Inbox Hook Modernization (`BUG-V14-06`):** Refactored `use-inbox-page/index.ts` into a clean 104-line hook coordinating sub-hooks cleanly without any `/* eslint-disable */` file suppressions.

- **Shared Utilities Modularization & Lib Cleanup:** Relocated Tailwind CSS merge helper from `Frontend/src/lib/utils.ts` to `Frontend/src/shared/utils/cn.ts` with centralized barrel export `Frontend/src/shared/utils/index.ts`. Updated all 25 UI primitives (`Frontend/src/shared/ui/*.tsx`), `app-sidebar.tsx`, `components.json`, and feature utilities (`useConnectAccount`, `EmailVolumeChart`, `DraftListTableBody`) to import `cn` and shared utility helpers from `@shared/utils`. Retained `Frontend/src/lib/auth0.ts` as the sole server client configuration for Next.js Auth0 integration.
- **Zero Type Declarations in Source Files:** Eliminated all local `interface`, `type`, and `enum` declarations from components, custom hooks, and pages across the frontend, strictly enforcing dedicated `*.types.ts` files with ESLint AST `no-restricted-syntax` rules.
- **Path Aliases Cleanup:** Removed deprecated `@entities/*` path alias from `Frontend/tsconfig.json`.

- **Thread Query Resilience:** Enhanced `useGetThreadQuery` in `Frontend/src/features/emails/api/email.queries.ts` with a retry predicate that immediately stops retries on `403 Forbidden` or `404 Not Found` responses, preventing unnecessary network traffic on missing or unauthorized conversation threads.
- **Folder Mutation Typing:** Refactored `useUpdateFolderMutation` in `Frontend/src/features/folders/api/folder.mutation.ts` to consume `UpdateFolderMutationVariables`, eliminating inline object types.
- **Emails Page Hook Typing:** Refactored `useEmailsPage` in `Frontend/src/features/emails/hooks/useEmailsPage.ts` to use `UseEmailsPageReturnParams` imported from `email-ui.types.ts`, removing local inline interface definitions.
- **ESLint Zero-Error Remediation:** Resolved all ESLint errors across the frontend codebase to achieve **0 errors**.
- **ESLint Zero-Warning Remediation:** Resolved all ESLint warnings across components and custom hooks, achieving **0 errors, 0 warnings** with `--max-warnings 0` standards.
- **Type Deduplication & Contract Cleanliness:** Consolidated `MoveToFolderDropdownProps` into `email-component.types.ts`, removing duplicate interface declaration from `email-ui.types.ts`.
- **Strict Return Typing in Error Utilities:** Added explicit `: FormattedClientError` return type signatures to `DefaultError` and `ErrorInstance` in `Frontend/src/shared/api/errors.ts`.
- **Full Hook Barrel Exports:** Expanded `Frontend/src/features/emails/hooks/index.ts` to export all feature hooks (`useEmailsPage`, `useComposeEmail`, `useEmailMenuBarOptions`, `useEmailKeyboardShortcuts`, `useEmailActions`, `useMoveToFolderDropdown`, `useEmailListState`, `useEmailPagination`).
- **Empty Catch Block Removal:** Cleaned up empty/silent catch blocks across `ErrorBoundary.tsx`, `api/client.ts`, `frontend.manager.ts`, `session.tracker.ts`, and monitoring providers, ensuring errors propagate or are handled explicitly.
- **Strict Inline Types Elimination:** Eliminated inline object type declarations across Next.js app router pages, components, hooks, stores, and constants.

## [3.5.0] - 2026-10-15

### Added

- **Hook Extraction & Bulk Action Deduplication (`UI-REFACTOR-01`):** Added `useEmailActions` custom hook in `Frontend/src/features/emails/hooks/useEmailActions.ts`, extracting and unifying bulk email selection, starring, marking unread, archiving, and deletion orchestration across `useInboxPage` and `useFolderEmailListPage`.
- **Folder Card Modularization (`UI-REFACTOR-02`):** Decomposed `FolderCard.tsx` into modular sub-components `FolderCardHeader` and `FolderCardActions` under `Frontend/src/features/folders/components/`.
- **Explicit Component Naming:** Replaced nested anonymous component directory `Frontend/src/features/folders/components/folder-email-list-header/index.tsx` with explicit component file `Frontend/src/features/folders/components/FolderEmailListHeader.tsx`.

### Changed

- **Shared Type Contracts (@mailsense/types v1.6.0):** Integrated `@mailsense/types` `1.6.0`, consuming strictly normalized `string[]` arrays for `to`, `cc`, and `bcc` recipient fields across email cards, thread conversation views, search result items, and compose recipient chips.
- **Directory Standardization:** Renamed `Frontend/src/features/composeEmail` to strictly kebab-case `Frontend/src/features/compose-email`.
- **Account Mutation Typing:** Updated account settings mutation hooks to use dedicated `UpdateAccountSettingsRequest` interface from `@mailsense/types`.

## [3.4.0] - 2026-09-27

### Added

- **Optimistic UI Rollbacks (`UI-NEXT-01`):** Enhanced email mutations (`starEmail`, `unreadEmail`, `moveEmails`) in `Frontend/src/features/emails/api/email.mutations.ts` with React Query `onMutate` cache snapshots and contextual error recovery toasts (`sonner`), guaranteeing automatic state restoration to the pre-mutation snapshot upon network or server failures.
- **Keyboard Navigation & Shortcuts Engine (`UI-NEXT-02`):**
    - Added `useEmailKeyboardShortcuts` hook in `Frontend/src/features/emails/hooks/useEmailKeyboardShortcuts.ts` with `isInputElement` focus guards in `Frontend/src/features/emails/utils/emails.ts`, supporting `j`/`k` (cursor move), `Enter`/`o` (open email), `s` (star), `u` (unread), `e` (archive), `Delete`/`Backspace` (trash), `c` (compose), `/` (search focus), and `?` (shortcuts cheat-sheet dialog).
    - Fully wired `useEmailKeyboardShortcuts` into `useInboxPage` and `useFolderEmailListPage`, connecting keyboard actions directly to React Query mutations (`starEmail`, `unreadEmail`, `archiveEmail`, `deleteEmail`), composer modal (`openCompose`), and page navigation (`router.push`).
    - Implemented complete bulk operations parity across keyboard shortcuts and mouse actions: when checkboxes are selected (`selectedEmails.length > 0`), shortcuts (`s`, `u`, `e`, `Delete`/`Backspace`) and toolbar options in `EmailMenuBarOptions` apply across all selected emails simultaneously, update local UI state optimistically, show contextual count toasts (e.g. `X emails starred / marked as unread / archived / deleted`), send all selected IDs in mutation payloads, and reset selections cleanly.
    - Added delete confirmation parity via `DeleteModal` (`Frontend/src/features/emails/components/DeleteModal.tsx`): clicking the trash icon in `EmailListTable` or `EmailMenuBarOptions`, or pressing `Delete`/`Backspace` opens the confirmation dialog with pluralized count titles/descriptions, supporting full window capture key navigation (`Enter` to confirm deletion and `Escape` to cancel and close).
    - Enhanced `useInboxEmailMenuBarOptions` and `MoveToFolderDropdown` with `allEmails` support, archive option, and count-based toast feedback for consistent parity.
    - Added visible active-row cursor focus ring (`ring-2 ring-primary ring-inset`) and automatic smooth scrolling (`scrollIntoView`) in `Frontend/src/features/inbox/components/EmailListTable.tsx` via `focusedIndex`.
    - Added `id="email-search-input"` to `Frontend/src/shared/components/inputs/SearchHeader.tsx` to ensure pressing `/` instantly focuses the search input.
    - Added accessible `Keyboard` shortcut trigger buttons in `EmailListHeader`, `FolderEmailListHeader`, and `AccountInboxPage` toolbars, and integrated `<KeyboardShortcutsModal />` in all inbox and folder view pages.
- **Accessible Shortcuts Modal:** Integrated `KeyboardShortcutsModal` in `Frontend/src/features/emails/components/KeyboardShortcutsModal.tsx` presenting organized keybinding categories (Navigation, Actions, Composer & Search) styled with accessible Radix primitives and centralized constants (`DEFAULT_KEYBOARD_SHORTCUT_GROUPS`).
- **Entity Type Definitions:** Created `@entities/email` (`model/email.types.ts`) consolidating mutation parameter, mutation context, keyboard shortcut hook parameters, and modal props interfaces.
- **Email Service Compatibility (`ARCH-NEXT-01`):** Verified full backward compatibility of all email endpoints, query hooks, and mutation payloads with backend CQRS decomposition (`EmailReadService`, `EmailWriteService`, `EmailService` facade).
- **Centralized Attachment Endpoint:** Updated `Frontend/src/features/emails/utils/attachments.ts` to consume centralized `EMAILS_API_ENDPOINTS.ATTACHMENT(emailId, attachmentId)` from `Frontend/src/shared/api/endpoints.ts` for file download and preview requests.
- **Rate Limit (HTTP 429) Handling:** Enhanced `extractApiError` in `Frontend/src/shared/api/errors.ts` to recognize HTTP 429 rate limit responses, extracting countdown advice (`retryAfter`) and surfacing user-friendly messages requesting the user to wait before retrying.

### Fixed

- **ErrorBoundary & Bulk API Resilience:** Resolved issue where an archive HTTP 500 or async rejection triggered the full-screen `ErrorBoundary` component. Removed visual error state triggering from `window.onunhandledrejection` in `ErrorBoundary.tsx` (routing rejections to monitoring instead), and standardized `useInboxPage`, `useFolderEmailListPage`, and `useInboxEmailMenuBarOptions` on React Query's `.mutate()` with `onError` handlers, displaying polite sonner toasts advising the user to _"Please retry in some time"_ while rolling back optimistic UI state and refetching data to maintain synchronization.

## [3.3.0] - 2026-09-26

### Fixed

- Fixed BUG-10 (Email ID Decoupling): Eliminated `email.providerMessageId` from UI state and selection tables; `EmailListTable`, `useEmailsPage`, `EmailMenuBarOptions`, and `MoveToFolderDropdown` now strictly use MongoDB `_id` (`email._id`) for selection, detail routing, checkboxes, trash actions, and DOM IDs.
- Fixed BUG-12 (Folder ID Decoupling): Switched all folder UI actions from `providerFolderId` to canonical MongoDB `_id` (`folder._id` / `folder.id`) in `MoveToFolderDropdown`, `FolderCardHeader`, `FolderCardActions`, `FolderCard`, `useFolderEmailListPage`, and `useInboxPage`.
- Fixed BUG-05 (Hardcoded Environment URL): Replaced hardcoded `http://localhost:3000/auth` URL in `Frontend/src/shared/api/client.ts` with configurable `AUTH_API_BASE_URL` from `Frontend/src/config/config.ts`.

### Changed

- Standardized client-side API error unwrapping in `Frontend/src/shared/api/errors.ts` and Axios interceptor in `Frontend/src/shared/api/client.ts` to consistently parse structured backend domain error fields (`errorCode`, `description`, `suggestedAction`, `traceId`) for React Query mutations, UI toasts, and error recovery screens.
- Consolidated fragmented email query keys (`EMAILS`, `EMAIL_FILTERS`, `QUERY_KEYS.EMAIL`) into a strongly-typed hierarchical key factory `EMAIL_QUERY_KEYS` in `Frontend/src/shared/api/query-keys.ts`, maintaining backwards-compatible exports.
- Refactored `email.queries.ts`, `inbox.queries.ts`, `email.mutations.ts`, `inbox.mutations.ts`, and `draft.mutations.ts` to use `EMAIL_QUERY_KEYS` for deterministic cache invalidations across email, inbox, and draft operations.

## [3.2.0] - 2026-09-14

### Added

- Added React Error Boundary functional component (`Frontend/src/shared/components/ErrorBoundary.tsx`):
    - Wrapped root application tree in `Frontend/src/shared/providers/index.tsx` with `ErrorBoundary`.
    - Added sleek fallback UI displaying user-friendly error guidance, detailed stack trace disclosure, "Try Again" recovery action, and single-click "Copy Trace ID" button.
    - Added `useErrorBoundary` hook for triggering boundary catches from async callbacks.
- Added Distributed Tracing & User Context Interceptors (`Frontend/src/shared/api/client.ts`):
    - Request interceptor attaches `X-Trace-Id` (generating UUID v4 when missing) and forwards user context headers (`X-User-Id`, `X-User-Email`, `X-User-Name`) from `useAuthStore`.
    - Response error interceptor extracts `X-Trace-Id` and parses backend `error.response?.data?.error?.traceId` into typed `AxiosApiError`.
- Added Sentry Next.js Integration & Client Configuration:
    - Installed `@sentry/nextjs` (`^10.74.0`) and wrapped Next.js build configuration with `withSentryConfig` in `Frontend/next.config.ts`.
    - Added `Frontend/sentry.client.config.ts` initializing client telemetry with distributed trace sampling (`tracesSampleRate: 1.0`). Session Replay was intentionally excluded to avoid paid Sentry tier expenses.
- Added Frontend Monitoring & Session Action Tracker (`Frontend/src/shared/monitoring/*`):
    - Defined provider abstraction (`IFrontendMonitoringProvider`, `FrontendMonitoringManager`).
    - Added `SentryFrontendProvider` integrating `@sentry/nextjs` for client error capture with active `traceId`, route and component stack tagging, user identity context (`id`, `email`, `username`), and typed breadcrumbs.
    - Added `ConsoleFrontendProvider` for structured local console logging.
    - Added `SessionTracker` maintaining an in-memory rolling action ring buffer (FIFO 50 items) with strict privacy masking for `.tiptap` rich-text editor, inputs, and email content.
- Connected authenticated Auth0 user state to `frontendMonitoring.setUser()` in `Frontend/src/shared/providers/auth.provider.tsx`.

### Changed

- Enhanced API error handling by typing backend error responses with `ApiErrorResponse` and `ErrorCode`.

## [3.1.0] - 2026-08-31

### Added

- Added `recharts` (`^3.10.1`) and `@types/recharts` (`^2.0.1`) chart visualization dependencies to `package.json`.
- Added `ANALYTICS_API_ENDPOINTS.DASHBOARD` to centralized endpoint definitions in `Frontend/src/shared/api/endpoints.ts`.
- Added `ANALYTICS_QUERY_KEYS` in `Frontend/src/shared/api/query-keys.ts` with factory methods for dashboard queries and filter-based cache keys.
- Added `DASHBOARD: '/'` to `HOME_ROUTES` in `Frontend/src/shared/constants/routes.ts`.
- Added `Frontend/src/shared/constants/dashboard.ts` centralizing timeframe options (`today`, `7d`, `30d`, `90d`, `this_month`, `1y`, `all_time`), stale time (60s), and volume chart color palettes.
- Added `Frontend/src/features/analytics/types/index.ts` defining `UseDashboardPageResult`, `TimeframeOption`, `UseDashboardParams`, `CustomDateRangeState`, and `ChartSeriesConfig`.
- Added `fetchDashboardAnalytics` API client wrapper in `Frontend/src/features/analytics/api/analytics.api.ts` mapping `/analytics/dashboard`.
- Added `useGetDashboardAnalyticsQuery` React Query hook in `Frontend/src/features/analytics/api/analytics.queries.ts` with 60s stale time and window focus refetching.
- Added `useDashboardPage` custom hook in `Frontend/src/features/analytics/hooks/useDashboardPage.ts` managing filter state, connected account resolution, custom date boundaries, and breadcrumb synchronization.
- Added `DashboardHeader` with mobile/desktop responsive filter layout, account selection dropdown, and timeframe filter pills.
- Added `OverviewKpiCards` displaying 6 productivity metric cards with trend indicators.
- Added `EmailVolumeChart` dual-area chart using Recharts for Received vs Sent email volume.
- Added `AccountDistributionPieChart` doughnut chart showing per-mailbox volume share with a centered total emails count and aligned legend.
- Added `ResponseTimeCard` showing turnaround speed metrics and 4-tier distribution bars.
- Added `TopSendersCard` contact leaderboard with avatars, counts, and volume share progress bars.
- Added `AccountActivityGrid` cards summarizing per-account sync health and direct inbox navigation.
- Added `DashboardSkeleton` loading placeholders and `DashboardEmptyState` mailbox connect CTA.
- Added `DashboardPage` primary view in `Frontend/src/features/analytics/pages/index.tsx` and mounted on `/` (`Frontend/src/app/(home)/page.tsx`).
- Added `Dashboard` navigation item with `LayoutDashboard` Lucide icon to sidebar (`Frontend/src/shared/constants/sidebar.constants.ts`).

## [3.0.0] - 2026-08-29

### Added

- Added `DraftsPage` (`Frontend/src/features/drafts/pages/index.tsx`) and App Router route (`Frontend/src/app/(home)/drafts/page.tsx`).
- Added `DraftListTable` component suite (`DraftListTableHeader.tsx`, `DraftListTableBody.tsx`, `DraftListHeader.tsx`).
- Added `useAutoSaveDraft` custom hook with 3000ms debouncing for auto-saving drafts during compose typing.
- Added `useDraftsPage` custom hook supporting search filtering by recipient/subject/snippet, pagination, multi-select, and bulk/single deletion.
- Added `DraftApi` client wrapper in `Frontend/src/features/drafts/api/draft.api.ts` mapping `/drafts` endpoints.
- Added React Query query hooks (`useGetUserDraftsQuery`, `useGetDraftByIdQuery`) and mutation hooks (`useSaveDraftMutation`, `useDeleteDraftMutation`, `useSendDraftMutation`) in `draft.queries.ts` and `draft.mutations.ts`.
- Added `activeDraftId` state and `openWithDraft(draftId)` action to `useComposeEmailPopupStore.ts`.
- Added auto-save status feedback (saving indicator, last saved timestamp) and discard draft handling in `useComposeEmail.ts`, `ComposeEmail` index, and `ComposeEmailFooter.tsx`.
- Added "Drafts" navigation item to sidebar (`sidebar.constants.ts`, `routes.ts`).
- Added `MoveToFolderDropdown` component for moving single or bulk selected emails to destination folders.
- Added real-time folder search inside the Move to Folder dropdown modal.
- Added single-account folder filtering to restrict destination folder options to the target account's folder structure.
- Added multi-account selection safeguards with Radix `Tooltip` guidance disabling cross-account moves.
- Added `useMoveEmailsMutation` React Query hook with automatic `[EMAILS]` and `[FOLDERS]` cache invalidation.
- Added staged attachment file upload trigger via paperclip icon button in Compose email footer (`ComposeEmailFooter.tsx`).
- Added staged attachment chips display with formatted file sizes (KB/MB) and deletion (`X`) buttons in Compose email modal (`index.tsx`).
- Added attachment download support in email details and threaded conversation view.
- Added image attachment preview support directly from email detail attachments.
- Added thread-view rendering in email details for conversations with multiple messages.
- Added thread count badges in email list rows to show how many messages belong to a conversation.
- Added attachment indicator badges in email list rows.

### Changed

- Updated `useComposeEmail` hook to upload file selections to `POST /api/attachments/upload`, manage `stagedAttachments` state, and attach `attachmentIds` to compose email submissions.
- Updated email detail data loading to fetch thread data alongside single-email details.
- Updated email detail and thread rendering to show attachment lists for messages that include files.
- Updated frontend email feature wiring to use the new thread endpoint and shared email-recipient formatting helper.
- Updated frontend workspace and dependency metadata for the current shared package and lockfile setup.

## [2.1.0] - 2026-07-31

### Added

- Added an Account settings tab with global background sync controls and connected-account sync status overview.
- Added account-level sync settings modal controls from connected account cards for mailbox-specific auto-sync and sync frequency updates.

### Changed

- Unified inbox now shows active background sync state and refreshes email results automatically while syncing is in progress.
- Connected account cards now surface failed sync warnings, never-synced state, and live sync progress more clearly.

### Fixed

- Fixed email list refresh after delete actions from inbox and folder mail views.
- Fixed profile settings form rendering when phone number metadata is missing.

## [2.0.0] - 2026-07-27

### Added

- Added frontend workspace support for the shared `@mailsense/types` package.

### Changed

- Migrated frontend account, email, folder, filter, and settings contracts to the shared `@mailsense/types` package and removed duplicated local type definitions.
- Updated frontend build and package configuration to transpile and locally link the shared `@mailsense/types` package.
- Updated account, inbox, folders, compose, and settings flows to consume shared backend-aligned contract types.

### Fixed

- Improved frontend/backend contract consistency across connected accounts, inbox, folders, compose, and settings data flows.

## [1.4.1] - 2026-06-29

### Added

- Added backend-driven inbox filter options for connected accounts, folders, date range, and unread status.
- Added shared inbox header component for search, filter, and bulk-action controls.

### Changed

- Updated unified inbox and account inbox pages to use shared filter option data from the backend instead of building filter lists locally.
- Updated the filter modal to support folder selection and unread toggle filters.
- Refactored inbox filtering flow to use dedicated email-filter query keys and endpoint wiring.

### Fixed

- Improved filter behavior consistency between unified inbox and account inbox views by using the same header and filter model.

## [1.4.0] - 2026-06-29

### Added

- Added frontend `entities` and `features` layers for accounts, auth, email, and user domain models.
- Added shared API barrel exports for Axios clients, endpoint constants, and query keys under `Frontend/src/shared/api/*`.
- Added reusable `AccountProviderIcon` support across connected accounts, compose account selection, inbox filters, folder filters, and page-header provider menus.
- Added a dedicated account info card component with updated connector messaging and onboarding copy.
- Added feature-based email, inbox, folders, and settings entry points under `Frontend/src/features/*`.
- Added a reusable, centralized `FilterModal` component to unify filter operations (by account and date range) across the folders overview and email inbox lists.
- Added a modular domain-driven folder model structure (`@entities/folder`) for type definitions and component state management.
- Added responsive desktop (`FolderBody.web.tsx`) and mobile (`FolderBody.mobile.tsx`) view files for the folders list.
- Added custom hooks (`useFoldersPage`, `useFolderBody`, and `useFolderEmailListPage`) to separate business/data logic from page and modal layout components.
- Added dedicated compose-email subcomponents and hooks for header, footer, recipient search, and send-flow state management.
- Added dedicated settings profile subcomponents and hooks for profile editing and password-change modal flows.

### Changed

- Refactored accounts and auth screens to load from the new feature-based page structure.
- Refactored inbox, account inbox, email details, compose email, folders, folder email list, and settings screens to load from the new feature-based page structure.
- Moved accounts API calls, account mutations, and account queries into `Frontend/src/features/accounts/api/*`.
- Moved auth API calls and queries into `Frontend/src/features/auth/api/*`.
- Moved email APIs, email queries/mutations, and compose-email UI into `Frontend/src/features/emails/*`.
- Moved inbox APIs, inbox queries/mutations, filters, tables, and page wrappers into `Frontend/src/features/inbox/*`.
- Moved folder APIs, folder queries/mutations, list/detail pages, and folder-management UI into `Frontend/src/features/folders/*`.
- Moved settings APIs, queries/mutations, and profile/password/account-deletion UI into `Frontend/src/features/settings/*`.
- Updated shared type usage so account, email, and user models are imported from entity layers instead of the old shared type files.
- Consolidated frontend API access through `Frontend/src/shared/api/client.ts`, `Frontend/src/shared/api/endpoints.ts`, and `Frontend/src/shared/api/query-keys.ts`.
- Consolidated email, folder, account, auth, and settings API endpoint constants under `Frontend/src/shared/api/endpoints.ts`.
- Updated shared email constants to consume `DATE_RANGE` from the email entity layer.
- Updated connected accounts grouping to render provider sections from the new feature-layer grouping hook.
- Updated connected accounts data loading so disabled accounts remain visible in account-management screens for re-enable flows.
- Updated account messaging to indicate Outlook availability and guide users to connect providers from the page header.
- Centralized core application state providers by moving them from `src/app/providers.tsx` to `src/shared/providers/index.tsx`.
- Refactored inbox, account inbox, and folder email list pages to integrate the new unified `FilterModal`.
- Replaced custom inbox and email search return interfaces with a generic `PaginatedDataResponse<T>` interface for cleaner query structures.
- Upgraded package dependencies, including `@auth0/nextjs-auth0`, `@tanstack/react-query`, `zustand`, `axios`, `motion`, and various Radix UI primitives.
- Refactored compose email into smaller feature components by moving rich-text editor, dialog sections, and recipient suggestion logic into focused files.
- Refactored settings profile flows into a page-level wrapper, reusable profile form, dedicated password modal, and shared `useProfileSettings` hook.
- Refactored inbox and email action menus to pull mutation/state logic into dedicated feature hooks.
- Consolidated runtime API/auth constants into `Frontend/src/shared/api/endpoints.ts` and removed deprecated shared URL/crypto constant files.
- Consolidated shared formatter and crypto utility usage by removing feature-local formatter copies and stale constants exports.

### Fixed

- Fixed account toggle state handling so failed enable/disable requests revert the local switch state instead of leaving the UI out of sync.
- Fixed provider icon rendering consistency by replacing repeated inline icon-mapping logic with a shared account provider icon component.
- Preserved existing compose, inbox action, folder action, and settings profile behavior while reducing duplicated component logic.

### Removed

- Removed the deprecated `src/modules` directory entirely, completing the migration of frontend logic to `entities`, `features`, and `shared/api` layers.
- Removed duplicate filter components (`FoldersFilter.tsx` and `EmailListFilter.tsx`).
- Removed deprecated type definitions from `src/shared/types/folder.types.ts`.

## [1.3.2] - 2026-05-31

### Added

- Added centralized sidebar constants and shared sidebar types for navigation structure.
- Added a compact Compose trigger with tooltip support for the collapsed sidebar state.

### Changed

- Updated sidebar account navigation to build inbox sub-items from connected accounts using shared sidebar configuration.
- Updated primary sidebar items so expandable sections keep a direct page link while using a separate toggle control for sub-navigation.
- Added route constants for starred mailbox navigation in shared frontend routing helpers.
- Moved settings API endpoint constants into a dedicated settings constants module.

### Fixed

- Improved collapsed-sidebar usability by keeping the Compose action accessible in icon-only mode.
- Fixed expandable sidebar navigation interactions so opening sub-items no longer replaces the parent item click target.

## [1.3.1] - 2026-05-21

### Added

- Added shared barrel exports for frontend hooks, stores, and types to simplify module access across the app.

### Changed

- Standardized frontend imports around centralized `@shared/*`, `@modules/*`, and `@lib/*` aliases across account, inbox, folders, compose, settings, and shared UI modules.
- Moved auth and theme Zustand stores under `Frontend/src/shared/store/*` and consolidated settings types under shared type exports.
- Updated component alias configuration so shared UI primitives resolve through `@shared/ui`.

### Fixed

- Newly connected accounts now align correctly with the account activation UI because connected accounts are created as active by default.

## [1.3.0] - 2026-05-19

### Added

- Added account enable and disable toggle controls in connected account cards.
- Added a sidebar-triggered compose email popup with account selection, recipients, subject, and rich-text message editing.
- Added frontend compose email API hook, request type, and success/error messaging.
- Added shared compose popup store and scroll-area/editor UI support for the compose experience.
- Added recipient search popup and suggestion badges for compose email.

### Changed

- Updated frontend account and inbox data requests to rely on authenticated backend session context instead of sending user IDs in API calls.
- Updated frontend API token retrieval to match the client-side Auth0 integration used by protected backend routes.
- Updated account management UI to support account activation state and refresh account data after toggle actions.
- Updated home layout to mount the compose popup globally within authenticated app screens.
- Updated sidebar UI to expose a primary Compose action.
- Updated compose popup to support multi-recipient chips, debounced contact search, and selection from provider-backed suggestions.

### Fixed

- Improved authenticated account loading reliability by aligning frontend requests with backend JWT-protected endpoints.
- Improved connected account visibility so disabled accounts no longer appear in active account-driven mailbox flows.
- Improved rich-text editor rendering and popup layout behavior for the compose workflow.

## [1.2.0] - 2026-04-13

### Added

- Added a new folders section with sidebar navigation, overview page, folder cards, and initial folder detail route wiring.
- Added frontend folder API hooks, request/response types, and route constants for folders flows.
- Added create-folder modal and folder card actions for rename and delete flows.
- Added folder-specific success/error messaging and query keys for folder mutations.
- Added folder email view so users can open a folder and browse emails within it.

### Changed

- Updated the folders page to support search, account filtering, and paginated folder listing.
- Updated shared UI copy and navigation constants to include folders-related labels and routes.
- Adjusted shared breadcrumb and page header spacing to better fit the new folders experience.
- Updated folders data loading to use query-based fetching with automatic refresh after mutations.
- Updated folder cards to support inline rename state and mutation-driven actions.
- Added compact `xs` API loader size for lightweight in-place folder operations.
- Updated folder email view to reuse inbox search, filters, selection actions, and pagination patterns.

### Fixed

- Improved sidebar navigation population so connected account links are shown for both inbox and folders sections.
- Improved folder detail breadcrumb setup so folder routes show the correct navigation context.

## [1.1.1] - 2026-03-09

### Added

- Added a shared `useIsMobile` hook for viewport-aware behavior across core UI modules.

### Changed

- Improved mobile responsiveness across inbox, account inbox, email details, accounts, settings, page header, breadcrumbs, and pagination components.
- Updated inbox mobile layout to better organize search, filters, and bulk actions.
- Updated email list table rendering for mobile with consolidated details and optimized date/action column sizing.
- Updated account and settings layouts for better small-screen spacing and width behavior.
- Frontend dev server script now binds to `0.0.0.0` for easier device/LAN testing during development.

### Fixed

- Reduced small-screen overflow/clipping issues in inbox and email details layouts by adjusting container heights, paddings, and control sizing.

## [1.1.0] - 2026-03-05

### Changed

- Re-enabled provider/account rendering from live account data in provider list, removing temporary client-side filtering that hid Outlook accounts in `ProviderAccountList`.
- Simplified provider grouping logic in account list by using per-provider filtered results directly, reducing duplicated state management.
- Removed temporary UI guard in header dropdown that blocked Outlook option rendering in `PageHeader`.
- Updated inbox action toolbar components to accept lifecycle callbacks:
    - `onRefetchEmails`
    - `onResetSelection`
    - `onResetPage`
- Updated both global inbox and account inbox pages to pass selection/page reset and refetch callbacks to action toolbars.
- Refactored action success handling to reset selected emails, reset pagination to page 1, and refresh email list after successful mutations.
- Removed inline mutation toast handling from inbox action menu for a cleaner post-action state flow.

### Fixed

- Removed hardcoded Outlook-hiding conditions in account selection UI components so connector visibility follows provider/account data.
- Fixed stale selection and pagination state after bulk actions (star/unread/delete).
- Fixed inconsistent refresh behavior between inbox and account-inbox action toolbars.

## [1.0.0] - 2026-02-22

### Added

- Initial frontend release with authenticated app shell and protected routes.
- Inbox experience:
    - Unified inbox page with list/table layout
    - Account-specific inbox page
    - Email details view
    - Search, filters, and pagination flows
- Email actions for connected accounts:
    - Delete/trash
    - Archive
    - Star/unstar
    - Mark unread/read
- Accounts management screens:
    - Provider list and connected accounts view
    - Account connection entry points
    - Account-level actions and status handling
- Settings experience for profile and password management.
- Shared frontend foundations:
    - React Query data layer and query-key patterns
    - Zustand auth state store
    - Auth0-integrated session/auth flow
    - Reusable UI components for loaders, headers, table/pagination, and toasts

### Changed

- Navigation and page routing standardized around App Router pages for inbox, accounts, settings, and email details.
- API integration patterns unified through shared Axios clients and module-level service hooks.

### Notes

- v1.0 UI was released with Gmail-first connector availability.

[Unreleased]: https://github.com/vishal-jagamani/mailsense/compare/v3.6.0...HEAD
[3.6.0]: https://github.com/vishal-jagamani/mailsense/compare/v3.5.0...v3.6.0
[3.5.0]: https://github.com/vishal-jagamani/mailsense/releases/tag/v3.5.0
[3.3.0]: https://github.com/vishal-jagamani/mailsense/releases/tag/v3.3.0
[3.2.0]: https://github.com/vishal-jagamani/mailsense/releases/tag/v3.2.0
[3.1.0]: https://github.com/vishal-jagamani/mailsense/releases/tag/v3.1.0
[2.1.0]: https://github.com/vishal-jagamani/mailsense/releases/tag/v2.1.0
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
