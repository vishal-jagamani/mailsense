import { LOGGER_MODULE } from '@constants';
import { UserDetailsObject } from '@mailsense/types';
import { UpdateUserSchema } from '@modules/user/schema/index.js';
import { createLogger } from '@observability';
import { Auth0Api } from './auth0.client.js';
import { Auth0UserChangePassword, Auth0UserDetailsResponse } from './auth0.types.js';

const logger = createLogger(LOGGER_MODULE.AUTH0_SERVICE);

export class Auth0Service {
    private auth0Api: Auth0Api;

    constructor() {
        this.auth0Api = new Auth0Api();
    }

    async getUserDetails(auth0UserId: string): Promise<Auth0UserDetailsResponse> {
        try {
            const response = await this.auth0Api.getUserDetails(auth0UserId);
            return response;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : String(err);
            logger.error(`Error in Auth0Service.getUserDetails: ${errorMessage}`, { error: err });
            throw err;
        }
    }

    async updateUserDetails(auth0UserId: string, user: UpdateUserSchema): Promise<UserDetailsObject> {
        try {
            const response = await this.auth0Api.updateUserDetails(auth0UserId, user);
            return response;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : String(err);
            logger.error(`Error in Auth0Service.updateUserDetails: ${errorMessage}`, { error: err });
            throw err;
        }
    }

    async getUserProfileDetails(auth0UserId: string): Promise<UserDetailsObject> {
        try {
            const response = await this.auth0Api.getUserProfileDetails(auth0UserId);
            return response;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : String(err);
            logger.error(`Error in Auth0Service.getUserProfileDetails: ${errorMessage}`, { error: err });
            throw err;
        }
    }

    async changeUserPassword(auth0UserId: string, user: Auth0UserChangePassword): Promise<UserDetailsObject> {
        try {
            const response = await this.auth0Api.changeUserPassword(auth0UserId, user);
            return response;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : String(err);
            logger.error(`Error in Auth0Service.changeUserPassword: ${errorMessage}`, { error: err });
            throw err;
        }
    }

    async deleteUser(auth0UserId: string): Promise<void> {
        try {
            await this.auth0Api.deleteUser(auth0UserId);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : String(err);
            logger.warn(`Non-fatal Auth0 user deletion warning (local data already purged): ${errorMessage}`);
        }
    }
}
