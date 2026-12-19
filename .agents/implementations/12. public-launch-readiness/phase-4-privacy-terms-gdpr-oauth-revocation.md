# Public Launch Readiness - Phase 4 Implementation Details

> **Feature:** 12. public-launch-readiness · **Phase:** 4 (Privacy Policy, Terms, Settings About & Full GDPR / OAuth Revocation)
> **Status:** COMPLETED
> **Created:** 2026-11-26 · **Last Updated:** 2026-11-26

---

## 1. Goal Description & Scope

Deliver legal transparency for MailSense's public open-source release (including Google API Services User Data Policy & Microsoft OAuth compliance) alongside real, verifiable data ownership controls:

1. **Upstream OAuth Token Revocation (`Backend/src/core/constants/` & `integrations/`):**
   - Add `OAUTH_REVOKE_URI.GMAIL` (`https://oauth2.googleapis.com/revoke`) to `oauth.constants.ts`.
   - Extend `IEmailProvider` with `revokeAccess(accountId: string): Promise<void>`.
   - Implement `GmailAuthClient.revokeToken` / `GmailProvider.revokeAccess` (best-effort Google OAuth token revocation using the decrypted `refreshToken`) and `OutlookProvider.revokeAccess` (audit logging prior to local encrypted credential purge).
2. **Complete Cascade Account Deletion (`Backend/src/modules/accounts/` & Repositories):**
   - Add pure cascade deletion helpers (**zero `try/catch`**) across `SyncJobRepository`, `FolderRepository`, `DraftRepository`, `StagedAttachmentRepository`, `AccountRepository` (`AccountMetrics`), and `UserSettingsRepository` (`disabledAccountIds` cleanup).
   - Enhance `AccountsWriteService.initiateAccountDeletion` to revoke OAuth access best-effort, purge Cloudflare R2 staged attachment objects, delete emails, folders, drafts, sync jobs, AI jobs, metrics, and user AI account exclusions before deleting the `Account` document.
3. **GDPR Complete User Account Wipe (`DELETE /api/users/me`):**
   - Add `deleteUserAccountSchema` (`confirmationText: z.literal('DELETE')`) in `user.schema.ts`, `Auth0Api.deleteUser` / `Auth0Service.deleteUser`, `UserRepository.deleteUser`, and `UserSettingsRepository.deleteUserSettings`.
   - Implement `UserService.deleteUserCompletely` (`UserController.deleteCurrentUser`, `DELETE /api/users/me` with `authRateLimiter`) returning `DeleteUserAccountResponse` (`@mailsense/types v1.9.0`).
4. **Public Legal Pages, Login Footer, Settings About & Interactive Account Deletion (`Frontend/`):**
   - Whitelist `/privacy` and `/terms` in `Frontend/src/middleware.ts` `publicPaths` so visitors and OAuth reviewers access them without Auth0 login.
   - Build SEO-friendly public pages `app/privacy/page.tsx` and `app/terms/page.tsx` backed by centralized legal copy (`shared/constants/legal.ts`) and named component types (`shared/types/component.types.ts`).
   - Update `LoginCard.tsx` with concise open-source privacy trust copy and `/privacy` + `/terms` links.
   - Replace `AboutSettingsStub.tsx` with full `features/settings/pages/about/index.tsx` (`/settings/about`) showcasing version `v3.8.0`, open-source license, AI & OAuth controls, and legal links.
   - Wire `AccountDeletionModal.tsx` with typed `"DELETE"` confirmation, `useDeleteUserAccountMutation`, full React Query cache & Zustand reset, and Auth0 logout redirect.

---

## 2. User Review Required & Architectural Notes

> [!IMPORTANT]
> **Critical Compliance, Security & Lifecycle Guardrails**
>
> - **Non-Fatal Upstream Revocation During Disconnect/GDPR Wipe:** If a user has already revoked MailSense inside their Google Account permissions (or if a token has expired), `POST https://oauth2.googleapis.com/revoke` returns HTTP `400`. `GmailProvider.revokeAccess` MUST treat upstream revocation as best-effort inside a dedicated `try / catch` (logging a warning rather than throwing), guaranteeing local database, Redis scheduler, and R2 cleanup ALWAYS proceed.
> - **Microsoft Identity Platform v2.0 Scope Note:** Microsoft Entra / Consumer v2.0 OAuth does not offer a single-app token revocation endpoint without organization-wide `revokeSignInSessions` permissions. `OutlookProvider.revokeAccess` records an audit log while `AccountsWriteService` permanently destroys encrypted `accessToken` and `refreshToken` ciphertexts locally; `/privacy` documents direct Microsoft account consent revocation steps clearly.
> - **Repository Layer Boundary:** Zero `try/catch` blocks inside `AccountRepository`, `SyncJobRepository`, `FolderRepository`, `DraftRepository`, `StagedAttachmentRepository`, `AiJobRepository`, `UserRepository`, or `UserSettingsRepository`.
> - **Strict Zero Inline Object Types & Zero `try/catch` in UI/Hooks:** All new DTOs live in `@mailsense/types v1.9.0`, `Frontend/src/shared/types/component.types.ts`, or feature `types/`; all Server/Client components and React Query hooks omit `try/catch`.
> - **Auth0 `delete:users` Management Permission:** `Auth0Service.deleteUser` executes best-effort during `deleteUserCompletely`: if the Auth0 M2M client lacks `delete:users` scope, local deletion still completes and the client redirects cleanly to `AUTH0_URLS.LOGOUT`.

---

## 3. Component Overview & File Map

| Component              | Target File                                                                               |       Action       | Purpose                                                                                         |
| :--------------------- | :---------------------------------------------------------------------------------------- | :----------------: | :---------------------------------------------------------------------------------------------- |
| **OAuth Constants**    | `Backend/src/core/constants/oauth.constants.ts`                                           |    **[MODIFY]**    | Add `OAUTH_REVOKE_URI.GMAIL`                                                                    |
| **Provider Contract**  | `Backend/src/integrations/email/email.provider.ts`                                        |    **[MODIFY]**    | Add optional/standard `revokeAccess(accountId)` method                                          |
| **Gmail Revoke**       | `Backend/src/integrations/gmail/clients/gmail-auth.client.ts` & `gmail.provider.ts`       |    **[MODIFY]**    | Best-effort Google OAuth refresh token revocation                                               |
| **Outlook Revoke**     | `Backend/src/integrations/outlook/outlook.provider.ts`                                    |    **[MODIFY]**    | Audit-logged `revokeAccess` prior to encrypted token purge                                      |
| **Cascade Repos**      | `Backend/src/modules/{accounts,drafts,folders,attachments,user}/database/*.repository.ts` |    **[MODIFY]**    | Add pure Mongoose `delete*ByAccountId` / `delete*ByUserId` / AI exclusion `$pull` helpers       |
| **Account Cascade**    | `Backend/src/modules/accounts/services/account-write.service.ts`                          |    **[MODIFY]**    | Revoke OAuth + cascade delete emails, folders, drafts, jobs, metrics, R2 objects                |
| **Auth0 Client/Svc**   | `Backend/src/integrations/auth0/auth0.client.ts` & `auth0.service.ts`                     |    **[MODIFY]**    | Add `deleteUser(auth0UserId)` Auth0 Management API method                                       |
| **User GDPR Wipe**     | `Backend/src/modules/user/{schema,services,controllers,routes}/`                          |    **[MODIFY]**    | Implement `DELETE /api/users/me` (`deleteUserCompletely`)                                       |
| **Middleware & Nav**   | `Frontend/src/middleware.ts`, `shared/constants/routes.ts`, `shared/api/endpoints.ts`     |    **[MODIFY]**    | Permit `/privacy` & `/terms`; add `ROUTES.PRIVACY`, `TERMS`, `SETTINGS_API_ENDPOINTS.DELETE_ME` |
| **Legal Data & Types** | `Frontend/src/shared/constants/legal.ts` & `shared/types/component.types.ts`              | **[NEW / MODIFY]** | Centralized Privacy Policy & Terms section structured data + typed props                        |
| **Public Pages**       | `Frontend/src/app/privacy/page.tsx` & `Frontend/src/app/terms/page.tsx`                   |     **[NEW]**      | Publicly accessible Privacy Policy & Terms of Service pages                                     |
| **Auth UI**            | `Frontend/src/features/auth/components/LoginCard.tsx`                                     |    **[MODIFY]**    | Add open-source trust assurance + links to `/privacy` and `/terms`                              |
| **Settings About**     | `Frontend/src/features/settings/pages/about/index.tsx` & `pages/index.tsx`                | **[NEW / MODIFY]** | Full About & Privacy Overview tab (removing `AboutSettingsStub.tsx`)                            |
| **Account Deletion**   | `Frontend/src/features/settings/{api,components/profile}/`                                |    **[MODIFY]**    | Wire `useDeleteUserAccountMutation` & typed `"DELETE"` confirmation in `AccountDeletionModal`   |

---

## 4. Main Section 1: Backend Layer Implementation

### 4.1 OAuth Revocation Support (`Backend/src/core/constants/` & `integrations/`)

#### 1. `Backend/src/core/constants/oauth.constants.ts` [MODIFY]

```typescript
export const OAUTH_REVOKE_URI = {
  GMAIL: "https://oauth2.googleapis.com/revoke",
} as const;
```

#### 2. `Backend/src/integrations/email/email.provider.ts` [MODIFY]

Extend `IEmailProvider` under `// Auth & Profile`:

```typescript
    // Auth & Profile
    getAccessTokenFromCode(code: string): Promise<TAuthToken>;
    getUserProfileFromAccessToken(accessToken: string): Promise<TUserProfile>;
    refreshAccessToken(accountId: string): Promise<string>;
    revokeAccess(accountId: string): Promise<void>;
```

#### 3. `Backend/src/integrations/gmail/clients/gmail-auth.client.ts` & `gmail.provider.ts` [MODIFY]

Add `GmailAuthClient.revokeToken(token: string)` using `OAUTH_REVOKE_URI.GMAIL`, and implement `GmailProvider.revokeAccess(accountId)` non-fatally:

```typescript
// Add method to GmailAuthClient (`Backend/src/integrations/gmail/clients/gmail-auth.client.ts`):
    static async revokeToken(token: string): Promise<void> {
        try {
            const options: AxiosRequestConfig = {
                url: OAUTH_REVOKE_URI.GMAIL,
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                data: new URLSearchParams({ token }).toString(),
            };
            await apiRequest(options);
            logger.info('Gmail OAuth refresh token revoked upstream');
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : String(err);
            logger.warn(`Best-effort Gmail OAuth revocation skipped or failed: ${errorMessage}`);
        }
    }
```

```typescript
// Add method to GmailProvider (`Backend/src/integrations/gmail/gmail.provider.ts`):
    async revokeAccess(accountId: string): Promise<void> {
        const account = await AccountRepository.getAccountById(accountId);
        if (!account?.refreshToken) {
            return;
        }
        await GmailClient.revokeToken(decrypt(account.refreshToken));
    }
```

#### 4. `Backend/src/integrations/outlook/outlook.provider.ts` [MODIFY]

Add `revokeAccess` on `OutlookProvider` logging revocation audit metadata cleanly before encrypted tokens are deleted from MongoDB:

```typescript
import { LOGGER_MODULE } from '@constants';
import { createLogger } from '@observability';

const outlookLogger = createLogger(LOGGER_MODULE.OUTLOOK_SERVICE);

// Inside OutlookProvider:
    async revokeAccess(accountId: string): Promise<void> {
        outlookLogger.info('Releasing Outlook account OAuth credentials prior to local purge', { accountId });
    }
```

---

### 4.2 Repository Cascade Helpers (Zero `try/catch`)

Add focused deletion methods to existing repositories (**strictly zero `try/catch`**):

#### 1. `Backend/src/modules/accounts/database/sync-job.repository.ts` & `account.repository.ts` [MODIFY]

```typescript
// Add to SyncJobRepository:
    public static async deleteSyncJobsByAccountId(accountId: string): Promise<number> {
        const result = await SyncJob.deleteMany({ accountId });
        return result.deletedCount ?? 0;
    }
```

```typescript
// Add to AccountRepository:
    public static async deleteAccountMetricsByAccountId(accountId: string): Promise<number> {
        const result = await AccountMetrics.deleteMany({ accountId });
        return result.deletedCount ?? 0;
    }
```

#### 2. `Backend/src/modules/folders/database/folder.repository.ts` [MODIFY]

```typescript
    public static async deleteFoldersByAccountId(accountId: string): Promise<number> {
        const result = await Folder.deleteMany({ accountId });
        return result.deletedCount ?? 0;
    }
```

#### 3. `Backend/src/modules/drafts/database/draft.repository.ts` [MODIFY]

```typescript
    public static async deleteDraftsByAccountId(accountId: string): Promise<number> {
        const result = await DraftModel.deleteMany({ accountId });
        return result.deletedCount ?? 0;
    }

    public static async deleteDraftsByUserId(userId: string): Promise<number> {
        const result = await DraftModel.deleteMany({ userId });
        return result.deletedCount ?? 0;
    }
```

#### 4. `Backend/src/modules/attachments/database/attachment.repository.ts` [MODIFY]

```typescript
    public static async getStagedAttachmentsByAccountId(accountId: string): Promise<StagedAttachmentDocument[]> {
        return StagedAttachmentModel.find({ accountId });
    }

    public static async deleteStagedAttachmentsByAccountId(accountId: string): Promise<number> {
        const result = await StagedAttachmentModel.deleteMany({ accountId });
        return result.deletedCount ?? 0;
    }
```

#### 5. `Backend/src/modules/user/database/user.repository.ts` & `user-settings.repository.ts` [MODIFY]

```typescript
// Add to UserRepository:
    public static async deleteUser(auth0UserId: string): Promise<number> {
        const result = await User.deleteOne({ auth0UserId });
        return result.deletedCount ?? 0;
    }
```

```typescript
// Add to UserSettingsRepository:
    public static async removeAccountFromAiExclusions(userId: string, accountId: string): Promise<UserSettingsDocument | null> {
        return UserSettingsModel.findOneAndUpdate(
            { userId },
            { $pull: { 'ai.disabledAccountIds': accountId } },
            { new: true },
        );
    }

    public static async deleteUserSettings(userId: string): Promise<number> {
        const result = await UserSettingsModel.deleteOne({ userId });
        return result.deletedCount ?? 0;
    }
```

---

### 4.3 Enhanced Cascade Account Deletion (`Backend/src/modules/accounts/services/account-write.service.ts`) [MODIFY]

Update `AccountsWriteService.deleteAccount` and `initiateAccountDeletion` (decomposed into focused helpers under 30 lines each, cleaning scheduler, OAuth token, R2 objects, emails, folders, drafts, sync jobs, AI jobs, metrics, and user AI exclusions):

```typescript
import {
  ACCOUNT_PROVIDER,
  ACCOUNT_SYNC_JOB_TRIGGER_TYPE,
  UpdateAPIResponse,
} from "@mailsense/types";
import { LOGGER_MODULE } from "@constants";
import { ForbiddenError, NotFoundError } from "@errors";
import { EmailProviderFactory } from "@integrations/email/index.js";
import { ObjectStorageService } from "@integrations/storage/ObjectStorageService.service.js";
import { AiJobRepository } from "@modules/ai/database/index.js";
import { StagedAttachmentRepository } from "@modules/attachments/database/index.js";
import { DraftRepository } from "@modules/drafts/database/index.js";
import { EmailRepository } from "@modules/emails/database/index.js";
import { FolderRepository } from "@modules/folders/database/index.js";
import { UserSettingsRepository } from "@modules/user/database/index.js";
import { createLogger } from "@observability";
import { QueueService, SchedulerService } from "@queue";
import {
  AccountDocument,
  AccountRepository,
  SyncJobRepository,
} from "../database/index.js";
```

Replace `deleteAccount` / `initiateAccountDeletion` in `AccountsWriteService`:

```typescript
    async deleteAccount(userId: string, accountId: string): Promise<void> {
        try {
            const account = await AccountRepository.getAccountById(accountId);
            if (!account) {
                throw new NotFoundError('Account', accountId);
            }
            if (account.userId !== userId) {
                throw new ForbiddenError('Cannot delete an account belonging to another user');
            }
            await this.initiateAccountDeletion(account);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : String(err);
            logger.error(`Error in AccountsService.deleteAccount: ${errorMessage}`, { error: err });
            throw err;
        }
    }

    public async initiateAccountDeletion(account: AccountDocument): Promise<number> {
        const accountId = String(account._id);
        try {
            await SchedulerService.removeAccountRepeatableJob(accountId);
            await this.revokeProviderAccessBestEffort(accountId, account.provider);
            await this.purgeAccountStagedAttachments(accountId);

            const [emailDeleteResult] = await Promise.all([
                EmailRepository.deleteEmailsByAccountId(accountId),
                FolderRepository.deleteFoldersByAccountId(accountId),
                DraftRepository.deleteDraftsByAccountId(accountId),
                SyncJobRepository.deleteSyncJobsByAccountId(accountId),
                AiJobRepository.deleteJobsByAccountId(accountId),
                AccountRepository.deleteAccountMetricsByAccountId(accountId),
                UserSettingsRepository.removeAccountFromAiExclusions(account.userId, accountId),
            ]);

            await AccountRepository.deleteAccount(accountId);
            return emailDeleteResult.deletedCount ?? 0;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : String(err);
            logger.error(`Error in AccountsService.initiateAccountDeletion: ${errorMessage}`, { accountId, error: err });
            throw err;
        }
    }

    private async revokeProviderAccessBestEffort(accountId: string, providerType: ACCOUNT_PROVIDER): Promise<void> {
        try {
            const provider = EmailProviderFactory.getProvider(providerType);
            await provider.revokeAccess(accountId);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : String(err);
            logger.warn(`Upstream OAuth revocation skipped for account ${accountId}: ${errorMessage}`);
        }
    }

    private async purgeAccountStagedAttachments(accountId: string): Promise<void> {
        const stagedAttachments = await StagedAttachmentRepository.getStagedAttachmentsByAccountId(accountId);
        if (stagedAttachments.length === 0) {
            return;
        }
        const storageService = new ObjectStorageService();
        await Promise.allSettled(stagedAttachments.map((item) => storageService.deleteObject(item.r2Key)));
        await StagedAttachmentRepository.deleteStagedAttachmentsByAccountId(accountId);
    }
```

---

### 4.4 Auth0 Account Deletion & GDPR Wipe (`Backend/src/integrations/auth0/` & `Backend/src/modules/user/`)

#### 1. `Backend/src/integrations/auth0/auth0.client.ts` & `auth0.service.ts` [MODIFY]

```typescript
// Add to Auth0Api (`Backend/src/integrations/auth0/auth0.client.ts`):
    public async deleteUser(auth0UserId: string): Promise<void> {
        try {
            const accessToken = await this.fetchAccessToken();
            const options: AxiosRequestConfig = {
                url: `${AUTH0_APIs.getUserDetails}/${auth0UserId}`,
                method: 'DELETE',
                headers: {
                    Authorization: `Bearer ${accessToken.access_token}`,
                },
            };
            await apiRequest(options);
            logger.info('Deleted user profile from Auth0 Management API', { auth0UserId });
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            logger.error(`Error in Auth0Api.deleteUser: ${errorMessage}`, { error });
            if (axios.isAxiosError(error)) {
                throw new AxiosApiError(error, 'Auth0');
            }
            throw error;
        }
    }
```

```typescript
// Add to Auth0Service (`Backend/src/integrations/auth0/auth0.service.ts`):
    async deleteUser(auth0UserId: string): Promise<void> {
        try {
            await this.auth0Api.deleteUser(auth0UserId);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : String(err);
            logger.warn(`Non-fatal Auth0 user deletion warning (local data already purged): ${errorMessage}`);
        }
    }
```

#### 2. `Backend/src/modules/user/schema/user.schema.ts` [MODIFY]

```typescript
export const deleteUserAccountSchema = z.object({
  confirmationText: z.string().trim().min(1, "Confirmation text is required"),
  reason: z.string().trim().max(500).optional(),
});

export type DeleteUserAccountSchema = z.infer<typeof deleteUserAccountSchema>;
```

#### 3. `Backend/src/modules/user/services/user.service.ts` [MODIFY]

Inject or instantiate `AccountsWriteService` cleanly via constructor injection (`private readonly accountsWriteService: AccountsWriteService = new AccountsWriteService()`) and add `deleteUserCompletely`:

```typescript
import { BadRequestError, NotFoundError } from "@errors";
import {
  DeleteUserAccountRequest,
  DeleteUserAccountResponse,
} from "@mailsense/types";
import { AccountRepository } from "@modules/accounts/database/index.js";
import { AccountsWriteService } from "@modules/accounts/services/account-write.service.js";
import { AiJobRepository } from "@modules/ai/database/index.js";
import { DraftRepository } from "@modules/drafts/database/index.js";
```

```typescript
    public async deleteUserCompletely(auth0UserId: string, payload: DeleteUserAccountRequest): Promise<DeleteUserAccountResponse> {
        try {
            if (payload.confirmationText.trim() !== 'DELETE') {
                throw new BadRequestError('Account deletion requires typing exact confirmation text: DELETE');
            }

            logger.info('Initiating complete GDPR account wipe', { auth0UserId, hasReason: Boolean(payload.reason) });
            const accounts = await AccountRepository.getAccounts({ userId: auth0UserId });

            let deletedEmailsCount = 0;
            for (const account of accounts) {
                deletedEmailsCount += await this.accountsWriteService.initiateAccountDeletion(account);
            }

            await Promise.all([
                DraftRepository.deleteDraftsByUserId(auth0UserId),
                AiJobRepository.deleteJobsByUserId(auth0UserId),
                UserSettingsRepository.deleteUserSettings(auth0UserId),
                UserRepository.deleteUser(auth0UserId),
            ]);

            await this.auth0Service.deleteUser(auth0UserId);

            return {
                status: true,
                message: 'Your MailSense account and all connected data have been permanently deleted.',
                deletedAccountsCount: accounts.length,
                deletedEmailsCount,
            };
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : String(err);
            logger.error(`Error in UserService.deleteUserCompletely: ${errorMessage}`, { auth0UserId, error: err });
            throw err;
        }
    }
```

#### 4. `Backend/src/modules/user/controllers/user.controller.ts` & `routes/user.routes.ts` [MODIFY]

```typescript
// Add to UserController:
    public deleteCurrentUser = async (
        req: Request<object, object, DeleteUserAccountRequest>,
        res: Response,
        next: NextFunction,
    ): Promise<void> => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                throw new UnauthorizedError('User ID is required');
            }
            const response = await this.userService.deleteUserCompletely(userId, req.body);
            res.status(200).json(response);
        } catch (error) {
            next(error);
        }
    };
```

```typescript
// Add to Backend/src/modules/user/routes/user.routes.ts:
import { authRateLimiter } from "@security";
import { deleteUserAccountSchema } from "../schema/index.js";

router.delete(
  "/me",
  authRateLimiter,
  validate({ body: deleteUserAccountSchema }),
  handleRequest(userController.deleteCurrentUser),
);
```

---

## 5. Main Section 2: Frontend Layer Implementation

### 5.1 Middleware, Constants & Legal Types

#### 1. `Frontend/src/middleware.ts` [MODIFY]

Permit unauthenticated visitors to view `/privacy` and `/terms` (and SEO metadata assets) without redirecting to `/get_started`:

```typescript
const publicPaths = ["/login", "/get_started", "/auth", "/privacy", "/terms"];
const isPublicPath = publicPaths.some((path) =>
  request.nextUrl.pathname.startsWith(path),
);
```

#### 2. `Frontend/src/shared/constants/routes.ts` & `Frontend/src/shared/api/endpoints.ts` [MODIFY]

```typescript
// Frontend/src/shared/constants/routes.ts
export const ROUTES = {
  GET_STARTED: "/get_started",
  SETTINGS: "/settings",
  SETTINGS_ABOUT: "/settings/about",
  ACCOUNTS: "/accounts",
  PRIVACY: "/privacy",
  TERMS: "/terms",
} as const;
```

```typescript
// Add to SETTINGS_API_ENDPOINTS in Frontend/src/shared/api/endpoints.ts:
export const SETTINGS_API_ENDPOINTS = {
  USERS: "/users",
  CHANGE_PASSWORD: "/users/change-password",
  USER_SETTINGS: "/users/settings",
  USER_AI_SETTINGS: "/users/settings/ai",
  DELETE_ME: "/users/me",
} as const;
```

#### 3. `Frontend/src/shared/types/component.types.ts` & `Frontend/src/shared/constants/legal.ts` [MODIFY / NEW]

Keep all component prop and legal section interfaces inside `shared/types/component.types.ts` (zero inline object types!):

```typescript
// Add to Frontend/src/shared/types/component.types.ts
export interface LegalSectionItem {
  id: string;
  title: string;
  summary: string;
  bullets: string[];
}

export interface LegalPageLayoutProps {
  title: string;
  subtitle: string;
  lastUpdated: string;
  sections: LegalSectionItem[];
}
```

Create `Frontend/src/shared/constants/legal.ts` holding `PRIVACY_POLICY_SECTIONS`, `TERMS_OF_SERVICE_SECTIONS`, and `LEGAL_LAST_UPDATED_DATE`:

- Cover **Auth0 authentication**, **Google API Services User Data Policy (Limited Use Policy)**: read/modify/send strictly for user-initiated unified inbox rendering & composition, never sold or used to train generalized AI/ML models, **Microsoft Outlook OAuth scopes**, **AES-256-GCM encrypted token storage**, **OAuth revocation & GDPR immediate cascade wipe (`DELETE /api/users/me`)**, **Google Gemini AI data minimization & per-account opt-out toggles**, **Cloudflare R2 24h TTL attachment staging**, and **Sentry error masking / non-PII analytics**.

---

### 5.2 Public Legal Pages & Login Card Legal Footer

#### 1. `Frontend/src/shared/components/legal/LegalDocumentLayout.tsx` [NEW]

Shared presentational layout (<100 lines, strictly typed with `LegalPageLayoutProps`, zero `try/catch`):

```tsx
import Link from "next/link";
import React from "react";

import { ROUTES } from "@shared/constants";
import { LegalPageLayoutProps } from "@shared/types";
import { Card, CardContent, CardHeader, CardTitle } from "@shared/ui/card";

export const LegalDocumentLayout: React.FC<LegalPageLayoutProps> = ({
  title,
  subtitle,
  lastUpdated,
  sections,
}) => {
  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-12">
      <div className="space-y-2 border-b pb-6">
        <Link
          href={ROUTES.GET_STARTED}
          className="text-muted-foreground hover:text-foreground text-sm underline-offset-4 hover:underline"
        >
          &larr; Back to MailSense
        </Link>
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        <p className="text-muted-foreground text-base">{subtitle}</p>
        <p className="text-muted-foreground text-xs">
          Last updated: {lastUpdated}
        </p>
      </div>

      <div className="space-y-4">
        {sections.map((section) => (
          <Card key={section.id}>
            <CardHeader>
              <CardTitle className="text-lg">{section.title}</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground space-y-3 text-sm leading-relaxed">
              <p>{section.summary}</p>
              <ul className="list-disc space-y-1.5 pl-5">
                {section.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>
    </main>
  );
};
```

#### 2. `Frontend/src/app/privacy/page.tsx` & `Frontend/src/app/terms/page.tsx` [NEW]

```tsx
// Frontend/src/app/privacy/page.tsx
import type { Metadata } from "next";
import React from "react";

import { LegalDocumentLayout } from "@shared/components/legal/LegalDocumentLayout";
import {
  LEGAL_LAST_UPDATED_DATE,
  PRIVACY_POLICY_SECTIONS,
} from "@shared/constants";

export const metadata: Metadata = {
  title: "Privacy Policy | MailSense",
  description:
    "How MailSense protects your Google, Microsoft, Auth0, and Gemini AI email data with encryption and instant GDPR deletion.",
};

export default function PrivacyPolicyPage(): React.ReactElement {
  return (
    <LegalDocumentLayout
      title="Privacy Policy"
      subtitle="Transparent data handling, OAuth Limited Use compliance, AI privacy controls, and full data ownership."
      lastUpdated={LEGAL_LAST_UPDATED_DATE}
      sections={PRIVACY_POLICY_SECTIONS}
    />
  );
}
```

```tsx
// Frontend/src/app/terms/page.tsx
import type { Metadata } from "next";
import React from "react";

import { LegalDocumentLayout } from "@shared/components/legal/LegalDocumentLayout";
import {
  LEGAL_LAST_UPDATED_DATE,
  TERMS_OF_SERVICE_SECTIONS,
} from "@shared/constants";

export const metadata: Metadata = {
  title: "Terms of Service | MailSense",
  description:
    "Terms of use and open-source MIT software disclaimer for MailSense.",
};

export default function TermsOfServicePage(): React.ReactElement {
  return (
    <LegalDocumentLayout
      title="Terms of Service"
      subtitle="Open-source software terms, acceptable usage, and third-party provider responsibilities."
      lastUpdated={LEGAL_LAST_UPDATED_DATE}
      sections={TERMS_OF_SERVICE_SECTIONS}
    />
  );
}
```

#### 3. `Frontend/src/features/auth/components/LoginCard.tsx` [MODIFY]

Add concise privacy trust copy and clickable links to `ROUTES.PRIVACY` and `ROUTES.TERMS`:

```tsx
import { ROUTES } from "@shared/constants";

// Inside LoginCard CardContent below login button:
<p className="text-muted-foreground text-center text-xs leading-relaxed">
  Open-source unified inbox. By signing in, you agree to our{" "}
  <Link
    href={ROUTES.TERMS}
    className="text-foreground underline underline-offset-4"
  >
    Terms
  </Link>{" "}
  and{" "}
  <Link
    href={ROUTES.PRIVACY}
    className="text-foreground underline underline-offset-4"
  >
    Privacy Policy
  </Link>
  . You can revoke OAuth access or delete your data anytime.
</p>;
```

---

### 5.3 Settings About Page & Complete Account Deletion Flow

#### 1. `Frontend/src/features/settings/api/settings.api.ts` & `settings.mutation.ts` [MODIFY]

```typescript
// Add import in settings.api.ts:
import {
  DeleteUserAccountRequest,
  DeleteUserAccountResponse,
} from "@mailsense/types";

export const deleteUserAccount = async (
  payload: DeleteUserAccountRequest,
): Promise<DeleteUserAccountResponse> => {
  const response = await axiosClient.delete<DeleteUserAccountResponse>(
    SETTINGS_API_ENDPOINTS.DELETE_ME,
    { data: payload },
  );
  return response.data;
};
```

```typescript
// Add to settings.mutation.ts:
import {
  DeleteUserAccountRequest,
  DeleteUserAccountResponse,
} from "@mailsense/types";
import { AUTH0_URLS } from "@shared/api";
import { useAuthStore, useComposeEmailPopupStore } from "@shared/store";
import { deleteUserAccount } from "./settings.api";

export const useDeleteUserAccountMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    DeleteUserAccountResponse,
    Error,
    DeleteUserAccountRequest
  >({
    mutationFn: (payload) => deleteUserAccount(payload),
    onSuccess: (response) => {
      toast.success(response.message || "Account permanently deleted");
      queryClient.clear();
      useAuthStore.getState().logout();
      useComposeEmailPopupStore.getState().closeCompose();
      window.location.assign(AUTH0_URLS.LOGOUT);
    },
    onError: (error: Error) => {
      toast.error(
        error.message ||
          "Failed to delete account. Please verify your confirmation text.",
      );
    },
  });
};
```

#### 2. `Frontend/src/features/settings/components/profile/AccountDeletionModal.tsx` [MODIFY]

Implement typed `"DELETE"` confirmation input wired to `useDeleteUserAccountMutation` (zero `try/catch`, zero inline types, under 100 lines):

```tsx
"use client";

import React, { useState } from "react";

import { useDeleteUserAccountMutation } from "@features/settings/api/settings.mutation";
import { AccountDeletionModalProps } from "@features/settings/types/settings-component.types";
import { Button } from "@shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@shared/ui/dialog";
import { Input } from "@shared/ui/input";
import { Label } from "@shared/ui/label";

const REQUIRED_CONFIRMATION = "DELETE";

const AccountDeletionModal: React.FC<AccountDeletionModalProps> = ({
  show,
  setShow,
}) => {
  const [confirmationText, setConfirmationText] = useState<string>("");
  const { mutate: executeDeleteAccount, isPending } =
    useDeleteUserAccountMutation();
  const isConfirmed = confirmationText.trim() === REQUIRED_CONFIRMATION;

  const handleConfirmDeletion = (): void => {
    if (!isConfirmed || isPending) return;
    executeDeleteAccount({ confirmationText: confirmationText.trim() });
  };

  const handleOpenChange = (open: boolean): void => {
    if (!isPending) {
      setConfirmationText("");
      setShow(open);
    }
  };

  return (
    <Dialog open={show} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Delete Account Permanently</DialogTitle>
          <DialogDescription>
            This permanently revokes connected Gmail/Outlook OAuth tokens and
            deletes all synced emails, folders, drafts, AI telemetry, and
            settings. This action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2 py-2">
          <Label htmlFor="delete-confirmation">
            Type{" "}
            <span className="font-mono font-semibold">
              {REQUIRED_CONFIRMATION}
            </span>{" "}
            to confirm
          </Label>
          <Input
            id="delete-confirmation"
            value={confirmationText}
            onChange={(e) => setConfirmationText(e.target.value)}
            placeholder={REQUIRED_CONFIRMATION}
            disabled={isPending}
            autoComplete="off"
          />
        </div>
        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => handleOpenChange(false)}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleConfirmDeletion}
            disabled={!isConfirmed || isPending}
            className="cursor-pointer"
          >
            {isPending ? "Deleting Account..." : "Permanently Delete Account"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AccountDeletionModal;
```

#### 3. `Frontend/src/features/settings/pages/about/index.tsx` [NEW] & `Frontend/src/features/settings/pages/index.tsx` [MODIFY]

Build `AboutSettings` (`features/settings/pages/about/index.tsx`) and mount it cleanly under `<TabsContent value="about">` in `features/settings/pages/index.tsx` (removing placeholder `AboutSettingsStub.tsx`):

- Shows MailSense version (`process.env.NEXT_PUBLIC_APP_VERSION || '3.8.0'`), open-source MIT repository link, concise Auth0 + Gmail/Outlook + Gemini AI data privacy summary, quick navigation buttons to **Connected Accounts** (`ROUTES.ACCOUNTS`) to revoke individual accounts, **Privacy Policy** (`ROUTES.PRIVACY`), and **Terms of Service** (`ROUTES.TERMS`).

---

## 6. Low-Level Design & Sequence Flow

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Modal as AccountDeletionModal
    participant API as UserController (DELETE /api/users/me)
    participant UserSvc as UserService
    participant AccSvc as AccountsWriteService
    participant OAuth as Google / Outlook Provider
    participant Repos as MongoDB + R2 + Redis
    participant Auth0 as Auth0 Management API

    User->>Modal: Type "DELETE" & submit
    Modal->>API: DELETE /api/users/me ({ confirmationText: "DELETE" })
    API->>UserSvc: deleteUserCompletely(userId, payload)
    UserSvc->>Repos: AccountRepository.getAccounts({ userId })
    loop For each connected account
        UserSvc->>AccSvc: initiateAccountDeletion(account)
        AccSvc->>Repos: SchedulerService.removeAccountRepeatableJob(accountId)
        AccSvc->>OAuth: provider.revokeAccess(accountId) (best-effort)
        AccSvc->>Repos: Purge R2 objects + delete Emails, Folders, Drafts, SyncJobs, AiJobs, Metrics, Account
    end
    UserSvc->>Repos: Delete remaining Drafts, AiJobs, UserSettings, User record
    UserSvc->>Auth0: deleteUser(userId) (best-effort)
    API-->>Modal: 200 OK (DeleteUserAccountResponse)
    Modal->>Modal: Clear React Query & Zustand -> Redirect AUTH0_URLS.LOGOUT
```

---

## 7. Step-by-Step Task Checklist

- [x] **Task 1 (OAuth Revocation):** Add `OAUTH_REVOKE_URI.GMAIL`, extend `IEmailProvider.revokeAccess`, and implement `GmailProvider.revokeAccess` and `OutlookProvider.revokeAccess`.
- [x] **Task 2 (Cascade Deletion Repositories & Service):** Add pure `delete*` repository methods across SyncJob, Folder, Draft, StagedAttachment, AccountMetrics, AIJob, User, and UserSettings; upgrade `AccountsWriteService.initiateAccountDeletion` (keeping `AccountService.deleteAccount(): Promise<void>` compatible and importing `AiJobRepository` from `@modules/ai/database/index.js`).
- [x] **Task 3 (GDPR User Deletion Endpoint):** Add `Auth0Service.deleteUser`, `deleteUserAccountSchema`, `UserService.deleteUserCompletely`, and `DELETE /api/users/me` route with `authRateLimiter`.
- [x] **Task 4 (Public Legal Pages & Auth Footer):** Update `middleware.ts`, `routes.ts`, `endpoints.ts`, `legal.ts`, `messages.ts` (`LEGAL_LABELS`, `USER_ACCOUNT_DELETION_LABELS`), `privacy/page.tsx`, `terms/page.tsx`, and `LoginCard.tsx`.
- [x] **Task 5 (Settings About & Account Deletion UI):** Build `features/settings/pages/about/index.tsx`, delete `AboutSettingsStub.tsx`, and wire `useDeleteUserAccountMutation` + `"DELETE"` confirmation in `AccountDeletionModal.tsx`.
- [x] **Task 6 (Unit Tests & Build Verification):** Update `sync.worker.test.ts`, add `Backend/src/modules/user/__tests__/user-gdpr-deletion.test.ts`; run Jest, ESLint, TypeScript, and Next.js/Express builds.

---

## 8. Verification & Build Commands

```bash
# Backend Tests, Lint & Build
cd /Users/vishaljagamani/Projects/Projects/mailsense/Backend
npx jest
pnpm lint
pnpm build

# Frontend Lint, Type-check & Production Build
cd /Users/vishaljagamani/Projects/Projects/mailsense/Frontend
pnpm lint
npx tsc --noEmit
pnpm build
```
