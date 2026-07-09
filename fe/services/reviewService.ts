import {Review} from "@/types/review";
import {ApiResponse} from "@/types";
import {apiClient} from "@/lib/api-client";

export const reviewService = {
	getProductReview: async (productId: string): Promise<ApiResponse<Review[]>> => {
		const response = await apiClient.get<ApiResponse<Review[]>>(
			"/review",
			{
				params: {
					productId,
				},
			}
		);

		return response.data;
	},

	addReview: async (review: Review): Promise<ApiResponse<void>> => {
		const response = await apiClient.post<ApiResponse<void>>(
			"/review/add",
			review
		);

		return response.data;
	},
};