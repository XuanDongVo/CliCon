import { apiClient } from "@/lib/api-client";
import type { ApiResponse } from "@/types";
import type {
	SellerApprovalResponse,
	SellerApprovalStatus,
} from "@/types/auth";

export const adminSellerApprovalService = {
	getRequests: async (
		status?: SellerApprovalStatus
	): Promise<ApiResponse<SellerApprovalResponse[]>> => {
		const response = await apiClient.get<ApiResponse<SellerApprovalResponse[]>>(
			"/admin/seller-approvals",
			{
				params: status ? { status } : undefined,
			}
		);

		return response.data;
	},

	approve: async (id: string): Promise<ApiResponse<void>> => {
		const response = await apiClient.post<ApiResponse<void>>(
			`/admin/seller-approvals/${id}/approve`
		);

		return response.data;
	},

	reject: async (
		id: string,
		note?: string
	): Promise<ApiResponse<void>> => {
		const response = await apiClient.post<ApiResponse<void>>(
			`/admin/seller-approvals/${id}/reject`,
			null,
			{
				params: note ? { note } : undefined,
			}
		);

		return response.data;
	},
};