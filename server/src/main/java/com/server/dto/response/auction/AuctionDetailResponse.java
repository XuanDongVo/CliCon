package com.server.dto.response.auction;

import com.server.enums.AuctionStatus;
import java.time.LocalDateTime;


public record AuctionDetailResponse(
        String id,
        String productId,
        String productName,
        String productImage,
        Double currentPrice,
        Double startPrice,
        Double maxPrice,
        LocalDateTime startTime,
        LocalDateTime endTime,
        LocalDateTime lastBidTime,
        Integer inactivityLimitSeconds,
        AuctionStatus status,
        String winnerId,
        String winnerUsername,
        Integer totalBids
) {}
