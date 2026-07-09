package com.server.dto.response.auction;


public record PlaceBidResponse(
    String auctionId,
    String bidId,
    Double newPrice,
    String message
) {}
