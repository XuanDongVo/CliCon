import { apiClient } from "@/lib/api-client";
import type { ApiResponse } from "@/types";

export const subscribeService = {
  dailySubscribe: async (email: string): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>("/daily/subscribe", {
      email,
    });
    return response.data;
  },
};
