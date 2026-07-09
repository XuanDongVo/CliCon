package com.server.dto.response.order;

public record OrderHistoryItemResponse(
        String id,
        String productId,
        String name,
        int quantity,
        double price,
        String image
) {
}