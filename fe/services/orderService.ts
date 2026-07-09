import { apiClient } from '@/lib/api-client'
import type { ApiResponse } from '@/types'
import type {
  AuctionOrderPaymentPayload,
  AuctionOrder,
  AuctionOrderPaymentResult,
  OrderHistory,
  OrderPreviewResult,
  PagedResult,
  PlaceOrderPayload,
  PlaceOrderResult,
} from '@/types/order'

export const orderService = {
  placeOrder: async (payload: PlaceOrderPayload): Promise<ApiResponse<PlaceOrderResult>> => {
    const response = await apiClient.post<ApiResponse<PlaceOrderResult>>('/orders', payload)
    console.log('Place order response:', response.data)
    return response.data
  },

  previewOrder: async (payload: PlaceOrderPayload): Promise<ApiResponse<OrderPreviewResult>> => {
    const response = await apiClient.post<ApiResponse<OrderPreviewResult>>('/orders/preview', payload)
    console.log('Preview response:', response.data)
    return response.data
  },

  getMyOrders: async (page: number = 0, size: number = 10): Promise<ApiResponse<PagedResult<OrderHistory>>> => {
    const response = await apiClient.get<ApiResponse<PagedResult<OrderHistory>>>('/orders/me', {
      params: { page, size },
    })
    return response.data
  },

  getTotalOrders: async (): Promise<ApiResponse<number>> => {
    const response = await apiClient.get<ApiResponse<number>>('/orders/total-order')
    return response.data
  },

  getMyAuctionOrders: async (page: number = 0, size: number = 20): Promise<ApiResponse<PagedResult<AuctionOrder>>> => {
    const response = await apiClient.get<ApiResponse<PagedResult<AuctionOrder>>>('/auction-orders/me', {
      params: { page, size },
    })
    return response.data
  },

  getMyAuctionOrderById: async (orderId: string): Promise<ApiResponse<AuctionOrder>> => {
    const response = await apiClient.get<ApiResponse<AuctionOrder>>(`/auction-orders/${orderId}`)
    return response.data
  },

  payAuctionOrder: async (
    orderId: string,
    payload: AuctionOrderPaymentPayload,
  ): Promise<ApiResponse<AuctionOrderPaymentResult>> => {
    const response = await apiClient.post<ApiResponse<AuctionOrderPaymentResult>>(
      `/auction-orders/${orderId}/pay`,
      payload,
    )
    return response.data
  },

  previewAuctionOrder: async (
    orderId: string,
    payload: AuctionOrderPaymentPayload,
  ): Promise<ApiResponse<OrderPreviewResult>> => {
    const response = await apiClient.post<ApiResponse<OrderPreviewResult>>(
      `/auction-orders/${orderId}/preview`,
      payload,
    )
    return response.data
  },

  getSellerAuctionOrders: async (page: number = 0, size: number = 20): Promise<ApiResponse<PagedResult<AuctionOrder>>> => {
    const response = await apiClient.get<ApiResponse<PagedResult<AuctionOrder>>>('/seller/auction-orders', {
      params: { page, size },
    })
    return response.data
  },
}
