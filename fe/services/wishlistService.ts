import { apiClient } from "@/lib/api-client";
import type { ApiResponse } from "@/types";
import type { WishlistItem } from "@/types/order";

export const WISHLIST_ITEMS_UPDATED_EVENT = "wishlist-items-updated";

export const wishlistService = {
	getMyWishList: async (): Promise<ApiResponse<WishlistItem[]>> => {
		const response = await apiClient.get<ApiResponse<WishlistItem[]>>("/wish-list/me");
		return response.data;
	},

	getTotalWishList: async (): Promise<ApiResponse<number>> => {
		const response = await apiClient.get<ApiResponse<number>>("/wish-list/total");
		return response.data;
	},

	toggleWishList: async (productId: string): Promise<ApiResponse<boolean>> => {
		const response = await apiClient.post<ApiResponse<boolean>>(`/wish-list/${productId}`);
		return response.data;
	},

	removeFromWishList: async (productId: string): Promise<ApiResponse<void>> => {
		const response = await apiClient.delete<ApiResponse<void>>(`/wish-list/${productId}`);
		return response.data;
	},
};