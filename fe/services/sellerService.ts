import { apiClient } from "@/lib/api-client";
import type { ApiResponse } from "@/types";

export interface SellerProfile {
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

export interface SellerActivity {
    id: string;
    action: string;
    details?: string | null;
    createdAt: string;
}

export const sellerService = {
    getMe: async (): Promise<ApiResponse<SellerProfile>> => {
        const response = await apiClient.get<ApiResponse<SellerProfile>>(
            "/seller/me"
        );
        return response.data;
    },
    getActivity: async (): Promise<ApiResponse<SellerActivity[]>> => {
        const response = await apiClient.get<ApiResponse<SellerActivity[]>>(
            "/seller/activity"
        );
        return response.data;
    },
    updateMe: async (payload: { phone: string; address: string }): Promise<ApiResponse<SellerProfile>> => {
        const response = await apiClient.put<ApiResponse<SellerProfile>>(
            "/seller/me",
            payload
        );
        return response.data;
    },
    changePassword: async (payload: ChangePasswordPayload): Promise<ApiResponse<void>> => {
        const response = await apiClient.put<ApiResponse<void>>(
            "/seller/me/password",
            payload
        );
        return response.data;
    },
    uploadAvatar: async (file: File): Promise<ApiResponse<SellerProfile>> => {
        const formData = new FormData();
        formData.append("file", file);
        const response = await apiClient.post<ApiResponse<SellerProfile>>(
            "/seller/me/avatar",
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
