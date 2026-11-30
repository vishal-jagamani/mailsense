import { BadRequestError } from '@errors';
import { AccountRepository } from '@modules/accounts/database/index.js';
import { AccountsWriteService } from '@modules/accounts/services/account-write.service.js';
import { AiJobRepository } from '@modules/ai/database/index.js';
import { DraftRepository } from '@modules/drafts/database/index.js';
import { Auth0Service } from 'integrations/auth0/auth0.service.js';
import { UserRepository, UserSettingsRepository } from '../database/index.js';
import { UserService } from '../services/user.service.js';

jest.mock('@modules/accounts/database/index.js', () => ({
    AccountRepository: {
        getAccounts: jest.fn(),
    },
}));

jest.mock('@modules/drafts/database/index.js', () => ({
    DraftRepository: {
        deleteDraftsByUserId: jest.fn().mockResolvedValue(1),
    },
}));

jest.mock('@modules/ai/database/index.js', () => ({
    AiJobRepository: {
        deleteJobsByUserId: jest.fn().mockResolvedValue(2),
    },
}));

jest.mock('../database/index.js', () => ({
    UserRepository: {
        updateUser: jest.fn(),
        deleteUser: jest.fn().mockResolvedValue(1),
    },
    UserSettingsRepository: {
        getUserSettings: jest.fn(),
        createUserSettings: jest.fn(),
        updateUserSettings: jest.fn(),
        getAiSettings: jest.fn(),
        updateAiSettings: jest.fn(),
        deleteUserSettings: jest.fn().mockResolvedValue(1),
    },
}));

describe('UserService - GDPR Account Deletion', () => {
    let userService: UserService;
    let deleteAccountSpy: jest.SpyInstance;
    let auth0DeleteSpy: jest.SpyInstance;

    beforeEach(() => {
        jest.clearAllMocks();
        deleteAccountSpy = jest.spyOn(AccountsWriteService.prototype, 'deleteAccount');
        auth0DeleteSpy = jest.spyOn(Auth0Service.prototype, 'deleteUser').mockResolvedValue(undefined);
        userService = new UserService();
    });

    it('rejects deletion with BadRequestError when confirmation text does not equal DELETE', async () => {
        await expect(
            userService.deleteUserCompletely('auth0|user-123', {
                confirmationText: 'remove',
            }),
        ).rejects.toThrow(BadRequestError);

        expect(AccountRepository.getAccounts).not.toHaveBeenCalled();
        expect(UserRepository.deleteUser).not.toHaveBeenCalled();
    });

    it('cascades deletion across connected accounts, orphans, settings, user record, and Auth0 on valid confirmation', async () => {
        (AccountRepository.getAccounts as jest.Mock).mockResolvedValue([
            { _id: 'acc-1', userId: 'auth0|user-123' },
            { _id: 'acc-2', userId: 'auth0|user-123' },
        ]);
        deleteAccountSpy.mockResolvedValueOnce(14).mockResolvedValueOnce(6);

        const result = await userService.deleteUserCompletely('auth0|user-123', {
            confirmationText: 'DELETE',
            reason: 'Testing GDPR deletion',
        });

        expect(deleteAccountSpy).toHaveBeenCalledTimes(2);
        expect(deleteAccountSpy).toHaveBeenNthCalledWith(1, 'auth0|user-123', 'acc-1');
        expect(deleteAccountSpy).toHaveBeenNthCalledWith(2, 'auth0|user-123', 'acc-2');
        expect(DraftRepository.deleteDraftsByUserId).toHaveBeenCalledWith('auth0|user-123');
        expect(AiJobRepository.deleteJobsByUserId).toHaveBeenCalledWith('auth0|user-123');
        expect(UserSettingsRepository.deleteUserSettings).toHaveBeenCalledWith('auth0|user-123');
        expect(UserRepository.deleteUser).toHaveBeenCalledWith('auth0|user-123');
        expect(auth0DeleteSpy).toHaveBeenCalledWith('auth0|user-123');
        expect(result).toEqual({
            status: true,
            message: 'Your MailSense account and all connected data have been permanently deleted.',
            deletedAccountsCount: 2,
            deletedEmailsCount: 20,
        });
    });
});
