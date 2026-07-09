import {ApiResponse, Category} from "@/types";
import {apiClient} from "@/lib/api-client";

export const categoryService = {
	getAllCategories: async (): Promise<ApiResponse<Category[]>> => {
		const response = await apiClient.get<ApiResponse<Category[]>>("/categories");
		return response.data;
	},
}