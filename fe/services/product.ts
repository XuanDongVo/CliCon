import {apiClient} from "@/lib/api-client";
import {ApiResponse, HomepageProducts, Product} from "@/types";

async function buildServerHeaders() {
	if (typeof window !== "undefined") {
		return {};
	}

	try {
		const { cookies } = await import("next/headers");
		const cookieStore = await cookies();
		const cookieHeader = cookieStore.getAll()
			.map((cookie) => `${cookie.name}=${cookie.value}`)
			.join("; ");

		return cookieHeader ? { Cookie: cookieHeader } : {};
	} catch {
		return {};
	}
}

export const productService = {
	getAllProducts: async (page: number): Promise<ApiResponse<any>> => {
		const headers = await buildServerHeaders();
		const response = await apiClient.get<ApiResponse<any>>("/products", {
			headers,
			params: {
				page: page,
			}
		});
		return response.data;
	},
	searchProducts: async (keyword: string, page: number): Promise<ApiResponse<any>> => {
		const headers = await buildServerHeaders();
		const response = await apiClient.get<ApiResponse<any>>("/products/search", {
			headers,
			params: {
				keyword: keyword,
				page: page,
			}
		});
		return response.data;
	},

	getProductById: async (id: string): Promise<ApiResponse<Product>> => {
		const headers = await buildServerHeaders();
		const response = await apiClient.get<ApiResponse<Product>>(`/products/${id}`, {
			headers,
		});
		return response.data;
	},

	getBestSellingProducts: async (): Promise<ApiResponse<Product[]>> => {
		const headers = await buildServerHeaders();
		const response = await apiClient.get<ApiResponse<Product[]>>('/products/best-selling', {
			headers,
		});
		return response.data;
	},

	getNewestProducts: async (): Promise<ApiResponse<Product[]>> => {
		const headers = await buildServerHeaders();
		const response = await apiClient.get<ApiResponse<Product[]>>('/products/newest', {
			headers,
		});
		return response.data;
	},

	getMostViewedProducts: async (): Promise<ApiResponse<Product[]>> => {
		const headers = await buildServerHeaders();
		const response = await apiClient.get<ApiResponse<Product[]>>('/products/most-viewed', {
			headers,
		});
		return response.data;
	},

	getHomepageProducts: async (): Promise<ApiResponse<HomepageProducts>> => {
		const headers = await buildServerHeaders();
		const response = await apiClient.get<ApiResponse<HomepageProducts>>('/products/homepage', {
			headers,
		});
		return response.data;
	},

	trackProductView: async (id: string): Promise<void> => {
		await apiClient.post(`/products/${id}/view`);
	},

	deleteProduct: async (id: string): Promise<void> => {
		await apiClient.post('/products/delete-product', null, {
			params: { productId: id }
		});
	},

	addProduct: async (formData: FormData) => {
		return await apiClient.post('/products/add-product', formData, {
			headers: {
				'Content-Type': 'multipart/form-data',
			},
		});
	},

	approveProduct: async (id: string): Promise<ApiResponse<void>> => {
		const response = await apiClient.post('/products/approve-product', null, {
			params: { productId: id }
		});
		return response.data;
	},

	rejectProduct: async (id: string): Promise<ApiResponse<void>> => {
		const response = await apiClient.post('/products/reject-product', null, {
			params: { productId: id }
		});
		return response.data;
	},

	getAllPendingProducts: async (page: number): Promise<ApiResponse<any>> => {
		const response = await apiClient.get<ApiResponse<any>>("/products/all-pending-products", {
			params: {
				page: page,
			}
		});
		return response.data;
	},

	getAllRejectedProducts: async (page: number): Promise<ApiResponse<any>> => {
		const response = await apiClient.get<ApiResponse<any>>("/products/all-rejected-products", {
			params: {
				page: page,
			}
		});
		return response.data;
	},
	filterProduct: async (
		page: number,
		categories: string[],
		minPrice?: number,
		maxPrice?: number,
		sort?: string
	): Promise<ApiResponse<any>> => {
		const headers = await buildServerHeaders();
		const response = await apiClient.get<ApiResponse<any>>("/products/filter", {
			headers,
			params: {
				page: page,
				category: categories,
				minPrice: minPrice || undefined,
				maxPrice: maxPrice || undefined,
				sort: sort || undefined
			}
		});
		return response.data;
	},
};