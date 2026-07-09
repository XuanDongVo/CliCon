import {Account} from "@/app/admin/account/page";
import {ApiResponse} from "@/types";
import {apiClient} from "@/lib/api-client";

export const accountService = {
	getAllAccounts: async (): Promise<ApiResponse<Account[]>> => {
		const response = await apiClient.get<ApiResponse<Account[]>>("/admin/account");
		return response.data;
	},


	removeAccount: async (userId: string): Promise<ApiResponse<void>> => {
		const response = await apiClient.post<ApiResponse<void>>("/admin/account/remove", userId, {
			headers: {
				"Content-Type": "text/plain",
			},
		});
		return response.data;
	}
};