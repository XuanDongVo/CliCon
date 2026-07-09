import {apiClient} from "@/lib/api-client";
import {ApiResponse} from "@/types";
import {District, Province, Ward} from "@/types/location";


export const locationService = {
	getProvinces: async (): Promise<ApiResponse<Province[]>> => {
		const response = await apiClient.get<ApiResponse<Province[]>>('/locations/provinces');
		return response.data;
	},

	getDistricts: async (provinceId: number): Promise<ApiResponse<District[]>> => {
		const response = await apiClient.get<ApiResponse<District[]>>(
			`/locations/districts?provinceId=${provinceId}`
		);
		return response.data;
	},

	getWards: async (districtId: number): Promise<ApiResponse<Ward[]>> => {
		const response = await apiClient.get<ApiResponse<Ward[]>>(
			`/locations/wards?districtId=${districtId}`
		);
		return response.data;
	}
};



