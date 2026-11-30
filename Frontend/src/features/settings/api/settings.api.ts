import {
    APIResponse,
    DeleteUserAccountRequest,
    DeleteUserAccountResponse,
    GetUserAISettingsResponse,
    ProfileSettingsDataObject,
    UpdateAPIResponse,
    UpdateUserAISettingsPayload,
    UpdateUserProfileSettingsResponse,
    UserSettings,
} from '@mailsense/types';
import { axiosClient, SETTINGS_API_ENDPOINTS } from '@shared/api';
import { ChangePasswordPayload } from '../types';

export async function getUserProfileSettings() {
    const { data } = await axiosClient.get<APIResponse<ProfileSettingsDataObject>>(`/users/profile`);
    return data;
}

export async function updateUserProfileSettings(data: ProfileSettingsDataObject) {
    const { data: response } = await axiosClient.put<APIResponse<UpdateUserProfileSettingsResponse>>(`/users/profile`, data);
    return response;
}

export async function changeUserPassword(data: ChangePasswordPayload) {
    const { data: response } = await axiosClient.patch<UpdateAPIResponse>(`/users/change-password`, data);
    return response;
}

export const getUserSettings = async (): Promise<UserSettings> => {
    const response = await axiosClient.get<APIResponse<UserSettings>>(SETTINGS_API_ENDPOINTS.USER_SETTINGS);
    return response.data.data;
};

export const updateUserSettings = async (payload: Partial<UserSettings>): Promise<UserSettings> => {
    const response = await axiosClient.patch<APIResponse<UserSettings>>(SETTINGS_API_ENDPOINTS.USER_SETTINGS, payload);
    return response.data.data;
};

export const fetchUserAiSettings = async (): Promise<GetUserAISettingsResponse> => {
    const response = await axiosClient.get<APIResponse<GetUserAISettingsResponse>>(SETTINGS_API_ENDPOINTS.USER_AI_SETTINGS);
    return response.data.data;
};

export const updateUserAiSettings = async (payload: UpdateUserAISettingsPayload): Promise<GetUserAISettingsResponse> => {
    const response = await axiosClient.patch<APIResponse<GetUserAISettingsResponse>>(SETTINGS_API_ENDPOINTS.USER_AI_SETTINGS, payload);
    return response.data.data;
};

export const deleteUserAccount = async (payload: DeleteUserAccountRequest): Promise<DeleteUserAccountResponse> => {
    const response = await axiosClient.delete<DeleteUserAccountResponse>(SETTINGS_API_ENDPOINTS.DELETE_ME, { data: payload });
    return response.data;
};
