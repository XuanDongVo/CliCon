/**
 * Frontend types for auction system
 * Mirrors backend DTOs
 */

export type AuctionStatus = 'DRAFT' | 'SCHEDULED' | 'OPEN' | 'ENDED' | 'CANCELLED';

export interface Auction {
  id: string;
  productId: string;
  productName: string;
  productImage?: string;
  currentPrice: number;
  startPrice: number;
  maxPrice?: number;
  startTime?: string;
  endTime?: string;
  status: AuctionStatus;
  totalBids: number;
}

export interface AuctionDetail extends Auction {
  lastBidTime?: string;
  inactivityLimitSeconds: number;
  winnerId?: string;
  winnerUsername?: string;
}

export interface Bid {
  id: string;
  userId: string;
  username: string;
  amount: number;
  createdAt: string;
  isWinning: boolean;
}

export interface PlaceBidRequest {
  amount: number;
}

export interface PlaceBidResponse {
  auctionId: string;
  bidId: string;
  newPrice: number;
  message: string;
}

export interface BidUpdateEvent {
  auctionId: string;
  bidId: string;
  userId: string;
  username: string;
  newPrice: number;
  timestamp: string;
}

export interface CreateAuctionRequest {
  bidProduct: {
    name: string;
    imageUrl?: string;
    imageUrls?: string[];
  };
  startPrice: number;
  maxPrice?: number;
  startTime: string;
  endTime?: string;
  inactivityLimitSeconds: number;
}

export interface UpdateAuctionRequest {
  bidProduct?: {
    name?: string;
    imageUrl?: string;
    imageUrls?: string[];
  };
  startPrice?: number;
  maxPrice?: number;
  startTime?: string;
  endTime?: string;
  inactivityLimitSeconds?: number;
  status?: AuctionStatus;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}
