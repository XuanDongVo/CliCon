package com.server.dto.response.auction;

import java.time.LocalDateTime;


public record BidHistoryResponse(
    String id,
    String userId,
    String username,
    Double amount,
    LocalDateTime createdAt,
    Boolean isWinning
) {}
