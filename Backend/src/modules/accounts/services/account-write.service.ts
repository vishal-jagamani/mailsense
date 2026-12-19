import { LOGGER_MODULE } from '@constants';
import { BadRequestError, ForbiddenError, NotFoundError } from '@errors';
import { EmailProviderFactory } from '@integrations/email/email.provider.factory.js';
import { ObjectStorageService } from '@integrations/storage/ObjectStorageService.service.js';
import { ACCOUNT_PROVIDER, ACCOUNT_SYNC_JOB_TRIGGER_TYPE, UpdateAPIResponse } from '@mailsense/types';
import { AiJobRepository } from '@modules/ai/database/index.js';
import { StagedAttachmentRepository } from '@modules/attachments/database/index.js';
import { DraftRepository } from '@modules/drafts/database/index.js';
import { EmailRepository } from '@modules/emails/database/index.js';
import { FolderRepository } from '@modules/folders/database/index.js';
import { UserSettingsRepository } from '@modules/user/database/index.js';
import { createLogger } from '@observability';
import { QueueService, SchedulerService } from '@queue';
import { AccountDocument, AccountRepository, SyncJobRepository } from '../database/index.js';
import { UpdateAccountSettingsSchema } from '../schema/index.js';
import { SyncAccountJobResponse, SyncAccountsResponse } from '../types/index.js';

const logger = createLogger(LOGGER_MODULE.ACCOUNT_SERVICE);

export class AccountsWriteService {
    async deleteAccount(userId: string, accountId: string): Promise<number> {
        try {
            const account = await AccountRepository.getAccountById(accountId);
            if (!account) {
                throw new NotFoundError('Account', accountId);
            }
            if (account.userId !== userId) {
                throw new ForbiddenError('Cannot delete an account belonging to another user');
            }
            return await this.initiateAccountDeletion(account);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : String(err);
            logger.error(`Error in AccountsService.deleteAccount: ${errorMessage}`, { error: err });
            throw err;
        }
    }

    private async initiateAccountDeletion(account: AccountDocument): Promise<number> {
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

            // Delete account from db
            await AccountRepository.deleteAccount(accountId);
            return emailDeleteResult.deletedCount ?? 0;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : String(err);
            logger.error(`Error in AccountsService.initiateAccountDeletion: ${errorMessage}`, { error: err });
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

    public async enableAccount(userId: string, accountId: string, active: boolean): Promise<UpdateAPIResponse> {
        try {
            const account = await AccountRepository.getAccountById(accountId);
            if (!account) {
                throw new NotFoundError('Account', accountId);
            }

            if (account.userId !== userId) {
                throw new ForbiddenError('Cannot modify an account belonging to another user');
            }

            await AccountRepository.updateAccount(accountId, { active });
            if (active) {
                await SchedulerService.upsertAccountRepeatableJob(accountId);
            } else {
                await SchedulerService.removeAccountRepeatableJob(accountId);
            }

            return { status: true, message: `Account ${active ? 'enabled' : 'disabled'} successfully` };
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : String(err);
            logger.error(`Error in AccountsService.enableAccount: ${errorMessage}`, { error: err });
            throw err;
        }
    }

    public async updateAccountSettings(userId: string, accountId: string, settings: UpdateAccountSettingsSchema): Promise<UpdateAPIResponse> {
        try {
            const account = await AccountRepository.getAccountById(accountId);
            if (!account) {
                throw new NotFoundError('Account', accountId);
            }
            if (account.userId !== userId) {
                throw new ForbiddenError('Cannot modify settings of an account belonging to another user');
            }

            await AccountRepository.updateAccount(accountId, settings);

            // Re-evaluates schedule in BullMQ
            await SchedulerService.upsertAccountRepeatableJob(accountId);

            return { status: true, message: 'Account settings updated successfully' };
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : String(err);
            logger.error(`Error in AccountsService.updateAccountSettings: ${errorMessage}`, { error: err });
            throw err;
        }
    }

    async syncAccounts(userId: string): Promise<SyncAccountsResponse> {
        try {
            const accounts = await AccountRepository.getAccounts({ userId, active: true });
            if (!accounts.length) return { status: true, message: 'Accounts not found', jobIds: [] };

            const jobIds: string[] = [];
            for (const account of accounts) {
                const jobId = await this.dispatchSyncJob(userId, String(account._id));
                if (jobId) jobIds.push(jobId);
            }
            return { status: true, message: 'Accounts sync started!', jobIds };
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : String(err);
            logger.error(`Error in AccountsService.syncAccounts: ${errorMessage}`, { error: err });
            throw err;
        }
    }

    async syncAccount(userId: string, accountId: string): Promise<SyncAccountJobResponse> {
        try {
            logger.info('Account sync requested', { accountId, userId });
            const account = await AccountRepository.getAccountById(accountId);
            if (!account) {
                throw new NotFoundError('Account', accountId);
            }

            if (account.userId !== userId) {
                throw new ForbiddenError('Cannot trigger sync for an account belonging to another user');
            }

            if (!account.active) {
                throw new BadRequestError('Cannot sync disabled account. Please enable account first.');
            }

            // Enqueue manual sync job with High Priority (Priority 1)
            const jobId = await this.dispatchSyncJob(userId, String(account._id));

            return { status: true, message: 'Account sync queued successfully!', jobId };
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : String(err);
            logger.error(`Error in AccountsService.syncAccount: ${errorMessage}`, { error: err });
            throw err;
        }
    }

    private async dispatchSyncJob(userId: string, accountId: string): Promise<string | undefined> {
        try {
            const jobId = await QueueService.addSyncAccountJob(
                {
                    accountId,
                    userId,
                    force: false,
                    triggerType: ACCOUNT_SYNC_JOB_TRIGGER_TYPE.MANUAL,
                },
                1,
            );

            return jobId;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : String(err);
            logger.error(`Error in AccountsService.dispatchSyncJob: ${errorMessage}`, { error: err });
            throw err;
        }
    }
}
