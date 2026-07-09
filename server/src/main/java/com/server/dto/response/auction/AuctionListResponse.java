package com.server.dto.response.auction;

import com.server.enums.AuctionStatus;
import java.time.LocalDateTime;


public record AuctionListResponse(
    String id,
    String productId,
    String productName,
    String productImage,
    Double currentPrice,
    Double startPrice,
    LocalDateTime endTime,
    AuctionStatus status,
    Integer totalBids
) {}
