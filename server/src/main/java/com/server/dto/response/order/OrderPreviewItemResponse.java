package com.server.dto.response.order;

public record OrderPreviewItemResponse(
        String productId,
        String name,
        int requested,
        int available,
        double price,
        double lineTotal
) {
}
