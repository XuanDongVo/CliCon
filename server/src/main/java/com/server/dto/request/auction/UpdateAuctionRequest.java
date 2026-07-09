package com.server.dto.request.auction;

import com.server.enums.AuctionStatus;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Request DTO for admin updating auction information.
 * All fields are optional so admin can update only the changed values.
 */
public record UpdateAuctionRequest(
        BidProductRequest bidProduct,
        Double startPrice,
        Double maxPrice,
        LocalDateTime startTime,
        LocalDateTime endTime,
        Integer inactivityLimitSeconds,
        AuctionStatus status
) {
    public record BidProductRequest(
            String name,
            String imageUrl,
            List<String> imageUrls
    ) {
    }
}
