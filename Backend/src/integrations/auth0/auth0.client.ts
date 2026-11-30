import axios, { AxiosRequestConfig } from 'axios';

import { AUTH0_API_SECRETS } from '@config';
import { LOGGER_MODULE } from '@constants';
import { AxiosApiError } from '@errors';
import { UserDetailsObject } from '@mailsense/types';
import { UpdateUserSchema } from '@modules/user/schema/index.js';
import { createLogger } from '@observability';
import { apiRequest } from 'shared/utils/index.js';
import { AUTH0_API_AUDIENCE, AUTH0_API_TOKEN_URI, AUTH0_APIs } from './auth0.constants.js';
import { Auth0AccessTokenResponse, Auth0UserChangePassword, Auth0UserDetailsResponse } from './auth0.types.js';
import { buildAuth0UpdatePayload } from './auth0.utils.js';

const logger = createLogger(LOGGER_MODULE.AUTH0_CLIENT);

export class Auth0Api {
    private async fetchAccessToken(): Promise<Auth0AccessTokenResponse> {
        try {
            const options: AxiosRequestConfig = {
                url: AUTH0_API_TOKEN_URI,
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                data: {
                    client_id: AUTH0_API_SECRETS.clientId,
                    client_secret: AUTH0_API_SECRETS.clientSecret,
                    audience: AUTH0_API_AUDIENCE,
                    grant_type: 'client_credentials',
                },
            };
            const response = await apiRequest<Auth0AccessTokenResponse>(options);
            return response;
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            logger.error(`Error in Auth0Api.fetchAccessToken: ${errorMessage}`, { error });
            throw error;
        }
    }

    public async getUserDetails(auth0UserId: string): Promise<Auth0UserDetailsResponse> {
        try {
            const accessToken = await this.fetchAccessToken();
            const options: AxiosRequestConfig = {
                url: `${AUTH0_APIs.getUserDetails}/${auth0UserId}`,
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${accessToken.access_token}`,
                },
            };
            const response = await apiRequest<Auth0UserDetailsResponse>(options);
            return response;
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            logger.error(`Error in Auth0Api.getUserDetails: ${errorMessage}`, { error });
            if (axios.isAxiosError(error)) {
                throw new AxiosApiError(error, 'Auth0');
            }
            throw error;
        }
    }

    public async updateUserDetails(auth0UserId: string, user: UpdateUserSchema): Promise<UserDetailsObject> {
        try {
            const accessToken = await this.fetchAccessToken();
            const options: AxiosRequestConfig = {
                url: `${AUTH0_APIs.getUserDetails}/${auth0UserId}`,
                method: 'PATCH',
                headers: {
                    Authorization: `Bearer ${accessToken.access_token}`,
                },
                data: buildAuth0UpdatePayload(user),
            };
            const response = await apiRequest<UserDetailsObject>(options);
            return response;
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            logger.error(`Error in Auth0Api.updateUserDetails: ${errorMessage}`, { error });
            if (axios.isAxiosError(error)) {
                throw new AxiosApiError(error, 'Auth0');
            }
            throw error;
        }
    }

    public async getUserProfileDetails(auth0UserId: string): Promise<UserDetailsObject> {
        try {
            const accessToken = await this.fetchAccessToken();
            const options: AxiosRequestConfig = {
                url: `${AUTH0_APIs.getUserDetails}/${auth0UserId}`,
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${accessToken.access_token}`,
                },
            };
            const response = await apiRequest<UserDetailsObject>(options);
            return response;
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            logger.error(`Error in Auth0Api.getUserProfileDetails: ${errorMessage}`, { error });
            if (axios.isAxiosError(error)) {
                throw new AxiosApiError(error, 'Auth0');
            }
            throw error;
        }
    }

    public async changeUserPassword(auth0UserId: string, data: Auth0UserChangePassword): Promise<UserDetailsObject> {
        try {
            const accessToken = await this.fetchAccessToken();
            const options: AxiosRequestConfig = {
                url: `${AUTH0_APIs.getUserDetails}/${auth0UserId}`,
                method: 'PATCH',
                headers: {
                    Authorization: `Bearer ${accessToken.access_token}`,
                },
                data,
            };
            const response = await apiRequest<UserDetailsObject>(options);
            return response;
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            logger.error(`Error in Auth0Api.changeUserPassword: ${errorMessage}`, { error });
            if (axios.isAxiosError(error)) {
                throw new AxiosApiError(error, 'Auth0');
            }
            throw error;
        }
    }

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
}
