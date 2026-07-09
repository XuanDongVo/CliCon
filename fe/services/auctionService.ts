import { apiClient } from '@/lib/api-client'
import type { ApiResponse } from '@/types'
import type {
  Auction,
  AuctionDetail,
  Bid,
  PlaceBidRequest,
  PlaceBidResponse,
  CreateAuctionRequest,
  UpdateAuctionRequest,
  PageResponse,
  AuctionStatus,
} from '@/types/auction'

function normalizeApiResponse<T>(data: ApiResponse<T> | T, message = 'Success'): ApiResponse<T> {
  if (data && typeof data === 'object' && 'success' in data && 'data' in data) {
    return data as ApiResponse<T>
  }

  return {
    success: true,
    code: '200',
    message,
    data: data as T,
  }
}

export const auctionService = {
  getAuctions: async (page: number = 0, size: number = 20): Promise<ApiResponse<PageResponse<Auction>>> => {
    const response = await apiClient.get<ApiResponse<PageResponse<Auction>>>('/auctions', {
      params: { page, size },
    })
    return response.data
  },

  getActiveAuctions: async (page: number = 0, size: number = 20): Promise<ApiResponse<PageResponse<Auction>>> => {
    const response = await apiClient.get<ApiResponse<PageResponse<Auction>>>('/auctions/active', {
      params: { page, size },
    })
    return response.data
  },

  getAuctionDetail: async (auctionId: string): Promise<ApiResponse<AuctionDetail>> => {
    const response = await apiClient.get<ApiResponse<AuctionDetail>>(`/auctions/${auctionId}`)
    return response.data
  },

  getBidHistory: async (auctionId: string): Promise<ApiResponse<Bid[]>> => {
    const response = await apiClient.get<ApiResponse<Bid[]>>(`/auctions/${auctionId}/bids`)
    return response.data
  },

  placeBid: async (
    auctionId: string,
    payload: PlaceBidRequest,
  ): Promise<ApiResponse<PlaceBidResponse>> => {
    const response = await apiClient.post<ApiResponse<PlaceBidResponse>>(
      `/auctions/${auctionId}/bid`,
      payload,
    )
    return response.data
  },

  createAuction: async (payload: CreateAuctionRequest): Promise<ApiResponse<AuctionDetail>> => {
    const response = await apiClient.post<ApiResponse<AuctionDetail> | AuctionDetail>(
      '/seller/auctions',
      payload,
    )
    return normalizeApiResponse<AuctionDetail>(response.data, 'Create auction successfully')
  },

  createAuctionWithImages: async (
    payload: CreateAuctionRequest,
    files: File[],
  ): Promise<ApiResponse<AuctionDetail>> => {
    const formData = new FormData()
    formData.append(
      'request',
      new Blob([JSON.stringify(payload)], { type: 'application/json' }),
    )

    files.forEach((file) => {
      formData.append('files', file)
    })

    const response = await apiClient.post<ApiResponse<AuctionDetail> | AuctionDetail>(
      '/seller/auctions',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      },
    )

    return normalizeApiResponse<AuctionDetail>(response.data, 'Create auction successfully')
  },

  uploadAuctionImage: async (file: File): Promise<ApiResponse<string>> => {
    const formData = new FormData()
    formData.append('file', file)

    const response = await apiClient.post<ApiResponse<string>>(
      '/seller/auctions/images',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      },
    )

    return response.data
  },

  getSellerAuctions: async (page: number = 0, size: number = 20): Promise<ApiResponse<PageResponse<Auction>>> => {
    const response = await apiClient.get<ApiResponse<PageResponse<Auction>>>('/seller/auctions', {
      params: { page, size },
    })
    return response.data
  },

  getAdminAuctions: async (
    page: number = 0,
    size: number = 20,
    keyword?: string,
    status?: AuctionStatus | '',
  ): Promise<ApiResponse<PageResponse<Auction>>> => {
    const response = await apiClient.get<ApiResponse<PageResponse<Auction>>>('/admin/auctions', {
      params: {
        page,
        size,
        ...(keyword ? { keyword } : {}),
        ...(status ? { status } : {}),
      },
    })
    return response.data
  },

  getAdminAuctionDetail: async (auctionId: string): Promise<ApiResponse<AuctionDetail>> => {
    const response = await apiClient.get<ApiResponse<AuctionDetail>>(`/admin/auctions/${auctionId}`)
    return response.data
  },

  updateAdminAuction: async (
    auctionId: string,
    payload: UpdateAuctionRequest,
  ): Promise<ApiResponse<AuctionDetail>> => {
    const response = await apiClient.put<ApiResponse<AuctionDetail>>(
      `/admin/auctions/${auctionId}`,
      payload,
    )
    return response.data
  },

  deleteAdminAuction: async (auctionId: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.delete<ApiResponse<void>>(`/admin/auctions/${auctionId}`)
    return response.data
  },
}
