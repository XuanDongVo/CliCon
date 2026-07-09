package com.server.dto.request.auction;

/**
 * Request DTO for placing a bid on an auction
 */
public record PlaceBidRequest(
    Double amount
) {}
