package com.server.dto.response.auction;

import java.time.LocalDateTime;


public record BidUpdateEvent(
    String auctionId,
    String bidId,
    String userId,
    String username,
    Double newPrice,
    LocalDateTime timestamp
) {}
