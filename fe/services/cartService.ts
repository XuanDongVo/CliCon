import { apiClient } from "@/lib/api-client";
import { ApiResponse } from "@/types";
import type { CartItem } from "@/types/order";

export const CART_ITEMS_UPDATED_EVENT = "cart-items-updated";

export const cartService = {
  getCart: async (): Promise<ApiResponse<CartItem[]>> => {
    const response = await apiClient.get<ApiResponse<CartItem[]>>("/cart");
    return response.data;
  },

  addItem: async (
    productId: string,
    quantity: number,
  ): Promise<ApiResponse<void>> => {
    const response = await apiClient.post<ApiResponse<void>>(
      "/cart/add",
      null,
      {
        params: {
          productId,
          quantity,
        },
      },
    );

    return response.data;
  },

  removeItem: async (productId: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.delete<ApiResponse<void>>("/cart/remove", {
      params: {
        productId,
      },
    });
    return response.data;
  },

  updateItemQuantity: async (
    productId: string,
    quantity: number,
  ): Promise<ApiResponse<void>> => {
    try {
      const response = await apiClient.put<ApiResponse<void>>(
        "/cart/update",
        null,
        {
          params: { productId, quantity },
        },
      );

      return response.data;
    } catch (error: any) {
      if (error.response?.data) {
        return error.response.data as ApiResponse<void>;
      }

      return {
        success: false,
        code: "NETWORK_ERROR",
        message: "Không thể kết nối đến server",
        data: undefined as void,
      };
    }
  },

  totalCartItems: async (): Promise<ApiResponse<number>> => {
    const response = await apiClient.get<ApiResponse<number>>("/cart/total");
    return response.data;
  },

  clearCart: async (): Promise<ApiResponse<void>> => {
    const response = await apiClient.delete<ApiResponse<void>>("/cart/clear");
    return response.data;
  },
};
