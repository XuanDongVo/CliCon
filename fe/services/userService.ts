import { apiClient } from "@/lib/api-client";
import type { ApiResponse } from "@/types";

export interface UserProfile {
    id: string;
    username: string;
    email: string;
    phone: string | null;
    address: string | null;
    avatarUrl?: string;
}

export interface ChangePasswordPayload {
    currentPassword: string;
    newPassword: string;
}

export const userService = {
    getMe: async (): Promise<ApiResponse<UserProfile>> => {
        const response = await apiClient.get<ApiResponse<UserProfile>>(
            "/users/me"
        );
        return response.data;
    },
    updateMe: async (payload: { phone: string; address: string }): Promise<ApiResponse<UserProfile>> => {
        const response = await apiClient.put<ApiResponse<UserProfile>>(
            "/users/me",
            payload
        );
        return response.data;
    },
    changePassword: async (payload: ChangePasswordPayload): Promise<ApiResponse<void>> => {
        const response = await apiClient.put<ApiResponse<void>>(
            "/users/me/password",
            payload
        );
        return response.data;
    },
    uploadAvatar: async (file: File): Promise<ApiResponse<UserProfile>> => {
        const formData = new FormData();
        formData.append("file", file);
        const response = await apiClient.post<ApiResponse<UserProfile>>(
            "/users/me/avatar",
            formData,
            {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            }
        );
        return response.data;
    }
};
